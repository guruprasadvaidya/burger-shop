// Picks ONE emoji for a menu item that has no photo. The database has no "type of food" field,
// so we match words in the name, then fall back to the category, then to a plate.

type Visual = { emoji: string; tile: string };
type Rule = [pattern: RegExp, emoji: string, tile: string];

// First match wins, so order matters: "Cheese Burger Combo" must hit combo before burger,
// and "Cold Coffee" must hit the iced rule before the hot one.
const RULES: Rule[] = [
  [/\b(combo|meal)\b/i, "🍔", "bg-amber-200"],
  [/\b(burger|slider)s?\b/i, "🍔", "bg-amber-100"],
  [/\bfries\b/i, "🍟", "bg-red-100"],
  [/\b(nuggets?|wings?|chicken)\b/i, "🍗", "bg-orange-100"],
  [/\bpizzas?\b/i, "🍕", "bg-red-100"],
  [/\b(wraps?|rolls?)\b/i, "🌯", "bg-orange-100"],
  [/\bsandwich(es)?\b/i, "🥪", "bg-orange-100"],
  [/\bbread\b/i, "🥖", "bg-orange-100"],
  [/\bsalads?\b/i, "🥗", "bg-lime-100"],
  [/\b(ice cream|sundae)s?\b/i, "🍨", "bg-pink-100"],
  [/\b(brownie|cake)s?\b/i, "🍰", "bg-pink-100"],
  [/\b(cold|iced)\b.*\b(coffee|latte|mocha)\b/i, "🧋", "bg-stone-200"],
  [/\b(coffee|latte|mocha|cappuccino)\b/i, "☕", "bg-stone-200"],
  [/\b(tea|chai)\b/i, "🍵", "bg-lime-100"],
  [/\b(milk)?shakes?\b/i, "🥤", "bg-pink-100"],
  [/\b(lime|lemon|lemonade|mojito|juice)s?\b/i, "🍹", "bg-lime-100"],
  [/\b(soda|cola|coke|drink|water)s?\b/i, "🥤", "bg-lime-100"],
];

const BY_CATEGORY: Record<string, Visual> = {
  burgers: { emoji: "🍔", tile: "bg-amber-100" },
  sides: { emoji: "🍟", tile: "bg-red-100" },
  drinks: { emoji: "🥤", tile: "bg-lime-100" },
  combos: { emoji: "🍔", tile: "bg-amber-200" },
};

export function foodEmoji(name: string, category = ""): Visual {
  const rule = RULES.find(([pattern]) => pattern.test(name));
  if (rule) return { emoji: rule[1], tile: rule[2] };
  return BY_CATEGORY[category.toLowerCase()] ?? { emoji: "🍽️", tile: "bg-cream" };
}
