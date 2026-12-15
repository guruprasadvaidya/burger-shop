import type { Metadata } from "next";
import { Bagel_Fat_One, Geist } from "next/font/google";
import "./globals.css";
import Providers from "./providers";
import Navbar from "@/components/Navbar";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

// Chunky display font for the wordmark and big headings only; body text stays in Geist for readability.
const bagel = Bagel_Fat_One({
  variable: "--font-bagel",
  weight: "400",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "BUNZO | Burgers that ate",
  description: "Burgers, fries and shakes that understood the assignment. Order online, pay cash on delivery.",
  icons: { icon: "/logo.svg", apple: "/apple-icon.png" },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${geistSans.variable} ${bagel.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col bg-stone-50 text-stone-900">
        <Providers>
          <Navbar />
          {/* Extra bottom padding on phones so the fixed tab bar never covers content. */}
          <main className="mx-auto w-full max-w-6xl flex-1 px-4 pb-24 pt-6 sm:pb-10">{children}</main>
        </Providers>
      </body>
    </html>
  );
}
