import type { Dispatch, ReactNode } from "react";
import type { BookingAction, Draft } from "@/lib/booking/reducer";
import type { DemoBooking } from "@/lib/booking/types";

export type StepProps = { draft: Draft; dispatch: Dispatch<BookingAction>; error: ReactNode; describedBy?: string };
export type ScheduleProps = { now: Date; bookings: DemoBooking[]; ignoreBookingId?: string };
