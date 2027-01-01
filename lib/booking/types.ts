export type ServiceCategory = "hair" | "beard" | "ritual";
export type Interval = { start: string; end: string };

export type Service = {
  id: string;
  name: string;
  category: ServiceCategory;
  pricePence: number;
  durationMins: number;
  bufferMins: number;
  eligibleBarberIds: string[];
  image: string;
  imageAlt: string;
  description: string;
  goodFor: string;
};

export type Barber = {
  id: string;
  name: string;
  role: string;
  bio: string;
  specialties: string[];
  serviceIds: string[];
  image: string;
  imageAlt: string;
  /** Working intervals in UK local time, keyed by weekday (0 = Sunday). */
  shifts: Record<number, Interval[]>;
};

export type DemoBlock = { barberId: string; startAtISO: string; endAtISO: string; kind: "busy" | "break" | "closed" };
export type Slot = { barberId: string; startAtISO: string; finishAtISO: string; occupiedUntilISO: string };
export type BarberChoice = "any" | (string & {});
export type DemoBooking = {
  id: string;
  serviceId: string;
  barberId: string;
  startAtISO: string;
  finishAtISO: string;
  occupiedUntilISO: string;
  pricePence: number;
  status: "sample-confirmed" | "sample-canceled";
  createdAtISO: string;
};
