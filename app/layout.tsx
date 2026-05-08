import type { Metadata, Viewport } from "next";
import { Inter, Playfair_Display } from "next/font/google";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
const playfair = Playfair_Display({ subsets: ["latin"], variable: "--font-playfair", weight: ["700", "800", "900"] });

const TITLE = "LifeScore — How Ready Is Your Life?";
const DESCRIPTION = "See how you compare to others your age across money, career, digital security, legal readiness, health, and more. Free 3-minute assessment.";

export const viewport: Viewport = {
  themeColor: "#faf9f7",
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
};

// Use the deployed URL when available so OG previews and absolute asset paths
// resolve correctly. Vercel injects VERCEL_URL automatically. Override with
// NEXT_PUBLIC_SITE_URL once you have a custom domain.
const siteUrl = process.env.NEXT_PUBLIC_SITE_URL
  ?? (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : "https://lifescore.app");

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: TITLE,
    template: "%s — LifeScore",
  },
  description: DESCRIPTION,
  keywords: ["life assessment", "personal finance", "career readiness", "digital security", "life score", "peer comparison"],
  applicationName: "LifeScore",
  authors: [{ name: "LifeScore" }],
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "/",
    siteName: "LifeScore",
    title: TITLE,
    description: DESCRIPTION,
  },
  twitter: {
    card: "summary_large_image",
    title: TITLE,
    description: DESCRIPTION,
  },
  robots: { index: true, follow: true },
  alternates: { canonical: "/" },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className={`${inter.variable} ${playfair.variable} min-h-full`} style={{ fontFamily: "var(--font-inter), -apple-system, sans-serif" }}>{children}</body>
    </html>
  );
}