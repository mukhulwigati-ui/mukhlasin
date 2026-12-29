// Calculator estimates only, not an instruction to pay or a transaction.
export type ZakatType = "penghasilan" | "maal" | "emas";
export const BAZNAS_2026_MONTHLY_NISAB = 7_640_144;
export const GOLD_NISAB_GRAMS = 85;

export function parseNonNegativeRupiah(value: string): number | null {
  const digits = value.replace(/[^0-9]/g, "");
  if (!digits) return null;
  const number = Number(digits);
  return Number.isSafeInteger(number) && number >= 0 ? number : null;
}

export function calculateEstimate(input: {
  type: ZakatType;
  amount: number;
  goldPrice?: number;
  monthlyNisab?: number;
  haul: boolean;
}): { meetsNisab: boolean; estimate: number; nisab: number } | null {
  const { type, amount, goldPrice, monthlyNisab, haul } = input;
  if (!Number.isFinite(amount) || amount < 0 || amount > Number.MAX_SAFE_INTEGER) return null;
  if (type === "penghasilan") {
    if (!Number.isSafeInteger(amount) || !monthlyNisab || !Number.isSafeInteger(monthlyNisab) || monthlyNisab <= 0) return null;
    return { meetsNisab: amount >= monthlyNisab, estimate: amount >= monthlyNisab ? Math.round(amount * 0.025) : 0, nisab: monthlyNisab };
  }
  if (!haul || !goldPrice || !Number.isSafeInteger(goldPrice) || goldPrice <= 0) return null;
  const nisab = GOLD_NISAB_GRAMS * goldPrice;
  const value = type === "emas" ? amount * goldPrice : amount;
  if (!Number.isSafeInteger(nisab) || !Number.isFinite(value) || value > Number.MAX_SAFE_INTEGER) return null;
  const meetsNisab = type === "emas" ? amount >= GOLD_NISAB_GRAMS : value >= nisab;
  return { meetsNisab, estimate: meetsNisab ? Math.round(value * 0.025) : 0, nisab };
}
