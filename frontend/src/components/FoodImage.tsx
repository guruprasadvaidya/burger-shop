/* eslint-disable @next/next/no-img-element */
// Plain <img> on purpose: image URLs are typed in by the admin and can be on any host.
// next/image would require allow-listing every host (or allowing all, which is unsafe).

type Props = {
  src: string | null;
  alt: string;
  className?: string;
  dimmed?: boolean; // greyed out when sold out
};

export default function FoodImage({ src, alt, className = "", dimmed = false }: Props) {
  const base = `w-full object-cover ${dimmed ? "opacity-50 grayscale" : ""} ${className}`;

  // Seed data has no images, so show a friendly placeholder instead of a broken image icon.
  if (!src) {
    return (
      <div className={`flex items-center justify-center bg-orange-50 text-5xl ${base}`} aria-label={alt}>
        🍔
      </div>
    );
  }
  return <img src={src} alt={alt} className={base} />;
}
