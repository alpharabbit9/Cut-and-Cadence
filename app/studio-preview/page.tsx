import type { Metadata } from "next";
import { DayBoard } from "@/components/preview/DayBoard";

export const metadata: Metadata = { title: "Owner preview (demo)" };

export default function StudioPreviewPage() {
  return (
    <div className="wrap pb-16 pt-8 sm:pt-12 lg:pb-24">
      <p className="label text-accent">Owner preview / Demo</p>
      <h1 className="h2 mt-2 !text-[clamp(44px,6vw,88px)]">A day at the studio</h1>
      <p className="lead mt-3 max-w-[62ch]">How an owner could see three chairs at once. Every appointment is invented, there are no client details, and changes stay on this page.</p>
      <DayBoard />
    </div>
  );
}
