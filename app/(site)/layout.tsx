import type { ReactNode } from "react";
import { BookingDock } from "@/components/layout/BookingDock";
import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";
import { RevealObserver } from "@/components/motion/RevealObserver";
import { SmoothScroll } from "@/components/motion/SmoothScroll";

export default function SiteLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <SmoothScroll />
      <Header />
      <main id="main" tabIndex={-1} className="site-main outline-none">{children}</main>
      <Footer />
      <BookingDock />
      <RevealObserver />
    </>
  );
}
