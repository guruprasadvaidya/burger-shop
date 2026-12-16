/* eslint-disable @next/next/no-img-element */
"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { useCart } from "@/context/CartContext";
import ConfirmDialog from "./ConfirmDialog";

type NavLink = { href: string; label: string; icon: keyof typeof ICONS; badge?: number };

// 24x24 outline icons for the mobile tab bar.
const ICONS = {
  home: "M4 11l8-7 8 7v9h-5v-6H9v6H4z",
  menu: "M4 10a8 6 0 0 1 16 0zM3 14h18M5 18h14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2z",
  orders: "M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6",
  cart: "M3 4h2l2.500 11h10L20 7H6M9 20h.01M16 20h.01",
};

function linksFor(role: string | undefined, itemCount: number): NavLink[] {
  if (role === "ADMIN") {
    return [
      { href: "/admin/orders", label: "Orders", icon: "orders" },
      { href: "/admin/menu", label: "Manage Menu", icon: "menu" },
    ];
  }
  return [
    { href: "/", label: "Home", icon: "home" },
    { href: "/menu", label: "Menu", icon: "menu" },
    ...(role ? [{ href: "/orders", label: "My Orders", icon: "orders" } as const] : []),
    { href: "/cart", label: "Cart", icon: "cart", badge: itemCount },
  ];
}

function Badge({ count, className = "" }: { count?: number; className?: string }) {
  if (!count) return null;
  return (
    <span className={`rounded-full bg-brand px-1.5 py-0.5 text-xs font-bold leading-none text-white ${className}`}>
      {count}
    </span>
  );
}

// One list of links, two layouts: inline in the header on wider screens,
// and a fixed bottom tab bar (within thumb reach) on phones.
export default function Navbar() {
  const { user, loading, logout } = useAuth();
  const { itemCount } = useCart();
  const router = useRouter();
  const pathname = usePathname();

  const [confirmingLogout, setConfirmingLogout] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const [logoutError, setLogoutError] = useState("");

  function askLogout() {
    setLogoutError("");
    setConfirmingLogout(true);
  }

  async function handleLogout() {
    setLogoutError("");
    setLoggingOut(true);
    try {
      await logout();
      setConfirmingLogout(false);
      router.push("/");
    } catch {
      setLogoutError("Couldn't log you out. You're still logged in, so please try again.");
    } finally {
      setLoggingOut(false);
    }
  }

  const links = linksFor(user?.role, itemCount);
  // "/" must match exactly, or Home would look active on every page.
  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);

  return (
    <>
      <header className="sticky top-0 z-10 border-b border-stone-200/70 bg-white">
        <div className="mx-auto flex max-w-6xl items-center gap-3 px-safe py-2 sm:gap-6 sm:py-2.5">
          <Link
            href={user?.role === "ADMIN" ? "/admin/orders" : "/"}
            className="flex items-center gap-2 pointer-coarse:min-h-11 font-display text-xl text-brand sm:text-2xl"
          >
            <img src="/logo.svg" alt="" className="h-9 w-9" />
            BUNZO
          </Link>

          <nav aria-label="Main" className="hidden items-center gap-6 text-sm font-medium sm:flex">
            {links.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                aria-current={isActive(l.href) ? "page" : undefined}
                className={`flex items-center gap-1 hover:text-brand pointer-coarse:min-h-11 pointer-coarse:min-w-11 pointer-coarse:justify-center ${isActive(l.href) ? "text-brand" : "text-stone-700"}`}
              >
                {l.label}
                <Badge count={l.badge} />
              </Link>
            ))}
          </nav>

          {/* While /auth/me is loading we render nothing here, to avoid flashing "Login" for a logged-in user. */}
          {!loading && (
            <div className="ml-auto flex items-center gap-3 whitespace-nowrap text-sm">
              {user ? (
                <>
                  <span className="hidden max-w-40 truncate text-stone-600 sm:block">Hi, {user.name.split(" ")[0]}</span>
                  <button
                    onClick={askLogout}
                    className="pressable rounded-full border border-stone-200 bg-white px-4 py-1.5 font-medium pointer-coarse:min-h-11"
                  >
                    Logout
                  </button>
                </>
              ) : (
                <>
                  <Link href="/login" className="flex items-center px-1 hover:text-brand pointer-coarse:min-h-11">Login</Link>
                  <Link href="/signup" className="pressable flex items-center rounded-full bg-brand px-4 py-1.5 pointer-coarse:min-h-11 font-semibold text-white hover:bg-brand-dark">
                    Sign up
                  </Link>
                </>
              )}
            </div>
          )}
        </div>
      </header>

      <nav
        aria-label="Main"
        className="fixed inset-x-0 bottom-0 z-10 flex border-t border-stone-200/70 bg-white pb-[env(safe-area-inset-bottom)] sm:hidden"
      >
        {links.map((l) => (
          <Link
            key={l.href}
            href={l.href}
            aria-current={isActive(l.href) ? "page" : undefined}
            className={`relative flex flex-1 flex-col items-center gap-0.5 py-2 text-xs font-medium ${
              isActive(l.href) ? "text-brand" : "text-stone-600"
            }`}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true" className="h-6 w-6" fill="none" stroke="currentColor"
              strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
              <path d={ICONS[l.icon]} />
            </svg>
            {l.label}
            <Badge count={l.badge} className="absolute left-1/2 top-1 ml-1.5" />
          </Link>
        ))}
      </nav>

      {confirmingLogout && (
        <ConfirmDialog
          title="Leaving already?"
          message={user?.role === "CUSTOMER" ? "Are you sure you want to log out? Your cart will be here when you're back." : "Are you sure you want to log out?"}
          confirmLabel={loggingOut ? "Logging out..." : "Log out"}
          cancelLabel="Stay"
          busy={loggingOut}
          error={logoutError}
          onConfirm={handleLogout}
          onCancel={() => setConfirmingLogout(false)}
        />
      )}
    </>
  );
}
