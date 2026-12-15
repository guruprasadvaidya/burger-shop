"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { ApiError } from "@/lib/api";
import { Button, ErrorBox, Field } from "@/components/ui";
import { isValid, safeNextPath, validateEmail, validatePassword } from "@/lib/validation";

export default function LoginPage() {
  const { login } = useAuth();
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [serverError, setServerError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault(); // stop the browser's default full-page form submit
    setServerError("");

    const fieldErrors = { email: validateEmail(email), password: validatePassword(password) };
    setErrors(fieldErrors);
    if (!isValid(fieldErrors)) return; // don't call the API with input we know is invalid

    setSubmitting(true); // disables the button -> prevents double submits
    try {
      const user = await login(email, password);
      // PRD §7.3: admin -> /admin/orders; customer -> where they came from, or /menu
      const next = new URLSearchParams(window.location.search).get("next");
      router.replace(user.role === "ADMIN" ? "/admin/orders" : safeNextPath(next, "/menu"));
    } catch (err) {
      // 401 -> "Invalid email or password" from the server; 0 -> server unreachable
      setServerError(err instanceof ApiError ? err.message : "Something went wrong");
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto max-w-sm rounded-xl border border-stone-200 bg-white p-6 shadow-sm">
      <h1 className="font-display text-3xl">Oh, you&apos;re back</h1>
      <p className="mb-5 mt-1 text-sm text-stone-600">Log in. The burgers missed you, ngl.</p>
      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
        <ErrorBox message={serverError} />
        <Field label="Email" name="email" type="email" autoComplete="email"
          value={email} onChange={(e) => setEmail(e.target.value)} error={errors.email} />
        <Field label="Password" name="password" type="password" autoComplete="current-password"
          value={password} onChange={(e) => setPassword(e.target.value)} error={errors.password} />
        <Button type="submit" disabled={submitting}>{submitting ? "Logging in..." : "Login"}</Button>
      </form>
      <p className="mt-4 text-center text-sm text-stone-600">
        New here? Iconic. <Link href="/signup" className="font-medium text-brand">Create an account</Link>
      </p>
    </div>
  );
}
