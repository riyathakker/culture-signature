const ONES = ["", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten", "Eleven", "Twelve", "Thirteen", "Fourteen", "Fifteen", "Sixteen", "Seventeen", "Eighteen", "Nineteen"];
const TENS = ["", "", "Twenty", "Thirty", "Forty", "Fifty", "Sixty", "Seventy", "Eighty", "Ninety"];
const UNITS: [number, string][] = [[10000000, "Crore"], [100000, "Lakh"], [1000, "Thousand"], [100, "Hundred"]];

function toWords(value: number): string {
  if (value < 20) return ONES[value];
  if (value < 100) return TENS[Math.floor(value / 10)] + (value % 10 ? `-${ONES[value % 10]}` : "");
  const [size, name] = UNITS.find(([unit]) => value >= unit)!;
  return `${toWords(Math.floor(value / size))} ${name} ${toWords(value % size)}`.trim();
}

/** 2499 becomes "Two Thousand Four Hundred Ninety-Nine Rupees Only". */
export function amountInWords(amount: number): string {
  const total = Math.round(amount * 100);
  const rupees = Math.floor(total / 100);
  const paise = total % 100;
  return `${toWords(rupees) || "Zero"} Rupees${paise ? ` and ${toWords(paise)} Paise` : ""} Only`;
}
