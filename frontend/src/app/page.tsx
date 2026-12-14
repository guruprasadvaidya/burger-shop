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
      .catch((err) => setError(err instanceof ApiError ? err.message : "Could not load menu"));
  }, []);

  return (
    <div className="flex flex-col gap-10">
      <section className="rounded-2xl bg-gradient-to-br from-orange-500 to-red-500 px-6 py-14 text-center text-white sm:py-20">
        <h1 className="text-3xl font-extrabold sm:text-5xl">Burger Shop</h1>
        <p className="mx-auto mt-3 max-w-md text-orange-50">
          Fresh, juicy burgers delivered hot to your door. Cash on Delivery.
        </p>
        <Link
          href="/menu"
          className="mt-6 inline-block rounded-full bg-white px-6 py-3 font-semibold text-orange-600 shadow hover:bg-orange-50"
        >
          Order Now
        </Link>
      </section>

      <section>
        <h2 className="mb-4 text-xl font-bold">Featured</h2>
        {error ? (
          <ErrorBox message={error} />
        ) : featured === null ? (
          <Spinner />
        ) : featured.length === 0 ? (
          <p className="text-sm text-stone-500">No featured items right now.</p>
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
