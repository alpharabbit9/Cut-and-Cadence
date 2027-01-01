import type { Metadata } from "next";
import { GalleryGrid } from "@/components/sections/GalleryGrid";
import { PageHead } from "@/components/ui/PageHead";

export const metadata: Metadata = { title: "Our work" };

export default function GalleryPage() {
  return (
    <>
      <PageHead title="Our work" lead="Cuts, beards and the room they happen in. Every photo is sample photography generated for this concept, with no real customers." />
      <section aria-label="Lookbook" ><div className="wrap section-y !pt-10 lg:!pt-14"><GalleryGrid /></div></section>
    </>
  );
}
