import type { OrderItem } from "@/lib/types";
import { formatPrice } from "@/lib/format";

// Uses the SNAPSHOT name/price: what the customer actually paid, even if the menu changed later.
export default function OrderItemsTable({ items }: { items: OrderItem[] }) {
  return (
    <ul className="flex flex-col gap-2 text-sm">
      {items.map((i) => (
        <li key={i.id} className="flex justify-between gap-3">
          <span>
            {i.quantity} × {i.name_snapshot}{" "}
            <span className="text-stone-500">({formatPrice(i.price_snapshot)} each)</span>
          </span>
          <span className="font-medium">{formatPrice(i.line_total)}</span>
        </li>
      ))}
    </ul>
  );
}
