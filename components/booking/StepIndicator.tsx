import { Check } from "lucide-react";
import type { Step } from "@/lib/booking/reducer";

const steps: { step: Step; label: string }[] = [
  { step: 1, label: "Service" },
  { step: 2, label: "Barber" },
  { step: 3, label: "Date & time" },
  { step: 4, label: "Review" },
];

export function StepIndicator({ step, onSelect }: { step: Step; onSelect: (step: Step) => void }) {
  return (
    <nav aria-label="Booking steps" className="mb-8 mt-7 border-y border-line py-3 lg:mb-10">
      <ol className="flex items-center justify-between gap-2 lg:justify-start lg:gap-4">
        {steps.map((entry, index) => {
          const done = entry.step < step;
          const current = entry.step === step;
          const body = (
            <>
              <span aria-hidden="true" className={`step-dot ${done ? "step-dot--done" : current ? "step-dot--current" : ""}`}>
                {done ? <Check size={18} strokeWidth={2.5} /> : entry.step}
              </span>
              <span className={`whitespace-nowrap font-semibold ${current ? "text-accent" : done ? "max-sm:sr-only" : "text-muted max-sm:sr-only"}`}>{entry.label}</span>
            </>
          );
          return (
            <li key={entry.step} className="flex items-center gap-2 lg:gap-4" aria-current={current ? "step" : undefined}>
              {done ? (
                <button type="button" className="step-tab" onClick={() => onSelect(entry.step)}>{body}<span className="sr-only">, done. Edit</span></button>
              ) : (
                <span className="step-tab">{body}</span>
              )}
              {index < steps.length - 1 && <span aria-hidden="true" className="hidden h-px w-8 bg-control lg:block xl:w-16" />}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
