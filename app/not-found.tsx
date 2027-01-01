import type { Metadata } from "next";
import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";
import { RevealObserver } from "@/components/motion/RevealObserver";
import { ButtonLink } from "@/components/ui/Button";
import { PageHead } from "@/components/ui/PageHead";

export const metadata: Metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <>
      <Header />
      <main id="main" tabIndex={-1} className="outline-none">
        <PageHead title={"Missed\nthat one."} lead="There is no page at this address. The services page lists everything you can book in the demo.">
          <div className="mt-6 flex flex-wrap gap-5">
            <ButtonLink href="/services" arrow>See services</ButtonLink>
            <ButtonLink href="/" variant="quiet">Go to the homepage</ButtonLink>
          </div>
        </PageHead>
      </main>
      <Footer compact />
      <RevealObserver />
    </>
  );
}
