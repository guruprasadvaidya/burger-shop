import type { OrderStatus } from "./types";

const inr = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR" });

// "99" -> "₹99.00". DISPLAY ONLY: the server calculates every charged amount; we never do money math here.
export function formatPrice(value: string | number): string {
  const n = Number(value);
  return Number.isFinite(n) ? inr.format(n) : "—";
}

// ISO timestamp -> "14 Dec 2026, 11:23 am" in Indian time.
export function formatDateTime(iso: string): string {
  return new Date(iso).toLocaleString("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Asia/Kolkata",
  });
}

export const STATUS_LABEL: Record<OrderStatus, string> = {
  PLACED: "Placed",
  PREPARING: "Preparing",
  OUT_FOR_DELIVERY: "Out for Delivery",
  DELIVERED: "Delivered",
  CANCELLED: "Cancelled",
};
