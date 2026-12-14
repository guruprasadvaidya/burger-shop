import type { OrderStatus } from "./types";

// Mirrors backend/src/utils/order-status.utils.ts (PRD §10).
// UX only: the backend re-checks every transition (assertTransition) and returns 400 if invalid.
export const NEXT_STATUSES: Record<OrderStatus, OrderStatus[]> = {
  PLACED: ["PREPARING", "CANCELLED"],
  PREPARING: ["OUT_FOR_DELIVERY"],
  OUT_FOR_DELIVERY: ["DELIVERED"],
  DELIVERED: [],
  CANCELLED: [],
};

// Button text for each target status.
export const ACTION_LABEL: Record<OrderStatus, string> = {
  PLACED: "Placed",
  PREPARING: "Start Preparing",
  OUT_FOR_DELIVERY: "Send Out for Delivery",
  DELIVERED: "Mark Delivered",
  CANCELLED: "Cancel Order",
};

// PRD §7.11 tabs. Backend accepts a comma-separated status list (?status=A,B,C).
export const ACTIVE_STATUSES: OrderStatus[] = ["PLACED", "PREPARING", "OUT_FOR_DELIVERY"];
export const COMPLETED_STATUSES: OrderStatus[] = ["DELIVERED", "CANCELLED"];
