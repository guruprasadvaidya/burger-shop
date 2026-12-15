/* eslint-disable @next/next/no-img-element */
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { api, ApiError } from "@/lib/api";
import type { MenuItemWithCategory, Paginated } from "@/lib/types";
import MenuItemCard from "@/components/MenuItemCard";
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

  return (
    <div className="flex flex-col gap-10">
      <section className="overflow-hidden rounded-3xl bg-mustard text-ink">
        <div className="grid items-center gap-6 px-6 py-10 sm:grid-cols-[3fr_2fr] sm:px-12 sm:py-16">
          <div>
            <h1 className="font-display text-5xl leading-none sm:text-6xl lg:text-7xl">
              No cap,
              <br />
              this burger ate.
            </h1>
            <p className="mt-4 max-w-sm text-lg">Lowkey your new personality trait. Highkey your dinner.</p>
            <Link
              href="/menu"
              className="mt-6 inline-block rounded-full bg-brand px-7 py-3 font-semibold text-white hover:bg-brand-dark"
            >
              Say less, Order Now
            </Link>
          </div>
          <img src="/logo.svg" alt="" className="mx-auto w-44 -rotate-6 sm:w-full sm:max-w-72" />
        </div>
        {/* Real business rules only (CLAUDE.md §7): no invented claims or fake reviews. */}
        <ul className="flex flex-wrap justify-center gap-x-8 gap-y-1 bg-ink px-6 py-3 text-sm font-medium text-cream">
          <li>Free delivery from ₹500</li>
          <li>Cash on Delivery</li>
          <li>Live order tracking</li>
        </ul>
      </section>

      <section>
        <h2 className="font-display text-3xl">Main character menu</h2>
        <p className="mb-5 mt-1 text-stone-600">The ones everyone should meet first.</p>
        {error ? (
          <ErrorBox message={error} />
        ) : featured === null ? (
          <Spinner />
        ) : featured.length === 0 ? (
          <p className="text-sm text-stone-500">Nobody&apos;s in the spotlight right now. The full menu still slaps.</p>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {featured.map((item) => (
              <MenuItemCard key={item.id} item={item} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
