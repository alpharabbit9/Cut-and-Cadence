/** Formats integer pence as GBP, dropping the pence when they are zero. */
export function formatPence(pence: number) {
  const whole = pence % 100 === 0;
  return new Intl.NumberFormat("en-GB", {
    style: "currency",
    currency: "GBP",
    minimumFractionDigits: whole ? 0 : 2,
    maximumFractionDigits: whole ? 0 : 2,
  }).format(pence / 100);
}

/** Illustrative 20% deposit, rounded to a whole penny. Never collected. */
export const sampleDepositPence = (pricePence: number) => Math.round(pricePence * 0.2);
