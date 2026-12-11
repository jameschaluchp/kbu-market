import type { Metadata, Viewport } from "next";
import { Suspense } from "react";
import "./globals.css";
import { LanguageProvider } from "@/components/language-provider";
import { MarketHeader } from "@/components/market-header";
import { Navigation } from "@/components/navigation";
import { isAdminUser } from "@/lib/auth";
import { getLocale } from "@/lib/locale-server";
import { getViewer } from "@/lib/session";

export const metadata: Metadata = {
  title: { default: "KBU Market", template: "%s | KBU Market" },
  description: "A second-hand marketplace for students at Kasem Bundit University.",
  openGraph: {
    title: "KBU Market",
    description: "Buy, bid, and pass it on across Romklao and Pattanakarn campuses.",
    siteName: "KBU Market",
    type: "website",
  },
};
export const viewport: Viewport = { themeColor: "#ffffff", viewportFit: "cover" };

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const [viewer, locale] = await Promise.all([getViewer(), getLocale()]);
  return <html lang={locale}><body>
    <LanguageProvider initialLocale={locale}>
      <Suspense fallback={null}><MarketHeader balance={viewer?.walletBalance ?? null} viewerId={viewer?.id ?? null} isAdmin={isAdminUser(viewer)} /></Suspense>
      <main className="page-shell min-w-0 pt-4 pb-20 sm:pt-6 md:pb-10">{children}</main>
      <Navigation />
    </LanguageProvider>
  </body></html>;
}
