import { z } from "zod";
import { barbers } from "@/lib/data/barbers";
import { getService, services } from "@/lib/data/services";
import type { BarberChoice } from "./types";

const serviceParam = z.enum(services.map((service) => service.id));
const barberParam = z.enum(["any", ...barbers.map((barber) => barber.id)]);

export type BookingPreset = { serviceId?: string; barberChoice?: BarberChoice; notice?: string };

/** Reads ?service= and ?barber=. URL input is untrusted: anything unknown is dropped with a message. */
export function parseBookingQuery(params: Record<string, string | string[] | undefined>): BookingPreset {
  const service = serviceParam.safeParse(params.service);
  const barber = barberParam.safeParse(params.barber);
  const preset: BookingPreset = {
    serviceId: service.success ? service.data : undefined,
    barberChoice: barber.success ? barber.data : undefined,
  };

  if ((params.service !== undefined && !service.success) || (params.barber !== undefined && !barber.success)) {
    preset.notice = "Part of that link was not recognised. Please choose below.";
  }
  const chosen = getService(preset.serviceId);
  if (chosen && preset.barberChoice && preset.barberChoice !== "any" && !chosen.eligibleBarberIds.includes(preset.barberChoice)) {
    const name = barbers.find((entry) => entry.id === preset.barberChoice)?.name;
    preset.notice = `${name} does not offer ${chosen.name}. Please choose another barber.`;
    preset.barberChoice = undefined;
  }
  return preset;
}
