import type { Metadata } from "next";
import Image from "next/image";
import { Parallax } from "@/components/motion/ScrollLinked";
import { SplitHeading } from "@/components/motion/SplitHeading";
import { Faq } from "@/components/sections/Faq";
import { ButtonLink } from "@/components/ui/Button";
import { Hours } from "@/components/ui/Hours";
import { PageHead } from "@/components/ui/PageHead";
import { Vector } from "@/components/ui/Vector";

export const metadata: Metadata = { title: "The studio" };

const frames = [
  { title: "Craft", text: "Scissors over comb, a little at a time.", image: "/images/craft-trim.webp", alt: "Hands trimming a short haircut with scissors and a comb" },
  { title: "Detail", text: "The same few tools, kept clean and sharp.", image: "/images/clipper-topview.webp", alt: "Copper-trimmed clipper, scissors and comb on a dark green surface" },
  { title: "Space", text: "Room to sit back, and a window to look out of.", image: "/images/hero-studio-wide.webp", alt: "Customer in a barber chair beside a tall studio window" },
];

export default function StudioPage() {
  return (
    <>
      <PageHead title="The studio" lead="A fictional three-chair studio, drawn up to show what a barber's own website could feel like." />
      <section aria-labelledby="room-title" className="wrap section-y grid items-center gap-10 lg:grid-cols-[1.5fr_1fr] lg:gap-20">
        <div data-reveal="wipe">
          <div className="relative aspect-[3/2] overflow-hidden rounded-[10px]">
            <Parallax className="absolute -inset-y-4 inset-x-0">
              <div className="relative h-full">
                <Image src="/images/studio-interior.webp" alt="Three saddle-leather barber chairs facing mirrors on a green wall" fill loading="eager" sizes="(min-width: 1024px) 980px, 130vw" className="object-cover object-[60%_50%]" />
              </div>
            </Parallax>
          </div>
        </div>
        <div>
          <SplitHeading id="room-title" text="Three chairs. No rush." className="h2" />
          <p className="lead mt-5">Book ahead and your chair is held for the full length of your service. Choose the barber you know, or let the calendar find the first one free.</p>
          <ButtonLink href="/book" arrow className="mt-8">Book a chair</ButtonLink>
        </div>
      </section>

      <section aria-label="Craft, detail and space" className="bg-alt">
        <ul className="wrap section-y grid gap-x-6 gap-y-10 md:grid-cols-3">
          {frames.map((frame, index) => (
            <li key={frame.title} data-reveal="wipe" className={["", "md:mt-14", "md:mt-28"][index]}>
              <div className="relative aspect-[4/5] overflow-hidden rounded-[10px] max-md:aspect-[5/4]">
                <Image src={frame.image} alt={frame.alt} fill sizes="(min-width: 768px) 110vw, 180vw" className={`object-cover ${["object-[62%_50%]", "object-[38%_50%]", "object-[64%_50%]"][index]}`} />
              </div>
              <h2 className="h3 mt-5">{frame.title}</h2>
              <p className="mt-1 text-muted">{frame.text}</p>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="hours-title" className="relative overflow-hidden">
        <Vector name="cadence-wave" className="bottom-0 right-0 hidden aspect-[400/160] w-[560px] opacity-[0.14] lg:block" />
        <div className="wrap section-y relative grid gap-10 lg:grid-cols-2 lg:gap-20">
          <div>
            <SplitHeading id="hours-title" text="Opening hours." className="h2" />
            <p className="mt-4 text-muted">Sample schedule, UK time.</p>
            <Hours className="mt-4 text-lg" />
          </div>
          <div className="self-end border-t-2 border-accent pt-6" data-reveal="rise">
            <h3 className="h3">Visiting</h3>
            <p className="mt-3 max-w-[52ch] text-muted">There is no address to visit: this studio is a portfolio concept. A real shop&apos;s site would show its location, directions, parking and walk-in policy here.</p>
            <ButtonLink href="/studio-preview" variant="outline" arrow className="mt-7">See the owner preview</ButtonLink>
          </div>
        </div>
      </section>
      <Faq />
    </>
  );
}
