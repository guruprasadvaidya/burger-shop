"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { api, ApiError } from "@/lib/api";
import type { OrderDetail } from "@/lib/types";
import { formatDateTime, STATUS_VIBE } from "@/lib/format";
import { usePolling } from "@/hooks/usePolling";
import Guard from "@/components/Guard";
import StatusBadge from "@/components/StatusBadge";
import StatusTimeline from "@/components/StatusTimeline";
import OrderItemsTable from "@/components/OrderItemsTable";
import PriceSummary from "@/components/PriceSummary";
import { Button, ErrorBox, Spinner } from "@/components/ui";

export default function OrderDetailPage() {
  return (
    <Guard role="CUSTOMER">
      <OrderDetailContent />
    </Guard>
  );
}

function OrderDetailContent() {
  const { id } = useParams<{ id: string }>();
  const [order, setOrder] = useState<OrderDetail | null>(null);
  const [loadError, setLoadError] = useState("");
  const [actionError, setActionError] = useState("");
  const [cancelling, setCancelling] = useState(false);

  const load = useCallback(() => {
    api<OrderDetail>(`/orders/${id}`)
      .then(setOrder)
      // 404 also covers "this order belongs to someone else" (server hides it on purpose)
      .catch((err) => setLoadError(err instanceof ApiError ? err.message : "Couldn't load this order. Refresh and try again."));
  }, [id]);

  useEffect(load, [load]);

  // PRD §7.10: auto refresh every 15 s. Stop once the order can't change any more.
  const isFinal = order?.status === "DELIVERED" || order?.status === "CANCELLED";
  usePolling(load, 15_000, !!order && !isFinal);

  async function cancelOrder() {
    if (!window.confirm("Cancel this order? It can't be undone.")) return;
    setCancelling(true);
    setActionError("");
    try {
      const updated = await api<OrderDetail>(`/orders/${id}/cancel`, { method: "PATCH" });
      setOrder(updated);
    } catch (err) {
      // Race: the admin may have moved it to PREPARING a moment ago -> 400 from the server.
      setActionError(err instanceof ApiError ? err.message : "Couldn't cancel the order. Try again.");
      load(); // refresh so the screen shows the real current status
    } finally {
      setCancelling(false);
    }
  }

  if (loadError) {
    return (
      <div className="flex flex-col gap-3">
        <ErrorBox message={loadError} />
        <Link href="/orders" className="self-start py-1 text-sm font-medium text-brand pointer-coarse:py-3 pointer-coarse:-my-1">← My Orders</Link>
      </div>
    );
  }
  if (!order) return <Spinner />;

  const a = order.address_snapshot;

  return (
    <div className="flex flex-col gap-4">
      <Link href="/orders" className="self-start py-1 text-sm font-medium text-brand pointer-coarse:py-3 pointer-coarse:-my-1">← My Orders</Link>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-mono text-xl font-bold">{order.order_number}</h1>
          <p className="text-sm text-stone-500">Placed {formatDateTime(order.created_at)}</p>
        </div>
        <StatusBadge status={order.status} />
      </div>

      <section className="rounded-3xl bg-white shadow-soft p-5">
        <StatusTimeline status={order.status} history={order.order_status_history} />
        <p className="mt-4 font-medium">{STATUS_VIBE[order.status]}</p>
        {!isFinal && <p className="mt-1 text-xs text-stone-500">This page updates itself. No need to refresh.</p>}
      </section>

      <ErrorBox message={actionError} />

      <div className="grid gap-4 md:grid-cols-2">
        <section className="flex flex-col gap-3 rounded-3xl bg-white shadow-soft p-5">
          <h2 className="font-bold">Items</h2>
          <OrderItemsTable items={order.order_items} />
          <div className="border-t border-stone-200 pt-3">
            <PriceSummary subtotal={order.subtotal} deliveryFee={order.delivery_fee} tax={order.tax} total={order.total} />
          </div>
        </section>

        <section className="flex flex-col gap-3 rounded-3xl bg-white shadow-soft p-5 text-sm">
          <h2 className="font-bold">Delivery address</h2>
          <p>
            <span className="font-medium">{a.fullName}</span> · {a.phone}
            <br />
            {a.line1}{a.landmark ? `, ${a.landmark}` : ""}
            <br />
            {a.city} - {a.pincode}
          </p>
          <p className="text-stone-600">Payment: Cash on Delivery</p>
          {order.note && <p className="text-stone-600">Note: “{order.note}”</p>}

          {/* PRD: Cancel visible only while PLACED (server enforces it too). */}
          {order.status === "PLACED" && (
            <Button variant="danger" className="mt-auto" disabled={cancelling} onClick={cancelOrder}>
              {cancelling ? "Cancelling..." : "Cancel Order"}
            </Button>
          )}
        </section>
      </div>
    </div>
  );
}
