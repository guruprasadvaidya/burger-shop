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
    <div className="group relative flex flex-col overflow-hidden rounded-3xl bg-white shadow-soft transition duration-300 hover:-translate-y-1 hover:shadow-lift">
      <Link href={`/menu/${item.id}`}>
        <FoodImage src={item.image_url} alt={item.name} category={item.categories.name} className="aspect-square sm:aspect-auto sm:h-56" dimmed={!item.is_available} />
      </Link>
      <div className="flex flex-1 flex-col gap-2 p-3 sm:p-4">
        <div className="flex items-start justify-between gap-2">
          <Link href={`/menu/${item.id}`} className="text-sm font-semibold leading-snug hover:text-brand sm:text-base">
            {item.name}
          </Link>
          {/* On phones the card is narrow, so the badge sits on the picture instead of squeezing the name. */}
          <span className="absolute left-2 top-2 rounded bg-white sm:static">
            <VegBadge isVeg={item.is_veg} />
          </span>
        </div>
        {item.description && <p className="hidden text-sm sm:line-clamp-2 text-stone-600">{item.description}</p>}
        <div className="mt-auto flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:pt-2">
          <span className="font-bold">{formatPrice(item.price)}</span>
          <AddToCartButton menuItemId={item.id} available={item.is_available} />
        </div>
      </div>
    </div>
  );
}
