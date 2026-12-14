import type { OrderStatus } from "@/lib/types";
import { STATUS_LABEL } from "@/lib/format";

const COLORS: Record<OrderStatus, string> = {
  PLACED: "bg-blue-100 text-blue-800",
  PREPARING: "bg-amber-100 text-amber-800",
  OUT_FOR_DELIVERY: "bg-purple-100 text-purple-800",
  DELIVERED: "bg-green-100 text-green-800",
  CANCELLED: "bg-stone-200 text-stone-700",
};

export default function StatusBadge({ status }: { status: OrderStatus }) {
  return (
    <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${COLORS[status]}`}>
      {STATUS_LABEL[status]}
    </span>
  );
}
