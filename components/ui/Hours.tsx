import { openingHours } from "@/lib/data/schedule";

export function Hours({ className = "" }: { className?: string }) {
  return (
    <dl className={`tabular-nums ${className}`}>
      {openingHours.map(({ days, hours }) => (
        <div key={days} className="flex justify-between gap-4 border-b border-line py-2.5">
          <dt>{days}</dt>
          <dd className="font-semibold">{hours}</dd>
        </div>
      ))}
    </dl>
  );
}
