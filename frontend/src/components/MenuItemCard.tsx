import Link from "next/link";
import type { MenuItemWithCategory } from "@/lib/types";
import { formatPrice } from "@/lib/format";
import AddToCartButton from "./AddToCartButton";
import FoodImage from "./FoodImage";

export function VegBadge({ isVeg }: { isVeg: boolean }) {
  return (
    <span
      className={`rounded border px-1.5 py-0.5 text-xs font-medium ${
        isVeg ? "border-green-600 text-green-700" : "border-red-600 text-red-700"
      }`}
    >
      {isVeg ? "Veg" : "Non-veg"}
    </span>
  );
}

export default function MenuItemCard({ item }: { item: MenuItemWithCategory }) {
  return (
    <div className="flex flex-col overflow-hidden group rounded-3xl bg-white shadow-soft transition duration-300 hover:-translate-y-1 hover:shadow-lift">
      <Link href={`/menu/${item.id}`}>
        <FoodImage src={item.image_url} alt={item.name} category={item.categories.name} className="h-44 text-8xl" dimmed={!item.is_available} />
      </Link>
      <div className="flex flex-1 flex-col gap-2 p-4">
        <div className="flex items-start justify-between gap-2">
          <Link href={`/menu/${item.id}`} className="font-semibold hover:text-brand">
            {item.name}
          </Link>
          <VegBadge isVeg={item.is_veg} />
        </div>
        {item.description && <p className="line-clamp-2 text-sm text-stone-600">{item.description}</p>}
        <div className="mt-auto flex items-center justify-between gap-2 pt-2">
          <span className="font-bold">{formatPrice(item.price)}</span>
          <AddToCartButton menuItemId={item.id} available={item.is_available} />
        </div>
      </div>
    </div>
  );
}
