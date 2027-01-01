import { getImageProps } from "next/image";
import { SplitHeading } from "@/components/motion/SplitHeading";
import { Tilt } from "@/components/motion/Tilt";
import { ButtonLink } from "@/components/ui/Button";
import { Vector } from "@/components/ui/Vector";

const alt = "Customer with a short crop and full beard, seated in a black barber chair in a forest green studio";

export function Hero() {
  const { props: { srcSet: desktop } } = getImageProps({ alt, src: "/images/hero.webp", width: 1536, height: 1024, sizes: "(min-width: 1024px) 78vw, 75vw" });
  const { props: { srcSet: mobile, ...img } } = getImageProps({ alt, src: "/images/hero-mobile.webp", width: 830, height: 1006, sizes: "100vw", loading: "eager", fetchPriority: "high" });

  return (
    <section aria-labelledby="hero-title" className="hero">
      <div className="hero__grid">
        <div className="hero__copy">
          <Vector name="cut-lines" className="-left-24 -top-10 hidden aspect-[400/280] w-[420px] bg-accent opacity-[0.16] md:block" />
          <p className="label relative flex items-center gap-4 text-muted">A modern barber studio <span aria-hidden="true" className="h-px w-12 bg-accent" /></p>
          <SplitHeading id="hero-title" as="h1" trigger="load" text={"The cut.\nThe cadence."} className="display hero__title" />
          <p className="lead rise-load hero__lead" style={{ "--d": "0.24s" } as React.CSSProperties}>
            Precision grooming, considered styles and a studio experience that moves to your rhythm.
          </p>
          <div data-dock-hide className="rise-load mt-7 flex flex-wrap items-center gap-x-7 gap-y-3" style={{ "--d": "0.32s" } as React.CSSProperties}>
            <ButtonLink href="/book" arrow className="max-sm:w-full">Book a chair</ButtonLink>
            <ButtonLink href="/services" variant="quiet" className="max-sm:mx-auto">Explore services</ButtonLink>
          </div>
          <p className="hero__lead mt-7 text-[13px] leading-snug text-muted">London-inspired portfolio concept · Sample services and prices</p>
        </div>
        <Tilt max={1.6} className="hero__frame">
          <picture>
            <source media="(min-width: 768px)" srcSet={desktop} sizes="(min-width: 1024px) 78vw, 75vw" />
            <source srcSet={mobile} sizes="100vw" />
            {/* eslint-disable-next-line jsx-a11y/alt-text -- alt arrives through getImageProps */}
            <img {...img} className="hero__img" />
          </picture>
          <span className="on-forest label hero__tag">01 / The studio</span>
        </Tilt>
      </div>
    </section>
  );
}
