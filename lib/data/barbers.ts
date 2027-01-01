import type { Barber, Interval } from "@/lib/booking/types";
import { shopHours } from "./schedule";
import { services } from "./services";

const shiftsOn = (days: number[]): Record<number, Interval[]> =>
  Object.fromEntries(days.map((day) => [day, shopHours[day] ? [shopHours[day]] : []]));

const servicesFor = (barberId: string) =>
  services.filter((service) => service.eligibleBarberIds.includes(barberId)).map((service) => service.id);

export const barbers: Barber[] = [
  {
    id: "malik", name: "Malik", role: "Precision cuts & fades",
    bio: "Precision and textured cuts, with fades that stay soft at the blend.",
    specialties: ["Textured cuts", "Skin fades"], serviceIds: servicesFor("malik"),
    image: "/images/team-malik.webp", imageAlt: "Malik, smiling, in a dark shirt beside trailing plants",
    shifts: shiftsOn([1, 2, 3, 4, 5]),
  },
  {
    id: "arjun", name: "Arjun", role: "Modern cuts & beard shaping",
    bio: "Modern cuts, fades and beard shaping, often in the same sitting.",
    specialties: ["Fades", "Beard shaping"], serviceIds: servicesFor("arjun"),
    image: "/images/team-arjun.webp", imageAlt: "Arjun in a green work apron with scissors and a comb in the pocket",
    shifts: shiftsOn([1, 3, 4, 5, 6]),
  },
  {
    id: "ellis", name: "Ellis", role: "Scissor work & longer styles",
    bio: "Scissor work, longer styles and grooming rituals at an easy pace.",
    specialties: ["Scissor cuts", "Longer styles"], serviceIds: servicesFor("ellis"),
    image: "/images/team-ellis.webp", imageAlt: "Ellis, with short dark curls, in an olive work jacket",
    shifts: shiftsOn([2, 3, 4, 5, 6]),
  },
];

export const getBarber = (id: string | undefined) => barbers.find((barber) => barber.id === id);
