import Image from "next/image";
import { Parallax } from "@/components/motion/ScrollLinked";
import { SplitHeading } from "@/components/motion/SplitHeading";
import { ButtonLink } from "@/components/ui/Button";
import { Hours } from "@/components/ui/Hours";
import { Vector } from "@/components/ui/Vector";

export function StudioFeature() {
  return (
    <section aria-labelledby="studio-title" data-reveal="sheet" className="sheet relative overflow-clip">
      <Vector name="scissors-line" className="-right-16 top-10 hidden aspect-square w-[340px] opacity-[0.14] lg:block" />
      <div className="wrap section-y relative grid items-center gap-12 lg:grid-cols-[1.25fr_1fr] lg:gap-20">
        <div className="relative pb-[16%] sm:pb-[12%]">
          <div data-reveal="wipe">
            <div className="photo-drift relative aspect-[4/3] overflow-clip rounded-[10px]">
              <Image src="/images/studio-interior.webp" alt="Three saddle-leather barber chairs facing mirrors on a green wall" fill sizes="(min-width: 1024px) 860px, 130vw" className="object-cover object-[62%_50%]" />
            </div>
          </div>
          <Parallax className="absolute bottom-0 right-0 w-[52%] sm:right-[-4%]">
            <div className="relative aspect-[3/2] overflow-clip rounded-[10px] border-[6px] border-canvas">
              <Image src="/images/craft-trim.webp" alt="Hands trimming a short haircut with scissors and a comb" fill sizes="(min-width: 1024px) 480px, 70vw" className="object-cover" />
            </div>
          </Parallax>
        </div>
        <div>
          <SplitHeading id="studio-title" text="The studio." className="h2" />
          <p className="lead mt-5 max-w-[44ch]" data-reveal="rise">
            Three chairs, deep green walls and good window light. Time at the chair is set by your service, so nobody is rushed out of it.
          </p>
          <h3 className="label mt-9 text-muted">Sample opening hours</h3>
          <Hours className="mt-2" />
          <ButtonLink href="/studio" variant="outline" arrow className="mt-8">Look around the studio</ButtonLink>
        </div>
      </div>
    </section>
  );
}
