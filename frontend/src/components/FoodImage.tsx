/* eslint-disable @next/next/no-img-element */
// Plain <img> on purpose: image URLs are typed in by the admin and can be on any host.
// next/image would require allow-listing every host (or allowing all, which is unsafe).
import { foodEmoji } from "@/lib/foodEmoji";

type Props = {
  src: string | null;
  alt: string; // the item name; also used to pick the emoji when there is no photo
  category?: string;
  className?: string;
  dimmed?: boolean; // greyed out when sold out
};

export default function FoodImage({ src, alt, category, className = "", dimmed = false }: Props) {
  const base = `w-full object-cover ${dimmed ? "opacity-50 grayscale" : ""} ${className}`;

  if (!src) {
    const { emoji, tile } = foodEmoji(alt, category);
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex items-center justify-center bg-[radial-gradient(circle,rgb(255_255_255/0.75),transparent_65%)] leading-none ${tile} ${base}`}
      >
        <span className="transition duration-300 group-hover:-rotate-6 group-hover:scale-110">{emoji}</span>
      </div>
    );
  }
  return <img src={src} alt={alt} className={base} />;
}
