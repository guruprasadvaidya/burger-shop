"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { ApiError } from "@/lib/api";
import { Button, ErrorBox, Field } from "@/components/ui";
import {
  isValid,
  validateEmail,
  validateName,
  validatePassword,
  validatePhone,
} from "@/lib/validation";

const EMPTY = { name: "", email: "", phone: "", password: "", confirmPassword: "" };

export default function SignupPage() {
  const { signup } = useAuth();
  const router = useRouter();

  // One state object for the whole form; `update` changes a single field by name.
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [serverError, setServerError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  function update(e: React.ChangeEvent<HTMLInputElement>) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setServerError("");

    const fieldErrors = {
      name: validateName(form.name),
      email: validateEmail(form.email),
      phone: validatePhone(form.phone),
      password: validatePassword(form.password),
      confirmPassword: form.password === form.confirmPassword ? "" : "Passwords do not match",
    };
    setErrors(fieldErrors);
    if (!isValid(fieldErrors)) return;

    setSubmitting(true);
    try {
      // confirmPassword is a UI-only check; the API never receives it.
      await signup({
        name: form.name.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        password: form.password,
      });
      router.replace("/menu"); // PRD §7.2: auto login, redirect to /menu
    } catch (err) {
      // 409 -> "email already registered"
      setServerError(err instanceof ApiError ? err.message : "Something went wrong");
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto max-w-sm rounded-xl border border-stone-200 bg-white p-6 shadow-sm">
      <h1 className="font-display text-3xl">Join the bun side</h1>
      <p className="mb-5 mt-1 text-sm text-stone-600">One quick form, then we feed you. Deal?</p>
      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
        <ErrorBox message={serverError} />
        <Field label="Full name" name="name" autoComplete="name"
          value={form.name} onChange={update} error={errors.name} />
        <Field label="Email" name="email" type="email" autoComplete="email"
          value={form.email} onChange={update} error={errors.email} />
        <Field label="Phone (10 digits)" name="phone" inputMode="numeric" autoComplete="tel"
          value={form.phone} onChange={update} error={errors.phone} />
        <Field label="Password (min 8 characters)" name="password" type="password" autoComplete="new-password"
          value={form.password} onChange={update} error={errors.password} />
        <Field label="Confirm password" name="confirmPassword" type="password" autoComplete="new-password"
          value={form.confirmPassword} onChange={update} error={errors.confirmPassword} />
        <Button type="submit" disabled={submitting}>{submitting ? "Creating account..." : "Sign up"}</Button>
      </form>
      <p className="mt-4 text-center text-sm text-stone-600">
        Already one of us? <Link href="/login" className="font-medium text-brand">Login</Link>
      </p>
    </div>
  );
}
