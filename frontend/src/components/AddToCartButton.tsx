"use client";

import { useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { useCart } from "@/context/CartContext";
import { ApiError } from "@/lib/api";
import { Button } from "./ui";

type Props = {
  menuItemId: number;
  quantity?: number;
  available: boolean;
};

// One place for the "add to cart" rules: guests -> login, admins -> hidden, sold out -> disabled.
export default function AddToCartButton({ menuItemId, quantity = 1, available }: Props) {
  const { user } = useAuth();
  const { addToCart } = useCart();
  const router = useRouter();
  const pathname = usePathname();
  const [status, setStatus] = useState<"idle" | "adding" | "added">("idle");
  const [error, setError] = useState("");

  if (user?.role === "ADMIN") return null; // admins can't have a cart (API would return 403)

  async function handleClick() {
    if (!user) {
      // PRD §7.4: guests must log in first; come back here afterwards.
      router.push(`/login?next=${encodeURIComponent(pathname)}`);
      return;
    }
    setError("");
    setStatus("adding");
    try {
      await addToCart(menuItemId, quantity);
      setStatus("added");
      setTimeout(() => setStatus("idle"), 1500);
    } catch (err) {
      // e.g. "Maximum quantity per item is 10" or "Menu item is currently unavailable"
      setError(err instanceof ApiError ? err.message : "That didn't add. Run it back?");
      setStatus("idle");
    }
  }

  return (
    <div className="flex flex-col gap-1">
      <Button className="px-3! sm:px-5!" onClick={handleClick} disabled={!available || status === "adding"}>
        {!available ? "Sold Out 💀" : status === "adding" ? "Securing..." : status === "added" ? "Secured ✓" : "Add to Cart"}
      </Button>
      {error && <p className="text-xs text-red-600">{error}</p>}
    </div>
  );
}
