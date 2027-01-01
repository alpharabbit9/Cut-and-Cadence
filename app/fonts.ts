import localFont from "next/font/local";

export const barlow = localFont({
  src: "./fonts/barlow-condensed-latin-700-normal.woff2",
  weight: "700",
  variable: "--font-barlow",
  display: "swap",
  adjustFontFallback: "Arial",
});

export const manrope = localFont({
  src: "./fonts/manrope-latin-wght-normal.woff2",
  weight: "400 700",
  variable: "--font-manrope",
  display: "swap",
  adjustFontFallback: "Arial",
});
