
// this files purpose: handles all cart price calulations independently of the DB, ensuiring accurate subtotal, delivery fee, 5% tax and final total using integer paise to avoid floating point errors.
export const calculateTotals = (subtotalPaise: number) => {

    if (!Number.isSafeInteger(subtotalPaise) || subtotalPaise < 0) {
    throw new Error("Subtotal must be a non-negative safe integer");
}

    // Delivery is free for orders of ₹500 or more; otherwise charge ₹30.
    const deliveryFeePaise = subtotalPaise === 0 || subtotalPaise >= 50000 ? 0 : 3000;

      // Calculate 5% tax and round half-up to the nearest paise.
      //Because tax can result in fractional paise, but we can only charge whole paise
    const taxPaise = Math.floor((subtotalPaise * 5 + 50) / 100);
     
    // Add subtotal, delivery fee and tax to get the final amount.
    const totalPaise = subtotalPaise + deliveryFeePaise + taxPaise;

    return {
        subtotalPaise,
        deliveryFeePaise,
        taxPaise,
        totalPaise
    };
};