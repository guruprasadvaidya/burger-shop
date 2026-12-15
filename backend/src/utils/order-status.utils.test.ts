import { describe, expect, it } from "@jest/globals";
import { assertTransition } from "./order-status.utils.js";

const STATUSES = ["PLACED", "PREPARING", "OUT_FOR_DELIVERY", "DELIVERED", "CANCELLED"];

// Written out from the PRD on purpose. Importing the map from the code would only compare the code with itself.
const ALLOWED = [
  "PLACED -> PREPARING",
  "PLACED -> CANCELLED",
  "PREPARING -> OUT_FOR_DELIVERY",
  "OUT_FOR_DELIVERY -> DELIVERED",
];

const allMoves = STATUSES.flatMap((from) => STATUSES.map((to) => ({ from, to, move: `${from} -> ${to}` })));

describe("assertTransition", () => {
  it.each(allMoves.filter(({ move }) => ALLOWED.includes(move)))("allows $move", ({ from, to }) => {
    expect(() => assertTransition(from, to)).not.toThrow();
  });

  it.each(allMoves.filter(({ move }) => !ALLOWED.includes(move)))("rejects $move", ({ from, to }) => {
    expect(() => assertTransition(from, to)).toThrow("Invalid order status transition");
  });

  it("rejects an unknown current status", () => {
    expect(() => assertTransition("UNKNOWN", "PREPARING")).toThrow("Invalid order status transition");
  });

  it("uses HTTP status 400, so the client sees a bad request and not a server error", () => {
    expect(() => assertTransition("PLACED", "DELIVERED")).toThrow(expect.objectContaining({ statusCode: 400 }));
  });
});
