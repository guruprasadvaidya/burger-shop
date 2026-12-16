"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { api, ApiError } from "@/lib/api";
import type { AdminOrderDetail, OrderStatus } from "@/lib/types";
import { formatDateTime, STATUS_LABEL } from "@/lib/format";
import { ACTION_LABEL, NEXT_STATUSES } from "@/lib/orderStatus";
import Guard from "@/components/Guard";
import StatusBadge from "@/components/StatusBadge";
import StatusTimeline from "@/components/StatusTimeline";
import OrderItemsTable from "@/components/OrderItemsTable";
import PriceSummary from "@/components/PriceSummary";
import { Button, ErrorBox, Spinner } from "@/components/ui";

export default function AdminOrderDetailPage() {
  return (
    <Guard role="ADMIN">
      <AdminOrderDetailContent />
    </Guard>
  );
}

function AdminOrderDetailContent() {
  const { id } = useParams<{ id: string }>();
  const [order, setOrder] = useState<AdminOrderDetail | null>(null);
  const [loadError, setLoadError] = useState("");
  const [actionError, setActionError] = useState("");
  const [updating, setUpdating] = useState(false);

  const load = useCallback(() => {
    api<AdminOrderDetail>(`/admin/orders/${id}`)
      .then(setOrder)
      .catch((err) => setLoadError(err instanceof ApiError ? err.message : "Could not load order"));
  }, [id]);

  useEffect(load, [load]);

  async function moveTo(next: OrderStatus) {
    if (next === "CANCELLED" && !window.confirm("Cancel this order?")) return;
    setUpdating(true);
    setActionError("");
    try {
      await api(`/admin/orders/${id}/status`, { method: "PATCH", body: { status: next } });
    } catch (err) {
      // e.g. "Invalid order status transition", or "Order status changed. Please try again."
      // (another admin, or the customer cancelling, got there first: optimistic concurrency)
      setActionError(err instanceof ApiError ? err.message : "Could not update status");
    } finally {
      // PATCH response has no customer info, so re-fetch the full admin view either way.
      load();
      setUpdating(false);
    }
  }

  if (loadError) {
    return (
      <div className="flex flex-col gap-3">
        <ErrorBox message={loadError} />
        <Link href="/admin/orders" className="self-start py-1 text-sm font-medium text-brand pointer-coarse:py-3 pointer-coarse:-my-1">← All orders</Link>
      </div>
    );
  }
  if (!order) return <Spinner />;

  const a = order.address_snapshot;
  const nextStatuses = NEXT_STATUSES[order.status];

  return (
    <div className="flex flex-col gap-4">
      <Link href="/admin/orders" className="self-start py-1 text-sm font-medium text-brand pointer-coarse:py-3 pointer-coarse:-my-1">← All orders</Link>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-mono text-xl font-bold">{order.order_number}</h1>
          <p className="text-sm text-stone-500">Placed {formatDateTime(order.created_at)}</p>
        </div>
        <StatusBadge status={order.status} />
      </div>

      <section className="flex flex-col gap-4 rounded-3xl bg-white p-5 shadow-soft">
        <StatusTimeline status={order.status} history={order.order_status_history} />
        <ErrorBox message={actionError} />
        {nextStatuses.length > 0 ? (
          <div className="flex flex-wrap gap-3">
            {/* Only VALID next steps are offered: the admin can't skip PLACED -> DELIVERED. */}
            {nextStatuses.map((s) => (
              <Button key={s} variant={s === "CANCELLED" ? "danger" : "primary"} disabled={updating} onClick={() => moveTo(s)}>
                {updating ? "Updating..." : ACTION_LABEL[s]}
              </Button>
            ))}
          </div>
        ) : (
          <p className="text-sm text-stone-500">This order is {STATUS_LABEL[order.status].toLowerCase()}. No further actions.</p>
        )}
      </section>

      <div className="grid gap-4 md:grid-cols-2">
        <section className="flex flex-col gap-3 rounded-3xl bg-white p-5 shadow-soft">
          <h2 className="font-bold">Items</h2>
          <OrderItemsTable items={order.order_items} />
          <div className="border-t border-stone-200 pt-3">
            <PriceSummary subtotal={order.subtotal} deliveryFee={order.delivery_fee} tax={order.tax} total={order.total} />
          </div>
        </section>

        <section className="flex flex-col gap-3 rounded-3xl bg-white p-5 shadow-soft text-sm">
          <h2 className="font-bold">Customer</h2>
          <p>
            <span className="font-medium">{order.users.name}</span>
            <br />
            <span className="break-all">{order.users.email}</span> · {order.users.phone}
          </p>
          <h2 className="font-bold">Deliver to</h2>
          <p>
            {a.fullName} · {a.phone}
            <br />
            {a.line1}{a.landmark ? `, ${a.landmark}` : ""}, {a.city} - {a.pincode}
          </p>
          <p className="text-stone-600">Payment: Cash on Delivery</p>
          {order.note && <p className="rounded-md bg-amber-50 px-3 py-2 text-amber-900">Note: “{order.note}”</p>}

          <h2 className="font-bold">History</h2>
          <ul className="flex flex-col gap-1 text-stone-600">
            {order.order_status_history.map((h) => (
              <li key={h.id}>
                {STATUS_LABEL[h.status]} · {formatDateTime(h.changed_at)}
                {h.users && <span className="text-stone-400"> · by {h.users.name}</span>}
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}
