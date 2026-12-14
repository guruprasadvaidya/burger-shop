"use client";

import Link from "next/link";
import { useRequireRole } from "@/hooks/useRequireRole";
import type { Role } from "@/lib/types";
import { Spinner } from "./ui";

// Wrap a page's content: <Guard role="CUSTOMER">...</Guard>
// Children only render (and only start fetching) once the user is confirmed to have the right role.
export default function Guard({ role, children }: { role: Role; children: React.ReactNode }) {
  const status = useRequireRole(role);

  if (status === "loading" || status === "redirecting") return <Spinner />;

  if (status === "forbidden") {
    return (
      <div className="mx-auto max-w-md py-16 text-center">
        <p className="text-5xl font-extrabold text-stone-300">403</p>
        <h1 className="mt-2 text-xl font-bold">You don&apos;t have access to this page</h1>
        <p className="mt-1 text-sm text-stone-600">
          {role === "ADMIN" ? "This area is for shop admins only." : "This page is for customers only."}
        </p>
        <Link href="/" className="mt-4 inline-block text-sm font-medium text-orange-600">Go home</Link>
      </div>
    );
  }

  return <>{children}</>;
}
