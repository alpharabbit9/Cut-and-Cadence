export type GalleryCategory = "hair" | "beard" | "studio";
export type GalleryItem = { id: string; label: string; detail: string; category: GalleryCategory; image: string; alt: string; width: number; height: number };

export const gallery: GalleryItem[] = [
  { id: "quiff", label: "Textured quiff", detail: "Shape on top, tidy sides", category: "hair", image: "/images/cut-precision.webp", alt: "Sculpted dark quiff with neatly finished sides", width: 630, height: 623 },
  { id: "craft", label: "Studio craftsmanship", detail: "Scissors over comb", category: "studio", image: "/images/craft-trim.webp", alt: "Hands trimming the top of a short haircut with scissors and a comb", width: 886, height: 443 },
  { id: "fade", label: "Skin fade", detail: "Blended from skin to length", category: "hair", image: "/images/cut-fade.webp", alt: "Close-cropped hair with a clean, blended fade", width: 629, height: 622 },
  { id: "beard", label: "Beard detail", detail: "A defined outline", category: "beard", image: "/images/cut-beard.webp", alt: "Side profile of a full beard with a defined outline", width: 629, height: 623 },
  { id: "scissor", label: "Scissor style", detail: "Length with movement", category: "hair", image: "/images/cut-scissor.webp", alt: "Longer swept-back hair with natural texture", width: 630, height: 622 },
  { id: "tools", label: "Tools", detail: "Clipper, scissors and comb", category: "studio", image: "/images/clipper-topview.webp", alt: "Copper-trimmed clipper, scissors and comb on a dark green surface", width: 886, height: 443 },
  { id: "crop", label: "Precision crop", detail: "Short, square and close", category: "hair", image: "/images/hero-studio-wide.webp", alt: "Side profile of a customer with a short crop, seated beside a studio window", width: 886, height: 442 },
  { id: "chairside", label: "At the chair", detail: "A cut in progress", category: "studio", image: "/images/craft-in-action.webp", alt: "Barber cutting a seated customer's hair in the studio", width: 630, height: 623 },
  { id: "interior", label: "Interior", detail: "Three chairs, window light", category: "studio", image: "/images/studio-interior.webp", alt: "Three saddle-leather barber chairs facing mirrors on a green wall", width: 886, height: 442 },
];
