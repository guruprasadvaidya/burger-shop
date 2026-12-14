import { formatPrice } from "@/lib/format";

type Props = {
  subtotal: string;
  deliveryFee: string;
  tax: string;
  total: string;
};

// Shows the SERVER-calculated breakdown. Reused on cart, checkout and order detail.
export default function PriceSummary({ subtotal, deliveryFee, tax, total }: Props) {
  const freeDelivery = Number(deliveryFee) === 0 && Number(subtotal) > 0;
  return (
    <dl className="flex flex-col gap-2 text-sm">
      <div className="flex justify-between">
        <dt className="text-stone-600">Subtotal</dt>
        <dd>{formatPrice(subtotal)}</dd>
      </div>
      <div className="flex justify-between">
        <dt className="text-stone-600">Delivery fee</dt>
        <dd>{freeDelivery ? <span className="font-medium text-green-700">Free</span> : formatPrice(deliveryFee)}</dd>
      </div>
      <div className="flex justify-between">
        <dt className="text-stone-600">Tax (5%)</dt>
        <dd>{formatPrice(tax)}</dd>
      </div>
      <div className="flex justify-between border-t border-stone-200 pt-2 text-base font-bold">
        <dt>Total</dt>
        <dd>{formatPrice(total)}</dd>
      </div>
    </dl>
  );
}
