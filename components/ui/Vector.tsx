type VectorName =
  | "cadence-wave"
  | "clipper-outline"
  | "comb-lines"
  | "cut-lines"
  | "editorial-corner"
  | "precision-rings"
  | "scissors-line"
  | "stripe-pattern";

/** Decorative brand motif, tinted through a CSS mask so it follows the theme. */
export function Vector({ name, className = "" }: { name: VectorName; className?: string }) {
  const url = `url(/vectors/${name}.svg)`;
  return <span aria-hidden="true" className={`vector ${className}`} style={{ maskImage: url, WebkitMaskImage: url }} />;
}
