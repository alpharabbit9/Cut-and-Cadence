import Image from "next/image";
import { ScrollRule, ScrollTurn } from "@/components/motion/ScrollLinked";
import { SplitHeading } from "@/components/motion/SplitHeading";
import { Tilt } from "@/components/motion/Tilt";
import { ButtonLink } from "@/components/ui/Button";
import { Vector } from "@/components/ui/Vector";

const steps = [
  { title: "Choose a service and barber", text: "Every service shows its time and price. Name your barber or take the first one free." },
  { title: "Pick a sample time", text: "The calendar only shows times that fit your service, the barber's shift and their breaks." },
  { title: "Review your appointment", text: "Check the details, then confirm the demo. You can move or cancel it straight after." },
];

export function BookingSteps() {
  return (
    <section aria-labelledby="steps-title" className="on-forest relative overflow-hidden border-y border-line bg-canvas text-ink">
      <div className="wrap section-y grid items-center gap-14 lg:grid-cols-[1fr_1.05fr] lg:gap-20">
        <div>
          <SplitHeading id="steps-title" text="Your chair, your time." className="h2" />
          <ScrollRule className="mt-10">
            <ol className="space-y-9 pl-7 lg:pl-9">
              {steps.map((step, index) => (
                <li key={step.title} data-reveal="rise" className="grid grid-cols-[2.25rem_1fr] gap-x-4">
                  <span aria-hidden="true" className="font-display text-[44px] font-bold leading-[0.8] text-accent">{index + 1}</span>
                  <div>
                    <h3 className="h3">{step.title}</h3>
                    <p className="mt-2 max-w-[46ch] text-muted">{step.text}</p>
                  </div>
                </li>
              ))}
            </ol>
          </ScrollRule>
          <ButtonLink href="/book" arrow className="mt-10">Try the booking demo</ButtonLink>
        </div>
        <Tilt max={6} className="scene">
          <ScrollTurn className="scene__rings">
            <Vector name="precision-rings" className="inset-0 bg-accent opacity-30" />
          </ScrollTurn>
          <div className="scene__plate">
            <Image src="/images/clipper-topview.webp" alt="Copper-trimmed clipper, scissors and comb on a dark green surface" fill sizes="(min-width: 1024px) 640px, 92vw" className="object-cover" />
          </div>
          <Vector name="editorial-corner" className="scene__corner aspect-square bg-accent opacity-60" />
        </Tilt>
      </div>
    </section>
  );
}
