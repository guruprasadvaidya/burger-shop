"use client";

// layout.tsx is a Server Component and can't use React context directly,
// so the client-side providers live in this small client component.
import { AuthProvider } from "@/context/AuthContext";
import { CartProvider } from "@/context/CartContext";

export default function Providers({ children }: { children: React.ReactNode }) {
  return (
    <AuthProvider>
      {/* CartProvider sits inside AuthProvider because it needs to know who is logged in. */}
      <CartProvider>{children}</CartProvider>
    </AuthProvider>
  );
}
