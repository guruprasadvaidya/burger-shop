import assert from "node:assert/strict";
import { calculateTotals } from "./cart.utils.js";

const testCases = [
    { subtotal: 0, delivery: 0, tax: 0, total: 0 },
    { subtotal: 10000, delivery: 3000, tax: 500, total: 13500 },
    { subtotal: 49900, delivery: 3000, tax: 2495, total: 55395 },
    { subtotal: 50000, delivery: 0, tax: 2500, total: 52500 },
    { subtotal: 3333, delivery: 3000, tax: 167, total: 6500 },
];

// Runs through each test case.
for (const test of testCases) {
    const result = calculateTotals(test.subtotal);

    // Compares actual results against expected results.
    assert.deepEqual(result, {
        subtotalPaise: test.subtotal,
        deliveryFeePaise: test.delivery,
        taxPaise: test.tax,
        totalPaise: test.total,
    });
}

console.log("All cart total tests passed!");