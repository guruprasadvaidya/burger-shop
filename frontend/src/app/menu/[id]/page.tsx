"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { api, ApiError } from "@/lib/api";
import type { MenuItem } from "@/lib/types";
import { formatPrice } from "@/lib/format";
import AddToCartButton from "@/components/AddToCartButton";
import FoodImage from "@/components/FoodImage";
import { VegBadge } from "@/components/MenuItemCard";
import { ErrorBox, Spinner } from "@/components/ui";

export default function MenuItemPage() {
  const { id } = useParams<{ id: string }>();
  const [item, setItem] = useState<MenuItem | null>(null);
  const [error, setError] = useState("");
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    api<MenuItem>(`/menu/items/${id}`)
      .then(setItem)
      .catch((err) =>
        // 404 "menu item not found", or 400 for a non-numeric id
        setError(err instanceof ApiError && err.status !== 0 ? "This item doesn't exist. We checked twice." : "Couldn't load this one. Refresh and try again."),
      );
  }, [id]);

  if (error) {
    return (
      <div className="flex flex-col gap-3">
        <ErrorBox message={error} />
        <Link href="/menu" className="self-start py-1 text-sm font-medium text-brand pointer-coarse:py-3 pointer-coarse:-my-1">← Back to menu</Link>
      </div>
    );
  }
  if (!item) return <Spinner />;

  return (
    <div className="flex flex-col gap-4">
      <Link href="/menu" className="self-start py-1 text-sm font-medium text-brand pointer-coarse:py-3 pointer-coarse:-my-1">← Back to menu</Link>
      <div className="grid gap-6 overflow-hidden rounded-3xl bg-white shadow-soft md:grid-cols-2">
        <FoodImage src={item.image_url} alt={item.name} className="h-64 sm:h-80 md:h-full md:min-h-96" dimmed={!item.is_available} />
        <div className="flex flex-col gap-4 p-5 sm:p-6">
          <div className="flex items-start justify-between gap-3">
            <h1 className="font-display text-2xl sm:text-3xl">{item.name}</h1>
            <VegBadge isVeg={item.is_veg} />
          </div>
          {item.description && <p className="text-stone-600">{item.description}</p>}
          <p className="text-2xl font-bold">{formatPrice(item.price)}</p>

          {item.is_available && (
            <div className="flex items-center gap-3">
              <span className="text-sm font-medium">Quantity</span>
              {/* PRD §7.5: selector limited to 1–10 (backend also enforces the 10 max across repeat adds) */}
              <div className="flex items-center rounded-full border border-stone-300">
                <button className="h-9 w-10 text-lg disabled:opacity-40 pointer-coarse:size-11" disabled={quantity <= 1}
                  onClick={() => setQuantity(quantity - 1)} aria-label="Decrease quantity">−</button>
                <span className="w-8 text-center">{quantity}</span>
                <button className="h-9 w-10 text-lg disabled:opacity-40 pointer-coarse:size-11" disabled={quantity >= 10}
                  onClick={() => setQuantity(quantity + 1)} aria-label="Increase quantity">+</button>
              </div>
            </div>
          )}

          <AddToCartButton menuItemId={item.id} quantity={quantity} available={item.is_available} />
        </div>
      </div>
    </div>
  );
}
