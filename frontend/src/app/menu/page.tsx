/* eslint-disable @next/next/no-img-element */
"use client";

import { useEffect, useState } from "react";
import { api, ApiError } from "@/lib/api";
import type { Category, MenuItemWithCategory, Paginated } from "@/lib/types";
import MenuItemCard from "@/components/MenuItemCard";
import { Button, ErrorBox, Spinner } from "@/components/ui";

type Result = {
  key: string; // which query this result belongs to
  data?: Paginated<MenuItemWithCategory>;
  error?: string;
};

export default function MenuPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [category, setCategory] = useState(""); // "" = All
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState(""); // debounced copy of searchInput
  const [page, setPage] = useState(1);
  const [result, setResult] = useState<Result | null>(null);

  // Categories: backend doesn't sort them (B-4), so we sort by sort_order here.
  useEffect(() => {
    api<Category[]>("/menu/categories")
      .then((data) => setCategories([...data].sort((a, b) => a.sort_order - b.sort_order)))
      .catch(() => setCategories([]));
  }, []);

  // Debounce: wait 300 ms after the user stops typing before searching (fewer requests).
  useEffect(() => {
    const t = setTimeout(() => {
      setSearch(searchInput.trim());
      setPage(1);
    }, 300);
    return () => clearTimeout(t);
  }, [searchInput]);

  const params = new URLSearchParams({ page: String(page), limit: "12" });
  if (category) params.set("category", category);
  if (search) params.set("search", search);
  const queryKey = params.toString();

  useEffect(() => {
    // Race-condition guard: if the query changes before this response arrives,
    // the cleanup sets `stale` and the old response is ignored.
    let stale = false;
    api<Paginated<MenuItemWithCategory>>(`/menu/items?${queryKey}`)
      .then((data) => !stale && setResult({ key: queryKey, data }))
      .catch((err) =>
        !stale && setResult({ key: queryKey, error: err instanceof ApiError ? err.message : "The menu ghosted us. Refresh and try again." }),
      );
    return () => {
      stale = true;
    };
  }, [queryKey]);

  // Loading = we don't yet have a result for the CURRENT query.
  const loading = result?.key !== queryKey;

  function selectCategory(name: string) {
    setCategory(name);
    setPage(1);
  }

  return (
    <div className="flex flex-col gap-5">
      <section className="overflow-hidden rounded-4xl bg-blush text-ink shadow-soft">
        <div className="flex items-center justify-between gap-2 px-5 sm:px-10">
          <div className="py-5 sm:py-8">
            <h1 className="font-display text-2xl leading-tight text-brand sm:text-4xl lg:text-5xl">The menu ate</h1>
            <p className="mt-1 sm:mt-2 sm:text-lg">Now it&apos;s your turn.</p>
          </div>
          <img src="/food/combo_cheese.webp" alt="" className="-mr-3 w-32 shrink-0 sm:mr-0 sm:w-48 lg:w-60" />
        </div>
        <div aria-hidden="true" className="checkerboard h-6" />
      </section>

      <input
        type="search"
        aria-label="Search the menu"
        placeholder="Feed the craving..."
        value={searchInput}
        onChange={(e) => setSearchInput(e.target.value)}
        className="w-full rounded-full border border-stone-200 bg-white px-5 py-2.5 text-sm shadow-soft outline-none focus:ring-2 focus:ring-mustard sm:max-w-sm"
      />

      {/* One swipeable row on phones. The negative margin lets it run to the screen edge. */}
      <div className="scroll-row -mx-4 flex gap-2 px-4 pb-3 -mb-3 sm:mx-0 sm:flex-wrap sm:px-0">
        {[{ id: 0, name: "" }, ...categories].map((c) => (
          <button
            key={c.id}
            onClick={() => selectCategory(c.name)}
            aria-pressed={category === c.name}
            className={`shrink-0 rounded-full px-4 pointer-coarse:min-h-11 shadow-soft transition py-1.5 text-sm font-medium ${
              category === c.name ? "bg-brand text-white" : "bg-white hover:bg-stone-100"
            }`}
          >
            {c.name || "All"}
          </button>
        ))}
      </div>

      {loading ? (
        <Spinner />
      ) : result?.error ? (
        <ErrorBox message={result.error} />
      ) : result?.data && result.data.items.length === 0 ? (
        <p className="py-10 text-center text-sm text-stone-500">Nothing came up. Try another craving?</p>
      ) : (
        result?.data && (
          <>
            <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3">
              {result.data.items.map((item) => (
                <MenuItemCard key={item.id} item={item} />
              ))}
            </div>
            {result.data.pagination.totalPages > 1 && (
              <div className="flex items-center justify-center gap-3">
                <Button variant="secondary" disabled={page <= 1} onClick={() => setPage(page - 1)}>Previous</Button>
                <span className="text-sm text-stone-600">
                  Page {page} of {result.data.pagination.totalPages}
                </span>
                <Button variant="secondary" disabled={page >= result.data.pagination.totalPages} onClick={() => setPage(page + 1)}>Next</Button>
              </div>
            )}
          </>
        )
      )}
    </div>
  );
}
