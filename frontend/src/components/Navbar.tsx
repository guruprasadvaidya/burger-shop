"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { useCart } from "@/context/CartContext";

export default function Navbar() {
  const { user, loading, logout } = useAuth();
  const { itemCount } = useCart();
  const router = useRouter();

  async function handleLogout() {
    await logout();
    router.push("/");
  }

  const isAdmin = user?.role === "ADMIN";

  return (
    <header className="sticky top-0 z-10 border-b border-stone-200 bg-white">
      <nav className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-5 gap-y-2 px-4 py-3">
        <Link href={isAdmin ? "/admin/orders" : "/"} className="text-lg font-bold text-orange-600">
          🍔 Burger Shop
        </Link>

        <div className="flex flex-1 flex-wrap items-center gap-x-5 gap-y-2 text-sm font-medium text-stone-700">
          {isAdmin ? (
            <>
              <Link href="/admin/orders" className="hover:text-orange-600">Orders</Link>
              <Link href="/admin/menu" className="hover:text-orange-600">Manage Menu</Link>
            </>
          ) : (
            <>
              <Link href="/menu" className="hover:text-orange-600">Menu</Link>
              {user && (
                <Link href="/orders" className="hover:text-orange-600">My Orders</Link>
              )}
              <Link href="/cart" className="hover:text-orange-600">
                Cart
                {itemCount > 0 && (
                  <span className="ml-1 rounded-full bg-orange-600 px-2 py-0.5 text-xs text-white">
                    {itemCount}
                  </span>
                )}
              </Link>
            </>
          )}
        </div>

        {/* While /auth/me is loading we render nothing here, to avoid flashing "Login" for a logged-in user. */}
        {!loading && (
          <div className="flex items-center gap-3 text-sm">
            {user ? (
              <>
                <span className="text-stone-600">Hi, {user.name.split(" ")[0]}</span>
                <button
                  onClick={handleLogout}
                  className="rounded-md border border-stone-300 px-3 py-1.5 hover:bg-stone-100"
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link href="/login" className="hover:text-orange-600">Login</Link>
                <Link
                  href="/signup"
                  className="rounded-md bg-orange-600 px-3 py-1.5 font-medium text-white hover:bg-orange-700"
                >
                  Sign up
                </Link>
              </>
            )}
          </div>
        )}
      </nav>
    </header>
  );
}
