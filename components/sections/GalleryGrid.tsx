"use client";

import { ArrowLeft, ArrowRight, X } from "lucide-react";
import Image from "next/image";
import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent } from "react";
import { Filters } from "@/components/ui/Filters";
import { gallery, type GalleryCategory } from "@/lib/data/gallery";

type Filter = "all" | GalleryCategory;
const options: { value: Filter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "hair", label: "Hair" },
  { value: "beard", label: "Beard" },
  { value: "studio", label: "Studio" },
];

export function GalleryGrid() {
  const [filter, setFilter] = useState<Filter>("all");
  const [openId, setOpenId] = useState<string | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const shown = gallery.filter((item) => filter === "all" || item.category === filter);
  const index = shown.findIndex((item) => item.id === openId);
  const current = shown[index];

  const open = (id: string) => {
    setOpenId(id);
    dialog.current?.showModal();
  };
  const step = (by: number) => setOpenId(shown[(index + by + shown.length) % shown.length]?.id ?? null);

  // Homepage lookbook links arrive as /gallery#beard.
  useEffect(() => {
    const id = window.location.hash.slice(1);
    if (gallery.some((item) => item.id === id)) document.getElementById(`photo-${id}`)?.focus();
  }, []);

  const onClose = () => {
    // The photo in view may differ from the one that opened the dialog.
    if (openId) document.getElementById(`photo-${openId}`)?.focus();
  };
  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key === "ArrowRight") step(1);
    if (event.key === "ArrowLeft") step(-1);
  };

  return (
    <>
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <Filters label="Filter photos by subject" options={options} value={filter} onChange={setFilter} />
        <p role="status" className="text-[15px] font-semibold text-muted">{shown.length} {shown.length === 1 ? "photo" : "photos"}</p>
      </div>
      <ul className="justified">
        {shown.map((item, position) => (
          <li key={`${filter}-${item.id}`} id={item.id} className="filter-in justified__item scroll-mt-28" style={{ "--ratio": item.width / item.height } as CSSProperties}>
            <button type="button" id={`photo-${item.id}`} className="look w-full text-left" onClick={() => open(item.id)} aria-haspopup="dialog">
              <span className="look__media justified__media">
                <Image src={item.image} alt={item.alt} fill loading={position < 2 ? "eager" : "lazy"} sizes="(min-width: 1024px) 60vw, (min-width: 640px) 64vw, 92vw" className="object-cover" />
              </span>
              <span className="mt-3 block font-bold"><span className="sr-only">View </span>{item.label}</span>
              <span className="block text-[15px] text-muted">{item.detail}</span>
            </button>
          </li>
        ))}
      </ul>

      <dialog ref={dialog} className="lightbox on-forest" aria-labelledby="lightbox-title" onClose={onClose} onKeyDown={onKeyDown} onClick={(event) => event.target === event.currentTarget && event.currentTarget.close()} data-lenis-prevent>
        {current && (
          <div className="flex h-full flex-col">
            <div className="flex justify-end pb-2">
              <button type="button" className="icon-btn" aria-label="Close photo" onClick={() => dialog.current?.close()}><X aria-hidden="true" size={24} strokeWidth={2} /></button>
            </div>
            <div className="relative min-h-0 flex-1">
              <Image key={current.id} src={current.image} alt={current.alt} fill sizes="92vw" className="filter-in object-contain" />
            </div>
            <div className="flex items-center justify-between gap-4 pt-4">
              <div aria-live="polite">
                <h2 id="lightbox-title" className="h3">{current.label}</h2>
                <p className="text-[15px] text-muted">{current.detail}. Photo {index + 1} of {shown.length}</p>
              </div>
              {shown.length > 1 && (
                <div className="flex gap-2">
                  <button type="button" className="icon-btn border border-control" aria-label="Previous photo" onClick={() => step(-1)}><ArrowLeft aria-hidden="true" size={20} strokeWidth={2} /></button>
                  <button type="button" className="icon-btn border border-control" aria-label="Next photo" onClick={() => step(1)}><ArrowRight aria-hidden="true" size={20} strokeWidth={2} /></button>
                </div>
              )}
            </div>
          </div>
        )}
      </dialog>
    </>
  );
}
