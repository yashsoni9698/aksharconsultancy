import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { getSettings } from "@/lib/content";
import { siteUrl } from "@/lib/env";
import "./globals.css";

const manrope = localFont({ src: "../fonts/manrope.woff2", weight: "200 800", variable: "--font-manrope" });
const inter = localFont({ src: "../fonts/inter.woff2", weight: "100 900", variable: "--font-inter" });
// Extra characters such as the rupee sign, downloaded only when a page uses them.
const manropeExt = localFont({ src: "../fonts/manrope-ext.woff2", weight: "200 800", variable: "--font-manrope-ext", preload: false, adjustFontFallback: false, declarations: [{ prop: "unicode-range", value: "U+0100-02BA, U+1E00-1EFF, U+20A0-20C0" }] });
const interExt = localFont({ src: "../fonts/inter-ext.woff2", weight: "100 900", variable: "--font-inter-ext", preload: false, adjustFontFallback: false, declarations: [{ prop: "unicode-range", value: "U+0100-02BA, U+1E00-1EFF, U+20A0-20C0" }] });

// Cursive accent for short headlines. Not preloaded, because only a few sections use it.
const script = localFont({ src: "../fonts/dancing-script.woff2", weight: "400 700", variable: "--font-dancing", preload: false });
export const viewport: Viewport = { themeColor: "#05626b" };

// Content comes from the database, so nothing is baked in at build time.
export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const s = await getSettings();
  return {
    metadataBase: new URL(siteUrl),
    title: { default: s.seoTitle, template: `%s | ${s.siteName}` },
    description: s.seoDescription,
    icons: { icon: s.faviconUrl, apple: s.faviconUrl },
    openGraph: {
      type: "website",
      siteName: s.siteName,
      locale: "en_IN",
      title: s.seoTitle,
      description: s.seoDescription,
      images: s.seoImageUrl ? [s.seoImageUrl] : undefined,
    },
    twitter: { card: "summary_large_image" },
  };
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-IN" className={`${manrope.variable} ${manropeExt.variable} ${inter.variable} ${interExt.variable} ${script.variable}`}>
      <body>{children}</body>
    </html>
  );
}
