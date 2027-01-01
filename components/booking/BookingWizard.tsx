"use client";

import { ArrowLeft, ArrowRight, Info } from "lucide-react";
import { useEffect, useMemo, useReducer, useRef } from "react";
import { Button } from "@/components/ui/Button";
import { createDemoReference } from "@/lib/booking/confirmation";
import { bookingReducer, createBookingState, type Field } from "@/lib/booking/reducer";
import type { BookingPreset } from "@/lib/booking/schema";
import { disclosure } from "@/lib/data/site";
import { BarberStep } from "./BarberStep";
import { BookingSummary } from "./BookingSummary";
import { Confirmation } from "./Confirmation";
import { ReviewStep } from "./ReviewStep";
import { ServiceStep } from "./ServiceStep";
import { SlotStep } from "./SlotStep";
import { StepIndicator } from "./StepIndicator";

const headings = { 1: "Choose your service", 2: "Choose your barber", 3: "Pick a date and time", 4: "Review your appointment" } as const;
const errorId = (field: Field) => `error-${field}`;

export function BookingWizard({ preset, nowISO }: { preset: BookingPreset; nowISO: string }) {
  const [state, dispatch] = useReducer(bookingReducer, preset, createBookingState);
  const now = useMemo(() => new Date(nowISO), [nowISO]);
  const { step, draft, bookings, error, notice, reschedulingId } = state;
  const active = bookings.find((booking) => booking.id === state.activeBookingId);

  const heading = useRef<HTMLHeadingElement>(null);
  const lastStep = useRef(step);
  useEffect(() => {
    if (lastStep.current === step) return;
    lastStep.current = step;
    heading.current?.focus({ preventScroll: true });
    heading.current?.scrollIntoView({ block: "start" });
  }, [step]);

  useEffect(() => {
    if (error) document.querySelector<HTMLElement>(`[data-field="${error.field}"] input:not(:disabled)`)?.focus();
  }, [error]);

  const fieldError = (field: Field) =>
    error?.field === field ? (
      <p key={error.attempt} id={errorId(field)} role="alert" className="status-note status-note--error">
        <Info aria-hidden="true" size={20} strokeWidth={2} className="mt-0.5 shrink-0" />
        {error.message}
      </p>
    ) : null;
  const describedBy = (field: Field) => (error?.field === field ? errorId(field) : undefined);

  return (
    <div className="wrap booking-page pb-16 pt-8 sm:pt-12 lg:pb-24">
      <div className="print:hidden">
        <p className="label text-accent">Sample booking / Demo</p>
        <h1 className="h2 mt-2 !text-[clamp(44px,6vw,88px)]">Book your chair</h1>
        <p className="mt-3 max-w-[60ch] text-muted">{disclosure.booking}</p>
      </div>

      {step === "confirmation" && active ? (
        <Confirmation booking={active} moved={notice === "moved"} headingRef={heading} dispatch={dispatch} />
      ) : step === "confirmation" ? null : (
        <>
          <StepIndicator step={step} onSelect={(target) => dispatch({ type: "goTo", step: target })} />
          <div className="grid items-start gap-8 lg:grid-cols-[1.5fr_1fr] lg:gap-12">
            <form
              noValidate
              className="min-w-0"
              onSubmit={(event) => {
                event.preventDefault();
                if (step === 4) dispatch({ type: "confirm", now: new Date(), id: createDemoReference(bookings.map((booking) => booking.id)) });
                else dispatch({ type: "next" });
              }}
            >
              <div key={step} className="step-in">
                <h2 ref={heading} tabIndex={-1} className="scroll-mt-24 font-display text-[clamp(32px,3.4vw,44px)] font-bold leading-none outline-none">{headings[step]}</h2>
                {reschedulingId && (
                  <p className="status-note mt-4">
                    <Info aria-hidden="true" size={20} strokeWidth={2} className="mt-0.5 shrink-0" />
                    <span>You are moving sample appointment {reschedulingId}. It keeps its current time until you confirm. <button type="button" className="inline-action" onClick={() => dispatch({ type: "keepBooking" })}>Keep the current time</button></span>
                  </p>
                )}
                <div role="status">
                  {notice && (
                    <p className="status-note mt-4"><Info aria-hidden="true" size={20} strokeWidth={2} className="mt-0.5 shrink-0" />{notice}</p>
                  )}
                </div>
                <div className="mt-6">
                  {step === 1 && <ServiceStep draft={draft} dispatch={dispatch} error={fieldError("service")} describedBy={describedBy("service")} />}
                  {step === 2 && <BarberStep draft={draft} now={now} bookings={bookings} ignoreBookingId={reschedulingId} dispatch={dispatch} error={fieldError("barber")} describedBy={describedBy("barber")} />}
                  {step === 3 && <SlotStep draft={draft} now={now} bookings={bookings} ignoreBookingId={reschedulingId} dispatch={dispatch} error={fieldError("slot")} describedBy={describedBy("slot")} />}
                  {step === 4 && <ReviewStep draft={draft} dispatch={dispatch} error={fieldError("acknowledge")} describedBy={describedBy("acknowledge")} />}
                </div>
              </div>
              <div className="lg:hidden"><BookingSummary draft={draft} collapsible /></div>
              <div className="booking-actions">
                {step > 1 ? (
                  <Button variant="quiet" className="flex-row-reverse" icon={<ArrowLeft aria-hidden="true" size={18} strokeWidth={2} />} onClick={() => dispatch({ type: "back" })}>Back</Button>
                ) : <span />}
                <Button type="submit" icon={<ArrowRight aria-hidden="true" size={18} strokeWidth={2} className="btn__icon" />}>
                  {step < 4 ? "Continue" : reschedulingId ? "Confirm new time" : "Confirm demo"}
                </Button>
              </div>
            </form>
            <div className="sticky top-24 max-lg:hidden"><BookingSummary draft={draft} /></div>
          </div>
        </>
      )}
    </div>
  );
}
