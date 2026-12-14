import type { OrderStatus, StatusHistory } from "@/lib/types";
import { formatDateTime, STATUS_LABEL } from "@/lib/format";

const STEPS: OrderStatus[] = ["PLACED", "PREPARING", "OUT_FOR_DELIVERY", "DELIVERED"];

type Props = {
  status: OrderStatus;
  history: Pick<StatusHistory, "status" | "changed_at">[];
};

// PRD §7.10: Placed -> Preparing -> Out for Delivery -> Delivered, with the time each step happened.
export default function StatusTimeline({ status, history }: Props) {
  if (status === "CANCELLED") {
    const cancelled = history.find((h) => h.status === "CANCELLED");
    return (
      <div className="rounded-lg bg-stone-100 px-4 py-3 text-sm">
        <span className="font-semibold">Order cancelled</span>
        {cancelled && <span className="text-stone-600"> · {formatDateTime(cancelled.changed_at)}</span>}
      </div>
    );
  }

  const currentIndex = STEPS.indexOf(status);
  return (
    <ol className="grid grid-cols-4 gap-2">
      {STEPS.map((step, i) => {
        const done = i <= currentIndex;
        const when = history.find((h) => h.status === step)?.changed_at;
        return (
          <li key={step} className="flex flex-col gap-1">
            <div className={`h-2 rounded-full ${done ? "bg-orange-500" : "bg-stone-200"}`} />
            <span className={`text-xs font-semibold sm:text-sm ${done ? "text-stone-900" : "text-stone-400"}`}>
              {STATUS_LABEL[step]}
            </span>
            {when && <span className="hidden text-xs text-stone-500 sm:block">{formatDateTime(when)}</span>}
          </li>
        );
      })}
    </ol>
  );
}
