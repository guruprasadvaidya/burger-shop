"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import type { Role } from "@/lib/types";

export type GuardStatus = "loading" | "redirecting" | "forbidden" | "ok";

/**
 * Page guard (PRD §7.13). UX ONLY: the backend still enforces 401/403 on every API call.
 * - guest      -> redirect to /login?next=<this page>
 * - wrong role -> "forbidden" (page shows a 403 message)
 */
export function useRequireRole(role: Role): GuardStatus {
  const { user, loading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (!loading && !user) {
      router.replace(`/login?next=${encodeURIComponent(pathname)}`);
    }
  }, [loading, user, router, pathname]);

  if (loading) return "loading";
  if (!user) return "redirecting";
  if (user.role !== role) return "forbidden";
  return "ok";
}
