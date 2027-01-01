import type { Service, ServiceCategory } from "@/lib/booking/types";

export const services: Service[] = [
  {
    id: "cut", name: "Precision Cut", category: "hair", durationMins: 45, bufferMins: 5, pricePence: 4500,
    eligibleBarberIds: ["malik", "arjun", "ellis"], image: "/images/cut-precision.webp",
    imageAlt: "Sculpted dark quiff with neatly finished sides",
    description: "Consultation, shape and styling, finished with care.",
    goodFor: "Straight, wavy or curly hair that needs a clear shape.",
  },
  {
    id: "fade", name: "Skin Fade", category: "hair", durationMins: 45, bufferMins: 5, pricePence: 5000,
    eligibleBarberIds: ["malik", "arjun"], image: "/images/cut-fade.webp",
    imageAlt: "Close-cropped hair with a clean, blended fade",
    description: "A tight, blended finish from skin to length.",
    goodFor: "Short styles, coils and crops with tight sides.",
  },
  {
    id: "beard", name: "Beard Ritual", category: "beard", durationMins: 30, bufferMins: 5, pricePence: 3500,
    eligibleBarberIds: ["malik", "arjun", "ellis"], image: "/images/cut-beard.webp",
    imageAlt: "Side profile of a full beard with a defined outline",
    description: "Tidy, shape and finish for any length of beard.",
    goodFor: "Beards that have lost their outline or feel heavy.",
  },
  {
    id: "scissor", name: "Scissor & Style", category: "hair", durationMins: 60, bufferMins: 5, pricePence: 5500,
    eligibleBarberIds: ["ellis", "arjun"], image: "/images/cut-scissor.webp",
    imageAlt: "Longer swept-back hair with natural texture",
    description: "Scissor work that keeps movement in longer hair.",
    goodFor: "Medium to long hair, loose waves and grown-out cuts.",
  },
  {
    id: "package", name: "Cut & Beard", category: "ritual", durationMins: 75, bufferMins: 10, pricePence: 7000,
    eligibleBarberIds: ["malik", "arjun"], image: "/images/craft-trim.webp",
    imageAlt: "Barber trimming hair with scissors over a comb",
    description: "One tailored session for your hair and your beard.",
    goodFor: "Matching the lines of your cut and your beard.",
  },
  {
    id: "refresh", name: "Quick Refresh", category: "hair", durationMins: 30, bufferMins: 5, pricePence: 3000,
    eligibleBarberIds: ["malik", "arjun", "ellis"], image: "/images/cut-precision.webp",
    imageAlt: "Dark quiff with tidy edges around the ear and neck",
    description: "Focused maintenance around the edges and neckline.",
    goodFor: "Keeping a recent cut sharp between full visits.",
  },
];

export const categoryLabels: Record<ServiceCategory, string> = { hair: "Hair", beard: "Beard", ritual: "Ritual" };

export const getService = (id: string | undefined) => services.find((service) => service.id === id);
