import { describe, expect, it } from "@jest/globals";
import { calculateTotals } from "./cart.utils.js";

// All amounts are in paise (₹1 = 100 paise). Expected values come from the PRD rules, not from running the code.
describe("calculateTotals", () => {
  describe("delivery fee", () => {
    it("gives free delivery when the subtotal is exactly ₹500", () => {
      const subtotalPaise = 50000; // Arrange

      const result = calculateTotals(subtotalPaise); // Act

      expect(result.deliveryFeePaise).toBe(0); // Assert
    });

    it("charges ₹30 delivery when the subtotal is ₹499.99", () => {
      const subtotalPaise = 49999;

      const result = calculateTotals(subtotalPaise);

      expect(result.deliveryFeePaise).toBe(3000);
    });

    it("gives free delivery when the subtotal is ₹500.01", () => {
      expect(calculateTotals(50001).deliveryFeePaise).toBe(0);
    });
  });

  describe("tax (5%, half a paisa rounds up)", () => {
    it.each([
      { subtotal: 10000, exact: "500", tax: 500 },
      { subtotal: 3329, exact: "166.45", tax: 166 },
      { subtotal: 3330, exact: "166.50", tax: 167 },
      { subtotal: 3333, exact: "166.65", tax: 167 },
    ])("subtotal $subtotal: $exact becomes $tax", ({ subtotal, tax }) => {
      expect(calculateTotals(subtotal).taxPaise).toBe(tax);
    });
  });

  describe("total", () => {
    it("adds subtotal, delivery fee and tax", () => {
      expect(calculateTotals(12900)).toEqual({
        subtotalPaise: 12900,
        deliveryFeePaise: 3000,
        taxPaise: 645,
        totalPaise: 16545,
      });
    });

    it("charges nothing for an empty cart", () => {
      expect(calculateTotals(0)).toEqual({
        subtotalPaise: 0,
        deliveryFeePaise: 0,
        taxPaise: 0,
        totalPaise: 0,
      });
    });
  });

  it.each([-1, 99.5, NaN, Infinity])("rejects an invalid subtotal: %p", (subtotal) => {
    expect(() => calculateTotals(subtotal)).toThrow("Subtotal must be a non-negative safe integer");
  });
});
