"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { api, ApiError } from "@/lib/api";
import type { AdminOrderListItem, OrderStatus, Paginated } from "@/lib/types";
import { formatDateTime, formatPrice, STATUS_LABEL } from "@/lib/format";
import { ACTIVE_STATUSES, COMPLETED_STATUSES } from "@/lib/orderStatus";
import { usePolling } from "@/hooks/usePolling";
import Guard from "@/components/Guard";
import StatusBadge from "@/components/StatusBadge";
import { Button, ErrorBox, Spinner } from "@/components/ui";

type Tab = "active" | "completed" | "all";
const TAB_STATUSES: Record<Tab, OrderStatus[]> = {
  active: ACTIVE_STATUSES,
  completed: COMPLETED_STATUSES,
  all: [...ACTIVE_STATUSES, ...COMPLETED_STATUSES],
};

export default function AdminOrdersPage() {
  return (
    <Guard role="ADMIN">
      <AdminOrdersContent />
    </Guard>
  );
}

function AdminOrdersContent() {
  const router = useRouter();
  const [tab, setTab] = useState<Tab>("active");
  const [status, setStatus] = useState<OrderStatus | "">(""); // "" = every status in the tab
  const [date, setDate] = useState(""); // YYYY-MM-DD (IST day on the backend)
  const [page, setPage] = useState(1);
  const [data, setData] = useState<Paginated<AdminOrderListItem> | null>(null);
  const [error, setError] = useState("");

  const statuses = status ? [status] : TAB_STATUSES[tab];
  const params = new URLSearchParams({ page: String(page), limit: "15", status: statuses.join(",") });
  if (date) params.set("date", date);
  const query = params.toString();

  const load = useCallback(() => {
    api<Paginated<AdminOrderListItem>>(`/admin/orders?${query}`)
      .then((d) => {
        setData(d);
        setError("");
      })
      .catch((err) => setError(err instanceof ApiError ? err.message : "Could not load orders"));
  }, [query]);

  useEffect(load, [load]);
  usePolling(load, 15_000); // new orders appear without a manual refresh

  function changeTab(t: Tab) {
    setTab(t);
    setStatus("");
    setPage(1);
  }

  return (
    <div className="flex flex-col gap-4">
      <h1 className="text-2xl font-bold">Orders</h1>

      <div className="flex flex-wrap items-end gap-3">
        <div className="flex rounded-lg border border-stone-300 bg-white p-1">
          {(["active", "completed", "all"] as Tab[]).map((t) => (
            <button key={t} onClick={() => changeTab(t)}
              className={`rounded-md px-4 py-1.5 text-sm font-medium capitalize ${tab === t ? "bg-orange-600 text-white" : "text-stone-700 hover:bg-stone-100"}`}>
              {t}
            </button>
          ))}
        </div>

        <label className="flex flex-col gap-1 text-xs font-medium text-stone-600">
          Status
          <select value={status} onChange={(e) => { setStatus(e.target.value as OrderStatus | ""); setPage(1); }}
            className="rounded-md border border-stone-300 bg-white px-2 py-1.5 text-sm">
            <option value="">All in tab</option>
            {TAB_STATUSES[tab].map((s) => <option key={s} value={s}>{STATUS_LABEL[s]}</option>)}
          </select>
        </label>

        <label className="flex flex-col gap-1 text-xs font-medium text-stone-600">
          Date
          <input type="date" value={date} onChange={(e) => { setDate(e.target.value); setPage(1); }}
            className="rounded-md border border-stone-300 bg-white px-2 py-1.5 text-sm" />
        </label>
        {date && <Button variant="secondary" onClick={() => setDate("")}>Clear date</Button>}
      </div>

      {error && <ErrorBox message={error} />}

      {!data ? (
        <Spinner />
      ) : data.items.length === 0 ? (
        <p className="py-10 text-center text-sm text-stone-500">No orders here.</p>
      ) : (
        <>
          <div className="overflow-x-auto rounded-xl border border-stone-200 bg-white">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead className="border-b border-stone-200 bg-stone-50 text-xs uppercase text-stone-500">
                <tr>
                  <th className="px-4 py-3">Order no.</th>
                  <th className="px-4 py-3">Customer</th>
                  <th className="px-4 py-3">Phone</th>
                  <th className="px-4 py-3">Total</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Time</th>
                </tr>
              </thead>
              <tbody>
                {data.items.map((o) => (
                  <tr key={o.id} onClick={() => router.push(`/admin/orders/${o.id}`)}
                    className="cursor-pointer border-b border-stone-100 last:border-0 hover:bg-orange-50">
                    <td className="px-4 py-3 font-mono font-medium">{o.order_number}</td>
                    <td className="px-4 py-3">{o.users.name}</td>
                    <td className="px-4 py-3">{o.users.phone}</td>
                    <td className="px-4 py-3 font-medium">{formatPrice(o.total)}</td>
                    <td className="px-4 py-3"><StatusBadge status={o.status} /></td>
                    <td className="px-4 py-3 text-stone-500">{formatDateTime(o.created_at)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {data.pagination.totalPages > 1 && (
            <div className="flex items-center justify-center gap-3">
              <Button variant="secondary" disabled={page <= 1} onClick={() => setPage(page - 1)}>Previous</Button>
              <span className="text-sm text-stone-600">Page {page} of {data.pagination.totalPages}</span>
              <Button variant="secondary" disabled={page >= data.pagination.totalPages} onClick={() => setPage(page + 1)}>Next</Button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
