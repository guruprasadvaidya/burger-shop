// A looping text strip in pure CSS. The moving copy is hidden from screen readers, which get one plain list.
// People who turn off animations on their device see that list instead of the moving strip.
export default function Ticker({ phrases }: { phrases: string[] }) {
  // Two identical halves, each holding the phrases twice so a half is wider than the strip.
  const items = [...phrases, ...phrases, ...phrases, ...phrases];

  return (
    <div className="overflow-hidden bg-white/30 py-3 text-ink">
      <ul className="sr-only motion-reduce:not-sr-only motion-reduce:flex motion-reduce:flex-wrap motion-reduce:justify-center motion-reduce:gap-x-8 motion-reduce:px-6">
        {phrases.map((phrase) => (
          <li key={phrase}>{phrase}</li>
        ))}
      </ul>
      <div
        aria-hidden="true"
        className="flex w-max animate-ticker whitespace-nowrap text-lg font-extrabold uppercase tracking-wide hover:[animation-play-state:paused] motion-reduce:hidden"
      >
        {items.map((phrase, i) => (
          <span key={i} className="flex items-center">
            {phrase}
            <span className="mx-5 text-brand">✦</span>
          </span>
        ))}
      </div>
    </div>
  );
}
