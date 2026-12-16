// Picks a 3D render for a menu item that has no photo. The database has no "type of food" field,
// so we match words in the name, then fall back to the category, then to a takeaway bag.
// The files live in public/food. Each one is transparent, so the tile colour shows through.

type Art = { src: string; tile: string };
type Rule = [pattern: RegExp, file: string, tile: string];

const BUTTER = "bg-cream";
const BLUSH = "bg-blush/60";
const MINT = "bg-mint";

// First match wins, so order matters: "Paneer Burger Combo" must hit the paneer combo before
// any burger rule, and "Peri Peri Fries" must hit peri before plain fries.
const RULES: Rule[] = [
  [/\bpaneer\b.*\b(combo|meal)\b/i, "combo_paneer", BLUSH],
  [/\bcheese\b.*\b(combo|meal)\b/i, "combo_cheese", BUTTER],
  [/\b(combo|meal)\b/i, "combo_classic", MINT],
  [/\bpaneer\b.*\bburger\b/i, "paneer", MINT],
  [/\bcheese\b.*\bburger\b/i, "cheese", BLUSH],
  [/\bburgers?\b/i, "classic", BUTTER],
  [/\bperi\b.*\bfries\b/i, "peri", BUTTER],
  [/\bfries\b/i, "fries", BLUSH],
  [/\bgarlic bread\b/i, "bread", MINT],
  [/\b(cold|iced)\b.*\b(coffee|latte|mocha)\b/i, "coffee", BUTTER],
  [/\bchocolate\b.*\b(milk)?shake\b/i, "shake", BLUSH],
  [/\b(lime|lemon)\b.*\b(soda|water)\b|\blemonade\b/i, "lime", MINT],
  [/\b(cola|coke|soda|soft drink)\b/i, "cup", BLUSH],
];

// Unknown sides get the plain bag on purpose: a fries picture on "Onion Rings" would be wrong.
const BY_CATEGORY: Record<string, [file: string, tile: string]> = {
  burgers: ["classic", BUTTER],
  drinks: ["cup", BLUSH],
  combos: ["combo_classic", MINT],
};

export function foodArt(name: string, category = ""): Art {
  const rule = RULES.find(([pattern]) => pattern.test(name));
  const [file, tile] = rule ? [rule[1], rule[2]] : (BY_CATEGORY[category.toLowerCase()] ?? ["bag", BUTTER]);
  return { src: `/food/${file}.webp`, tile };
}
