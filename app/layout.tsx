import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

function getSiteUrl() {
  if (process.env.VERCEL_PROJECT_PRODUCTION_URL) {
    return `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`;
  }

  if (process.env.VERCEL_URL) {
    return `https://${process.env.VERCEL_URL}`;
  }

  return process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3001";
}

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const siteUrl = getSiteUrl();

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: "StoreScope AI — Shopify Conversion Scan Workspace",
  description:
    "AI-powered Shopify conversion scanning workspace for auditing revenue leaks, trust gaps, mobile friction, and fix opportunities.",
  openGraph: {
    title: "StoreScope AI — Shopify Conversion Scan Workspace",
    description:
      "Review store scans, AI fixes, competitor intel, and saved reports in one Shopify-focused conversion workspace.",
    url: siteUrl,
    siteName: "StoreScope AI",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full scroll-smooth`}
    >
      <body className="min-h-full bg-[#f6efe6] font-sans text-[#2f241d] antialiased">
        {children}
      </body>
    </html>
  );
}
