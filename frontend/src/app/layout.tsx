import type { Metadata, Viewport } from "next";
import { Chango, Outfit } from "next/font/google";
import "./globals.css";
import Providers from "./providers";
import Navbar from "@/components/Navbar";

const outfit = Outfit({
  variable: "--font-outfit",
  subsets: ["latin"],
});

// Chunky display font for the wordmark and big headings only; body text stays in Outfit for readability.
const chango = Chango({
  variable: "--font-chango",
  weight: "400",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "BUNZO | Burgers that ate",
  description: "Burgers, fries and shakes that understood the assignment. Order online, pay cash on delivery.",
  icons: { icon: "/logo.svg", apple: "/apple-icon.png" },
};

// "cover" lets the page reach the screen edges on notched phones. It also switches on the
// env(safe-area-inset-*) values that the navbar and <main> use to stay clear of the notch and home bar.
export const viewport: Viewport = {
  viewportFit: "cover",
  themeColor: "#ffffff",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${outfit.variable} ${chango.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col bg-canvas text-stone-900">
        <Providers>
          <Navbar />
          {/* Extra bottom padding on phones so the fixed tab bar never covers content. */}
          <main className="mx-auto w-full max-w-6xl flex-1 px-safe pt-4 pb-[calc(6rem+env(safe-area-inset-bottom))] sm:pt-6 sm:pb-10">{children}</main>
        </Providers>
      </body>
    </html>
  );
}
