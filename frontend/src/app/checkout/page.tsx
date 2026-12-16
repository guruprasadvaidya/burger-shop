"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCart } from "@/context/CartContext";
import { api, ApiError } from "@/lib/api";
import type { Address, AddressInput, OrderDetail } from "@/lib/types";
import { formatPrice } from "@/lib/format";
import { isValid, validatePhone, validatePincode, validateRequired } from "@/lib/validation";
import Guard from "@/components/Guard";
import PriceSummary from "@/components/PriceSummary";
import { Button, ErrorBox, Field, Spinner } from "@/components/ui";

export default function CheckoutPage() {
  return (
    <Guard role="CUSTOMER">
      <CheckoutContent />
    </Guard>
  );
}

const EMPTY_ADDRESS = { fullName: "", phone: "", line1: "", landmark: "", city: "", pincode: "" };

function CheckoutContent() {
  const router = useRouter();
  const { cart, refreshCart } = useCart();

  const [addresses, setAddresses] = useState<Address[] | null>(null);
  const [selected, setSelected] = useState<number | "new">("new"); // saved address id, or "new"
  const [form, setForm] = useState(EMPTY_ADDRESS);
  const [saveAddress, setSaveAddress] = useState(true);
  const [note, setNote] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [serverError, setServerError] = useState("");
  const [loadError, setLoadError] = useState("");
  const [placing, setPlacing] = useState(false);
  // If "save address" succeeded but the order then failed, reuse this id on retry (no duplicate address).
  const [savedNewAddressId, setSavedNewAddressId] = useState<number | null>(null);

  useEffect(() => {
    refreshCart().catch(() => setLoadError("Could not load your cart"));
    api<Address[]>("/addresses")
      .then((list) => {
        setAddresses(list);
        if (list.length > 0) setSelected(list[0].id); // backend sorts the default address first
      })
      .catch(() => setLoadError("Could not load your addresses"));
  }, [refreshCart]);

  function update(e: React.ChangeEvent<HTMLInputElement>) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  function validateForm() {
    const fieldErrors = {
      fullName: form.fullName.trim().length >= 2 ? "" : "Full name must be at least 2 characters",
      phone: validatePhone(form.phone),
      line1: validateRequired(form.line1, "Address line"),
      city: validateRequired(form.city, "City"),
      pincode: validatePincode(form.pincode),
    };
    setErrors(fieldErrors);
    return isValid(fieldErrors);
  }

  async function placeOrder() {
    setServerError("");
    if (selected === "new" && !validateForm()) return;

    setPlacing(true);
    try {
      const addressInput: AddressInput = {
        fullName: form.fullName.trim(),
        phone: form.phone.trim(),
        line1: form.line1.trim(),
        city: form.city.trim(),
        pincode: form.pincode.trim(),
        ...(form.landmark.trim() && { landmark: form.landmark.trim() }),
      };

      // Decide how the address is sent: saved id, newly-saved id, or inline (one-off) address.
      let addressPart: { addressId: number } | AddressInput;
      if (selected !== "new") {
        addressPart = { addressId: selected };
      } else if (saveAddress) {
        let id = savedNewAddressId;
        if (id === null) {
          const created = await api<Address>("/addresses", { method: "POST", body: addressInput });
          id = created.id;
          setSavedNewAddressId(id);
        }
        addressPart = { addressId: id };
      } else {
        addressPart = addressInput;
      }

      // The server re-reads the cart, re-checks availability, recalculates prices,
      // and creates everything in ONE transaction. We never send prices.
      const order = await api<OrderDetail>("/orders", {
        method: "POST",
        body: { ...addressPart, paymentMethod: "COD", ...(note.trim() && { note: note.trim() }) },
      });

      await refreshCart().catch(() => {}); // server already emptied it; update the navbar count
      router.replace(`/orders/${order.id}/success`);
    } catch (err) {
      // e.g. "Minimum order value is ₹100", "Cheese Burger is currently unavailable"
      setServerError(err instanceof ApiError ? err.message : "Your order didn't go through. Try again.");
      setPlacing(false);
    }
  }

  if (loadError) return <ErrorBox message={loadError} />;
  if (!cart || addresses === null) return <Spinner />;

  // PRD §7.7: checkout requires a non-empty cart.
  if (cart.items.length === 0) {
    return (
      <div className="py-16 text-center">
        <h1 className="font-display text-3xl">Nothing to check out yet</h1>
        <p className="mt-1 text-stone-600">Your cart is empty.</p>
        <Link href="/menu" className="mt-4 inline-block text-sm font-medium text-brand">Browse the menu →</Link>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <h1 className="font-display text-3xl">Checkout</h1>
      <ErrorBox message={serverError} />

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Left: delivery address */}
        <section className="flex flex-col gap-4 rounded-3xl bg-white shadow-soft p-5 lg:col-span-2">
          <h2 className="font-bold">Delivery address</h2>

          {addresses.map((a) => (
            <label key={a.id} className={`flex cursor-pointer gap-3 rounded-2xl border p-3 text-sm ${
              selected === a.id ? "border-brand bg-cream" : "border-stone-200"}`}>
              <input type="radio" name="address" checked={selected === a.id} onChange={() => setSelected(a.id)} />
              <span>
                <span className="font-medium">{a.full_name}</span> · {a.phone}
                {a.is_default && <span className="ml-2 rounded bg-stone-200 px-1.5 text-xs">Default</span>}
                <br />
                {a.line1}{a.landmark ? `, ${a.landmark}` : ""}, {a.city} - {a.pincode}
              </span>
            </label>
          ))}

          {addresses.length > 0 && (
            <label className={`flex cursor-pointer gap-3 rounded-2xl border p-3 text-sm ${
              selected === "new" ? "border-brand bg-cream" : "border-stone-200"}`}>
              <input type="radio" name="address" checked={selected === "new"} onChange={() => setSelected("new")} />
              <span className="font-medium">Use a new address</span>
            </label>
          )}

          {selected === "new" && (
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="Full name" name="fullName" autoComplete="name" value={form.fullName} onChange={update} error={errors.fullName} />
              <Field label="Phone (10 digits)" name="phone" inputMode="numeric" autoComplete="tel-national" value={form.phone} onChange={update} error={errors.phone} />
              <div className="sm:col-span-2">
                <Field label="Address line" name="line1" autoComplete="address-line1" value={form.line1} onChange={update} error={errors.line1} />
              </div>
              <Field label="Landmark (optional)" name="landmark" value={form.landmark} onChange={update} />
              <Field label="City" name="city" autoComplete="address-level2" value={form.city} onChange={update} error={errors.city} />
              <Field label="Pincode" name="pincode" inputMode="numeric" autoComplete="postal-code" value={form.pincode} onChange={update} error={errors.pincode} />
              <label className="flex items-center gap-2 self-end pb-2 text-sm pointer-coarse:min-h-11">
                <input type="checkbox" checked={saveAddress} onChange={(e) => setSaveAddress(e.target.checked)} />
                Save this address
              </label>
            </div>
          )}

          <div className="flex flex-col gap-1">
            <label htmlFor="note" className="text-sm font-medium text-stone-700">Note to restaurant (optional)</label>
            <textarea id="note" rows={2} value={note} onChange={(e) => setNote(e.target.value)}
              placeholder="e.g. Less spicy. Don't ring the bell, the dog will lose it"
              className="rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-mustard" />
          </div>
        </section>

        {/* Right: read-only summary + payment */}
        <aside className="flex h-fit flex-col gap-4 rounded-3xl bg-white shadow-soft p-5">
          <h2 className="font-bold">Order summary</h2>
          <ul className="flex flex-col gap-1 text-sm">
            {cart.items.map((i) => (
              <li key={i.id} className="flex justify-between gap-2">
                <span>{i.quantity} × {i.name}</span>
                <span>{formatPrice(i.lineTotal)}</span>
              </li>
            ))}
          </ul>
          <PriceSummary subtotal={cart.subtotal} deliveryFee={cart.deliveryFee} tax={cart.tax} total={cart.total} />
          <div className="rounded-md bg-stone-100 px-3 py-2 text-sm">
            Payment: <span className="font-medium">Cash on Delivery</span>
          </div>
          <Button onClick={placeOrder} disabled={placing}>
            {placing ? "Locking it in..." : `Place Order · ${formatPrice(cart.total)}`}
          </Button>
        </aside>
      </div>
    </div>
  );
}
