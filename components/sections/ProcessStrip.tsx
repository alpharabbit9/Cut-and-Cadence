import { CalendarDays, Scissors, UserRound } from "lucide-react";
import Link from "next/link";
import type { CSSProperties } from "react";

const steps = [
  { href: "/services", icon: Scissors, title: "Choose your cut", text: "Six services with clear prices and times." },
  { href: "/team", icon: UserRound, title: "Find your barber", text: "Pick a specialist, or whoever is free first." },
  { href: "/book", icon: CalendarDays, title: "Pick your moment", text: "See sample times and review before you confirm." },
];

export function ProcessStrip() {
  return (
    <section aria-label="How booking works" className="border-y border-line">
      <ul className="wrap grid md:grid-cols-3">
        {steps.map(({ href, icon: Icon, title, text }, index) => (
          <li key={href} data-reveal="rise" style={{ "--d": `${index * 0.08}s` } as CSSProperties} className="border-line max-md:border-b max-md:last:border-b-0 md:border-l md:first:border-l-0">
            <Link href={href} className="strip-link">
              <Icon aria-hidden="true" size={22} strokeWidth={1.75} className="mt-1 shrink-0 text-accent" />
              <span>
                <span className="block font-bold">{title}</span>
                <span className="mt-0.5 block text-[15px] leading-normal text-muted">{text}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
