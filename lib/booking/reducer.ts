import { getBarber } from "@/lib/data/barbers";
import { getService } from "@/lib/data/services";
import { isSlotAvailable } from "./availability";
import type { BookingPreset } from "./schema";
import type { BarberChoice, DemoBooking, Slot } from "./types";

export type Step = 1 | 2 | 3 | 4;
export type Field = "service" | "barber" | "slot" | "acknowledge";

export type Draft = { serviceId?: string; barberChoice?: BarberChoice; dateKey?: string; slot?: Slot; acknowledged: boolean };

export type BookingState = {
  step: Step | "confirmation";
  draft: Draft;
  /** In memory only. Cleared by a refresh. */
  bookings: DemoBooking[];
  activeBookingId?: string;
  /** Set while an existing sample appointment is being moved. */
  reschedulingId?: string;
  notice?: string;
  /** `attempt` changes on every failed try so the message is announced again. */
  error?: { field: Field; message: string; attempt: number };
};

export type BookingAction =
  | { type: "selectService"; serviceId: string }
  | { type: "selectBarber"; barberChoice: BarberChoice }
  | { type: "setDate"; dateKey: string }
  | { type: "selectSlot"; dateKey: string; slot: Slot }
  | { type: "acknowledge"; value: boolean }
  | { type: "next" }
  | { type: "back" }
  | { type: "goTo"; step: Step }
  | { type: "confirm"; now: Date; id: string }
  | { type: "cancel" }
  | { type: "reschedule" }
  | { type: "keepBooking" }
  | { type: "bookAgain" }
  | { type: "restart" };

const offers = (serviceId: string | undefined, choice: BarberChoice | undefined) =>
  choice === "any" || Boolean(choice && getService(serviceId)?.eligibleBarberIds.includes(choice));

export function createBookingState(preset: BookingPreset = {}): BookingState {
  const { serviceId, barberChoice, notice } = preset;
  const step: Step = !serviceId ? 1 : !barberChoice ? 2 : 3;
  return { step, draft: { serviceId, barberChoice, acknowledged: false }, bookings: [], notice };
}

/** The first thing stopping the customer from leaving a step, if any. */
export function validateStep(step: Step, draft: Draft): { field: Field; message: string } | null {
  if (step >= 1 && !getService(draft.serviceId)) return { field: "service", message: "Choose a service to continue." };
  if (step >= 2 && !offers(draft.serviceId, draft.barberChoice)) return { field: "barber", message: "Choose a barber to continue." };
  if (step >= 3 && !draft.slot) return { field: "slot", message: "Choose a sample time to continue." };
  if (step >= 4 && !draft.acknowledged) return { field: "acknowledge", message: "Tick the box to show you know this is a demo." };
  return null;
}

const fieldStep: Record<Field, Step> = { service: 1, barber: 2, slot: 3, acknowledge: 4 };

const fail = (state: BookingState, error: { field: Field; message: string }): BookingState => ({
  ...state,
  step: fieldStep[error.field],
  notice: undefined,
  error: { ...error, attempt: (state.error?.attempt ?? 0) + 1 },
});

export function bookingReducer(state: BookingState, action: BookingAction): BookingState {
  const { draft, step } = state;
  const clean: BookingState = { ...state, error: undefined, notice: undefined };
  const active = state.bookings.find((booking) => booking.id === state.activeBookingId);

  switch (action.type) {
    case "selectService": {
      if (!getService(action.serviceId) || action.serviceId === draft.serviceId) return clean;
      const keepBarber = offers(action.serviceId, draft.barberChoice);
      const dropped = !keepBarber && draft.barberChoice ? getBarber(draft.barberChoice)?.name : undefined;
      return {
        ...clean,
        // Duration changes with the service, so a chosen time no longer holds.
        draft: { ...draft, serviceId: action.serviceId, barberChoice: keepBarber ? draft.barberChoice : undefined, slot: undefined, acknowledged: false },
        notice: dropped ? `${dropped} does not offer this service, so you will need to choose another barber.` : undefined,
      };
    }
    case "selectBarber":
      if (!offers(draft.serviceId, action.barberChoice) || action.barberChoice === draft.barberChoice) return clean;
      return { ...clean, draft: { ...draft, barberChoice: action.barberChoice, slot: undefined, acknowledged: false } };
    case "setDate":
      if (action.dateKey === draft.dateKey) return clean;
      return { ...clean, draft: { ...draft, dateKey: action.dateKey, slot: undefined, acknowledged: false } };
    case "selectSlot":
      if (!offers(draft.serviceId, action.slot.barberId)) return state;
      return { ...clean, draft: { ...draft, dateKey: action.dateKey, slot: action.slot, acknowledged: false } };
    case "acknowledge":
      return { ...clean, draft: { ...draft, acknowledged: action.value } };
    case "next": {
      if (step === "confirmation" || step === 4) return state;
      const problem = validateStep(step, draft);
      return problem ? fail(state, problem) : { ...clean, step: (step + 1) as Step };
    }
    case "back":
      return step === "confirmation" || step === 1 ? state : { ...clean, step: (step - 1) as Step };
    case "goTo":
      // Only completed steps can be revisited; moving forward goes through "next".
      return step === "confirmation" || action.step >= step ? state : { ...clean, step: action.step };
    case "confirm": {
      // A second click arrives after the step has changed, so it cannot book twice.
      if (step !== 4) return state;
      const problem = validateStep(4, draft);
      if (problem) return fail(state, problem);
      const service = getService(draft.serviceId)!;
      const slot = draft.slot!;
      const context = { service, now: action.now, bookings: state.bookings, ignoreBookingId: state.reschedulingId };
      if (!isSlotAvailable(slot, context)) {
        return fail({ ...state, draft: { ...draft, slot: undefined, acknowledged: false } }, { field: "slot", message: "That sample time is no longer free. Choose another." });
      }
      const id = state.reschedulingId ?? action.id;
      const booking: DemoBooking = {
        ...slot,
        id,
        serviceId: service.id,
        pricePence: service.pricePence,
        status: "sample-confirmed",
        createdAtISO: state.bookings.find((entry) => entry.id === id)?.createdAtISO ?? action.now.toISOString(),
      };
      return {
        ...clean,
        step: "confirmation",
        bookings: [...state.bookings.filter((entry) => entry.id !== id), booking],
        activeBookingId: id,
        reschedulingId: undefined,
        notice: state.reschedulingId ? "moved" : undefined,
      };
    }
    case "cancel":
      if (step !== "confirmation" || active?.status !== "sample-confirmed") return state;
      return { ...clean, bookings: state.bookings.map((entry) => (entry.id === active.id ? { ...entry, status: "sample-canceled" } : entry)) };
    case "reschedule":
      if (step !== "confirmation" || active?.status !== "sample-confirmed") return state;
      return { ...clean, step: 3, reschedulingId: active.id, draft: { ...draft, slot: undefined, acknowledged: false } };
    case "keepBooking":
      if (!state.reschedulingId) return state;
      return { ...clean, step: "confirmation", reschedulingId: undefined };
    case "bookAgain":
      if (step !== "confirmation" || !active) return state;
      return { ...clean, step: 3, activeBookingId: undefined, draft: { serviceId: active.serviceId, barberChoice: active.barberId, acknowledged: false } };
    case "restart":
      return { ...createBookingState(), bookings: state.bookings };
  }
}
