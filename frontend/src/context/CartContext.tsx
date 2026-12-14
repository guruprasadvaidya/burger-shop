"use client";

import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { api } from "@/lib/api";
import type { Cart } from "@/lib/types";
import { useAuth } from "./AuthContext";

type CartContextValue = {
  cart: Cart | null; // null for guests and admins (admins can't use cart APIs -> 403)
  itemCount: number; // total quantity, shown in the navbar
  refreshCart: () => Promise<void>;
  addToCart: (menuItemId: number, quantity: number) => Promise<void>;
};

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const isCustomer = user?.role === "CUSTOMER";
  const [cart, setCart] = useState<Cart | null>(null);

  // The server is the source of truth for the cart (prices + totals are calculated there).
  const refreshCart = useCallback(async () => {
    const data = await api<Cart>("/cart");
    setCart(data);
  }, []);

  // Load the cart whenever a customer logs in.
  useEffect(() => {
    if (!isCustomer) return;
    api<Cart>("/cart")
      .then(setCart)
      .catch(() => setCart(null));
  }, [isCustomer, user?.id]);

  // POST /cart/items returns a raw row, not the summary -> refetch the summary afterwards.
  const addToCart = useCallback(
    async (menuItemId: number, quantity: number) => {
      await api("/cart/items", { method: "POST", body: { menuItemId, quantity } });
      await refreshCart();
    },
    [refreshCart],
  );

  // Derive instead of resetting state: a guest/admin never sees a previous customer's cart.
  const visibleCart = isCustomer ? cart : null;
  const itemCount = visibleCart?.items.reduce((sum, item) => sum + item.quantity, 0) ?? 0;

  return (
    <CartContext.Provider value={{ cart: visibleCart, itemCount, refreshCart, addToCart }}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used inside <CartProvider>");
  return ctx;
}
