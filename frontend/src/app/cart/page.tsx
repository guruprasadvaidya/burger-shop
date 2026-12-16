"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useCart } from "@/context/CartContext";
import { ApiError } from "@/lib/api";
import { formatPrice } from "@/lib/format";
import Guard from "@/components/Guard";
import FoodImage from "@/components/FoodImage";
import PriceSummary from "@/components/PriceSummary";
import { Button, ErrorBox, Spinner } from "@/components/ui";

// Business rules mirrored for HINTS ONLY. The server enforces them at checkout.
const MIN_ORDER = 100;
const FREE_DELIVERY_FROM = 500;

export default function CartPage() {
  return (
    <Guard role="CUSTOMER">
      <CartContent />
    </Guard>
  );
}

function CartContent() {
  const { cart, refreshCart, updateQuantity, removeItem, clearCart } = useCart();
  const [loadError, setLoadError] = useState("");
  const [actionError, setActionError] = useState("");
  const [busy, setBusy] = useState(false); // one change at a time -> no double-click races

  // Always load fresh totals when the page opens (prices may have changed since).
  useEffect(() => {
    refreshCart().catch((err) =>
      setLoadError(err instanceof ApiError ? err.message : "Couldn't load your cart. Refresh and try again."),
    );
  }, [refreshCart]);

  // Wraps every cart action: disable buttons, run it, show the server's message on failure.
  async function run(action: () => Promise<void>) {
    setBusy(true);
    setActionError("");
    try {
      await action();
    } catch (err) {
      setActionError(err instanceof ApiError ? err.message : "Something went wrong");
    } finally {
      setBusy(false);
    }
  }

  if (loadError) return <ErrorBox message={loadError} />;
  if (!cart) return <Spinner />;

  if (cart.items.length === 0) {
    return (
      <div className="py-16 text-center">
        <p className="text-5xl">🛒</p>
        <h1 className="mt-3 font-display text-3xl">Cart&apos;s giving... nothing</h1>
        <p className="mt-1 text-stone-600">It&apos;s empty. Let&apos;s fix that.</p>
        <Link href="/menu" className="mt-4 pressable inline-block rounded-full bg-brand px-5 py-2 pointer-coarse:py-3 text-sm font-semibold text-white">
          Browse the menu
        </Link>
      </div>
    );
  }

  const subtotal = Number(cart.subtotal);
  const belowMinimum = subtotal < MIN_ORDER;

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <h1 className="font-display text-2xl sm:text-3xl">Your cart</h1>
        <Button
          variant="secondary"
          className="shrink-0 whitespace-nowrap"
          disabled={busy}
          onClick={() => window.confirm("Remove everything from your cart? No undo on this one.") && run(clearCart)}
        >
          Clear cart
        </Button>
      </div>

      <ErrorBox message={actionError} />

      <div className="grid gap-6 lg:grid-cols-3">
        <ul className="flex flex-col gap-3 lg:col-span-2">
          {cart.items.map((item) => (
            <li key={item.id} className="flex flex-wrap items-center gap-x-2 gap-y-3 rounded-3xl sm:gap-x-4 bg-white shadow-soft p-3">
              <FoodImage src={item.image} alt={item.name} className="h-16 w-16! shrink-0 rounded-2xl" />
              {/* On phones the name takes the rest of row 1 and the controls wrap to row 2. */}
              <div className="min-w-0 flex-1 basis-[calc(100%-6rem)] pl-1 sm:pl-0 sm:basis-0">
                <p className="font-medium">{item.name}</p>
                <p className="text-sm text-stone-500">{formatPrice(item.price)} each</p>
              </div>

              {/* Quantity stepper: "−" at 1 sends quantity 0, which the backend treats as remove. */}
              <div className="flex items-center rounded-full border border-stone-300">
                <button className="h-9 w-10 text-lg disabled:opacity-40 pointer-coarse:size-11" disabled={busy}
                  onClick={() => run(() => updateQuantity(item.id, item.quantity - 1))}
                  aria-label={`Decrease ${item.name}`}>−</button>
                <span className="w-8 text-center text-sm">{item.quantity}</span>
                <button className="h-9 w-10 text-lg disabled:opacity-40 pointer-coarse:size-11" disabled={busy || item.quantity >= 10}
                  onClick={() => run(() => updateQuantity(item.id, item.quantity + 1))}
                  aria-label={`Increase ${item.name}`}>+</button>
              </div>

              <p className="ml-auto text-right sm:w-24 font-semibold">{formatPrice(item.lineTotal)}</p>
              <button className="size-9 text-stone-500 pointer-coarse:size-11 hover:text-red-600 disabled:opacity-40" disabled={busy}
                onClick={() => run(() => removeItem(item.id))} aria-label={`Remove ${item.name}`}>✕</button>
            </li>
          ))}
        </ul>

        <aside className="flex h-fit flex-col gap-4 rounded-3xl bg-white shadow-soft p-5">
          <h2 className="font-bold">Order summary</h2>
          <PriceSummary subtotal={cart.subtotal} deliveryFee={cart.deliveryFee} tax={cart.tax} total={cart.total} />

          {subtotal < FREE_DELIVERY_FROM && (
            <p className="rounded-md bg-cream px-3 py-2 text-xs text-brand-dark">
              {formatPrice(FREE_DELIVERY_FROM - subtotal)} away from free delivery. Just saying 👀
            </p>
          )}
          {belowMinimum && (
            <p className="rounded-md bg-red-50 px-3 py-2 text-xs text-red-700">
              Minimum order is {formatPrice(MIN_ORDER)}. Add {formatPrice(MIN_ORDER - subtotal)} more to checkout.
            </p>
          )}

          {belowMinimum ? (
            <Button disabled>Proceed to Checkout</Button>
          ) : (
            <Link href="/checkout" className="pressable rounded-full bg-brand px-5 py-2 pointer-coarse:py-3 text-center text-sm font-semibold text-white hover:bg-brand-dark">
              Proceed to Checkout
            </Link>
          )}
        </aside>
      </div>
    </div>
  );
}
