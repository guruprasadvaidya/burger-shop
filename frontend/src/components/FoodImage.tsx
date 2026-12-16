/* eslint-disable @next/next/no-img-element */
// Plain <img> on purpose: image URLs are typed in by the admin and can be on any host.
// next/image would require allow-listing every host (or allowing all, which is unsafe).
import { foodArt } from "@/lib/foodArt";

type Props = {
  src: string | null;
  alt: string; // the item name; also used to pick the 3D render when there is no photo
  category?: string;
  className?: string;
  dimmed?: boolean; // greyed out when sold out
};

export default function FoodImage({ src, alt, category, className = "", dimmed = false }: Props) {
  const base = `w-full ${dimmed ? "opacity-50 grayscale" : ""} ${className}`;

  // A real photo fills the box. A render is shown whole, on a coloured tile.
  if (src) return <img src={src} alt={alt} className={`object-cover ${base}`} />;

  const art = foodArt(alt, category);
  return (
    <div className={`overflow-hidden ${art.tile} ${base}`}>
      <img
        src={art.src}
        alt={alt}
        loading="lazy"
        className="h-full w-full object-contain transition duration-300 group-hover:scale-105"
      />
    </div>
  );
}
