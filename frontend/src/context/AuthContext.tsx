"use client";

import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { api, ApiError } from "@/lib/api";
import type { User } from "@/lib/types";

export type SignupInput = {
  name: string;
  email: string;
  phone: string;
  password: string;
};

type AuthContextValue = {
  user: User | null; // null = guest
  loading: boolean; // true until the first /auth/me check finishes
  login: (email: string, password: string) => Promise<User>;
  signup: (input: SignupInput) => Promise<User>;
  logout: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  // The cookie is httpOnly, so JS can't read it. The only way to know "who am I?" is to ask the server.
  useEffect(() => {
    api<{ user: User }>("/auth/me")
      .then((data) => setUser(data.user))
      .catch(() => setUser(null)) // 401 = not logged in (normal for guests)
      .finally(() => setLoading(false));
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    const data = await api<{ user: User }>("/auth/login", {
      method: "POST",
      body: { email, password },
    });
    setUser(data.user); // the server already set the cookie; we just update the UI
    return data.user;
  }, []);

  const signup = useCallback(async (input: SignupInput) => {
    const data = await api<{ user: User }>("/auth/signup", { method: "POST", body: input });
    setUser(data.user); // signup also logs in (PRD §7.2)
    return data.user;
  }, []);

  const logout = useCallback(async () => {
    try {
      await api<void>("/auth/logout", { method: "POST" });
    } catch (err) {
      // 401 means the session had already expired, so the user is logged out either way.
      // Anything else (offline, server down) means the cookie is still there: don't pretend it worked.
      if (!(err instanceof ApiError && err.status === 401)) throw err;
    }
    setUser(null);
  }, []);

  return (
    <AuthContext.Provider value={{ user, loading, login, signup, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside <AuthProvider>");
  return ctx;
}
