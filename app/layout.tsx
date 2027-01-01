import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { themeBootScript } from "@/lib/theme/theme";
import { barlow, manrope } from "./fonts";
import "./globals.css";

const host = process.env.VERCEL_PROJECT_PRODUCTION_URL;

export const metadata: Metadata = {
  metadataBase: new URL(host ? `https://${host}` : "http://localhost:3000"),
  title: {
    default: "Cut & Cadence | Barber studio portfolio concept",
    template: "%s | Cut & Cadence",
  },
  description:
    "A fictional barber studio website with a simulated booking journey. Services, staff, prices and availability are illustrative.",
  robots: { index: false, follow: false },
  icons: {
    icon: [
      { url: "/brand/logo-monogram-light.svg", type: "image/svg+xml", media: "(prefers-color-scheme: light)" },
      { url: "/brand/logo-monogram-dark.svg", type: "image/svg+xml", media: "(prefers-color-scheme: dark)" },
    ],
  },
  openGraph: {
    title: "Cut & Cadence",
    description: "A fictional barber studio portfolio concept.",
    images: [{ url: "/images/hero.webp", width: 1536, height: 1024, alt: "Customer seated in a black barber chair in a forest green studio" }],
    locale: "en_GB",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f4f0e7" },
    { media: "(prefers-color-scheme: dark)", color: "#13201d" },
  ],
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en-GB" data-theme="light" className={`${barlow.variable} ${manrope.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeBootScript }} />
      </head>
      <body>
        <a href="#main" className="skip-link">Skip to main content</a>
        {children}
      </body>
    </html>
  );
}
