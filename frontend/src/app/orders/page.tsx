"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { api, ApiError } from "@/lib/api";
import type { OrderListItem, Paginated } from "@/lib/types";
import { formatDateTime, formatPrice } from "@/lib/format";
import { usePolling } from "@/hooks/usePolling";
import Guard from "@/components/Guard";
import StatusBadge from "@/components/StatusBadge";
import { Button, ErrorBox, Spinner } from "@/components/ui";

export default function MyOrdersPage() {
  return (
    <Guard role="CUSTOMER">
      <OrdersContent />
    </Guard>
  );
}

function OrdersContent() {
  const [page, setPage] = useState(1);
  const [data, setData] = useState<Paginated<OrderListItem> | null>(null);
  const [error, setError] = useState("");

  const load = useCallback(() => {
    api<Paginated<OrderListItem>>(`/orders?page=${page}&limit=10`)
      .then((d) => {
        setData(d);
        setError("");
      })
      .catch((err) => setError(err instanceof ApiError ? err.message : "Couldn't load your orders. Refresh and try again."));
  }, [page]);

  useEffect(load, [load]);
  usePolling(load, 15_000); // statuses change while the customer waits

  if (error && !data) return <ErrorBox message={error} />;
  if (!data) return <Spinner />;

  if (data.items.length === 0) {
    return (
      <div className="py-16 text-center">
        <p className="text-5xl">🧾</p>
        <h1 className="mt-3 font-display text-3xl">No orders yet? Wild.</h1>
        <p className="mt-1 text-stone-600">Every food era starts somewhere.</p>
        <Link href="/menu" className="mt-4 inline-block text-sm font-medium text-brand">Start yours →</Link>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <h1 className="font-display text-3xl">My Orders</h1>
      {error && <ErrorBox message={error} />}
      <ul className="flex flex-col gap-3">
        {data.items.map((o) => (
          <li key={o.id}>
            <Link href={`/orders/${o.id}`}
              className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-stone-200 bg-white p-4 hover:border-brand">
              <div>
                <p className="font-mono font-semibold">{o.order_number}</p>
                <p className="text-sm text-stone-500">
                  {formatDateTime(o.created_at)} · {o._count.order_items} item{o._count.order_items === 1 ? "" : "s"}
                </p>
              </div>
              <div className="flex items-center gap-3">
                <span className="font-semibold">{formatPrice(o.total)}</span>
                <StatusBadge status={o.status} />
              </div>
            </Link>
          </li>
        ))}
      </ul>
      {data.pagination.totalPages > 1 && (
        <div className="flex items-center justify-center gap-3">
          <Button variant="secondary" disabled={page <= 1} onClick={() => setPage(page - 1)}>Previous</Button>
          <span className="text-sm text-stone-600">Page {page} of {data.pagination.totalPages}</span>
          <Button variant="secondary" disabled={page >= data.pagination.totalPages} onClick={() => setPage(page + 1)}>Next</Button>
        </div>
      )}
    </div>
  );
}
