/* eslint-disable @next/next/no-img-element */
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { api, ApiError } from "@/lib/api";
import type { MenuItemWithCategory, Paginated } from "@/lib/types";
import { foodArt } from "@/lib/foodArt";
import { formatPrice } from "@/lib/format";
import MenuItemCard from "@/components/MenuItemCard";
import Ticker from "@/components/Ticker";
import { ErrorBox, Spinner } from "@/components/ui";

export default function Home() {
  const [featured, setFeatured] = useState<MenuItemWithCategory[] | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    // PRD §7.1: 3–4 featured burgers
    api<Paginated<MenuItemWithCategory>>("/menu/items?featured=true&limit=4")
      .then((data) => setFeatured(data.items))
      .catch((err) =>
        setError(err instanceof ApiError ? err.message : "The menu ghosted us. Refresh and try again."),
      );
  }, []);

  // The hero sticker names a real item and its live price, so it stays true when the admin edits the menu.
  const heroItem = featured?.find((item) => item.is_available && item.categories.name === "Burgers");
  const heroArt = heroItem ? (heroItem.image_url ?? foodArt(heroItem.name, "Burgers").src) : "/food/classic.webp";

  return (
    <div className="flex flex-col gap-8 sm:gap-10">
      <section className="overflow-hidden rounded-4xl bg-blush text-ink shadow-soft">
        <div className="grid items-center gap-2 px-6 pb-4 pt-8 sm:grid-cols-[3fr_2fr] sm:gap-6 sm:px-10 sm:py-10 lg:px-12 lg:py-16">
          <div>
            <h1 className="font-display text-4xl leading-tight text-brand sm:text-5xl lg:text-6xl">
              No cap,
              <br />
              this burger ate.
            </h1>
            <p className="mt-3 max-w-sm sm:text-lg">Lowkey your new personality trait. Highkey your dinner.</p>
            <Link
              href="/menu"
              className="pressable mt-5 inline-block rounded-full bg-brand px-7 py-3 font-bold text-white hover:bg-brand-dark"
            >
              Say less, Order Now
            </Link>
          </div>
          <div className="relative mx-auto w-52 sm:w-full sm:max-w-96">
            <img src={heroArt} alt="" className="w-full" />
            {heroItem && (
              <Link
                href={`/menu/${heroItem.id}`}
                className="pressable absolute -right-3 bottom-0 rotate-6 rounded-2xl bg-white px-4 py-2 text-center sm:right-0"
              >
                <span className="block text-xs font-semibold">{heroItem.name}</span>
                <span className="block text-2xl font-extrabold leading-tight text-brand">{formatPrice(heroItem.price)}</span>
              </Link>
            )}
          </div>
        </div>
        {/* Real business rules only: no invented claims or fake reviews. */}
        <Ticker phrases={["Free delivery from ₹500", "Cash on delivery, no stress", "Stalk your order live"]} />
        <div aria-hidden="true" className="checkerboard h-6" />
      </section>

      <section>
        <h2 className="font-display text-2xl sm:text-3xl">Main character menu</h2>
        <p className="mb-5 mt-1 text-stone-600">The ones everyone should meet first.</p>
        {error ? (
          <ErrorBox message={error} />
        ) : featured === null ? (
          <Spinner />
        ) : featured.length === 0 ? (
          <p className="text-sm text-stone-500">Nobody&apos;s in the spotlight right now. The full menu still slaps.</p>
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
            {featured.map((item) => (
              <MenuItemCard key={item.id} item={item} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
