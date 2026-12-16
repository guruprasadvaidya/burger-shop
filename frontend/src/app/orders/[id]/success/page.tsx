"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { api, ApiError } from "@/lib/api";
import type { OrderDetail } from "@/lib/types";
import { formatPrice } from "@/lib/format";
import Guard from "@/components/Guard";
import { ErrorBox, Spinner } from "@/components/ui";

const DELIVERY_MINUTES = 45; // PRD §7.8 (no backend field; derived from created_at)

export default function OrderSuccessPage() {
  return (
    <Guard role="CUSTOMER">
      <SuccessContent />
    </Guard>
  );
}

function SuccessContent() {
  const { id } = useParams<{ id: string }>();
  const [order, setOrder] = useState<OrderDetail | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    // Someone else's order id -> 404 from the server (ownership is enforced there, not here).
    api<OrderDetail>(`/orders/${id}`)
      .then(setOrder)
      .catch((err) => setError(err instanceof ApiError ? err.message : "Couldn't load this order. Refresh and try again."));
  }, [id]);

  if (error) return <ErrorBox message={error} />;
  if (!order) return <Spinner />;

  const eta = new Date(new Date(order.created_at).getTime() + DELIVERY_MINUTES * 60_000);

  return (
    <div className="mx-auto flex max-w-md flex-col items-center gap-3 rounded-3xl bg-white shadow-soft p-6 sm:p-8 text-center">
      <p className="text-5xl">🎉</p>
      <h1 className="font-display text-4xl">We&apos;re so back</h1>
      <p className="font-medium">Your order is locked in. Thank you, fr.</p>
      <p className="text-stone-600">
        Order number <span className="font-mono font-semibold text-stone-900">{order.order_number}</span>
      </p>
      <p className="text-lg font-bold">Total {formatPrice(order.total)} · Cash on Delivery</p>
      <p className="text-sm text-stone-600">
        Estimated delivery by{" "}
        <span className="font-medium">
          {eta.toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit", timeZone: "Asia/Kolkata" })}
        </span>{" "}
        (about {DELIVERY_MINUTES} minutes)
      </p>
      <div className="mt-3 flex flex-wrap justify-center gap-3">
        <Link href={`/orders/${order.id}`} className="pressable rounded-full bg-brand px-5 py-2 text-sm font-semibold text-white pointer-coarse:py-3 hover:bg-brand-dark">
          Track Order
        </Link>
        <Link href="/menu" className="pressable rounded-full border border-stone-200 bg-white px-5 py-2 text-sm font-semibold pointer-coarse:py-3 hover:bg-stone-100">
          Back to Menu
        </Link>
      </div>
    </div>
  );
}
