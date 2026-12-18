import type { Metadata, Viewport } from "next";
import { Nunito_Sans, Quicksand } from "next/font/google";
import "./globals.css";
import { site } from "@/lib/config";
import { getUpsells, isLive } from "@/lib/shopify";
import { CartProvider } from "@/components/cart/CartProvider";
import { CartDrawer } from "@/components/cart/CartDrawer";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { AnnouncementBar } from "@/components/layout/AnnouncementBar";
import { Analytics } from "@/components/Analytics";

const quicksand = Quicksand({ variable: "--font-quicksand", subsets: ["latin"], display: "swap" });
const nunito = Nunito_Sans({ variable: "--font-nunito", subsets: ["latin"], display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: `${site.name} | ${site.tagline}`, template: `%s | ${site.name}` },
  description: "Thoughtfully designed potty-training essentials for every step toward independence.",
  openGraph: { siteName: site.name, type: "website", locale: "en_US" },
  alternates: { canonical: "/" },
};
export const viewport: Viewport = { themeColor: "#FFF8EE", width: "device-width", initialScale: 1 };

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const upsells = await getUpsells().catch(() => []);
  return (
    <html lang="en" className={`${quicksand.variable} ${nunito.variable}`}>
      <body className="flex min-h-dvh flex-col">
        <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-[70] focus:rounded-full focus:bg-white focus:px-4 focus:py-2">Skip to content</a>
        <CartProvider live={isLive} upsells={upsells}>
          <AnnouncementBar />
          <Header />
          <main id="main" className="flex-1">{children}</main>
          <Footer />
          <CartDrawer />
        </CartProvider>
        <Analytics />
      </body>
    </html>
  );
}
