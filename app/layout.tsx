import type { Metadata } from "next";
import type { ReactNode } from "react";
import { barlow, manrope } from "./fonts";
import "./globals.css";

export const metadata: Metadata = {
  title: "Cut & Cadence | Barber studio portfolio concept",
  robots: { index: false, follow: false },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en-GB" className={`${barlow.variable} ${manrope.variable}`}>
      <body>{children}</body>
    </html>
  );
}
