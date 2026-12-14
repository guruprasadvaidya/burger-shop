// Client-side validation that mirrors (or is stricter than) the backend Zod rules.
// UX only: the backend validates again, because anyone can bypass this form and call the API directly.
// Each validator returns an error message, or "" when the value is valid.

export function validateName(v: string): string {
  const t = v.trim();
  if (t.length < 2) return "Name must be at least 2 characters";
  if (t.length > 100) return "Name must be at most 100 characters";
  return "";
}

export function validateEmail(v: string): string {
  if (!v.trim()) return "Email is required";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim())) return "Enter a valid email";
  return "";
}

// PRD §7.2 says 10 digits; backend allows 10–15 chars. Exactly 10 digits satisfies both.
export function validatePhone(v: string): string {
  if (!/^\d{10}$/.test(v.trim())) return "Phone must be exactly 10 digits";
  return "";
}

// PRD says min 6, but the backend requires 8. We must use 8, or a 6–7 char password
// would pass this form and then fail on the server with a vague error.
export function validatePassword(v: string): string {
  if (v.length < 8) return "Password must be at least 8 characters";
  return "";
}

export function validatePincode(v: string): string {
  if (!/^\d{6}$/.test(v.trim())) return "Pincode must be exactly 6 digits";
  return "";
}

export function validateRequired(v: string, label: string): string {
  return v.trim() ? "" : `${label} is required`;
}

// True when every message is empty.
export function isValid(errors: Record<string, string>): boolean {
  return Object.values(errors).every((e) => !e);
}

// Prevents "open redirect": only allow in-site paths like "/cart", never "https://evil.com" or "//evil.com".
export function safeNextPath(next: string | null, fallback: string): string {
  if (next && next.startsWith("/") && !next.startsWith("//")) return next;
  return fallback;
}
