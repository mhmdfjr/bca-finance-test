export type LoanParams = {
  vehiclePrice: number;
  downPayment: number;
  tenorMonths: number;
  interestRatePct: number;
};

/**
 * Flat rate: angsuran = ceil(round(pokok * (1 + bunga/100 * tenor/12)) / tenor).
 * Mengembalikan null jika input tidak valid.
 * Test vector: harga 200_000_000, DP 40_000_000, tenor 36, bunga 8 -> 5_511_112.
 */
export function calculateInstallment(p: LoanParams): number | null {
  const values = [p.vehiclePrice, p.downPayment, p.tenorMonths, p.interestRatePct];
  if (!values.every(Number.isFinite)) return null;
  const principal = p.vehiclePrice - p.downPayment;
  if (principal <= 0 || p.tenorMonths <= 0 || p.interestRatePct < 0) return null;
  const total = Math.round(principal * (1 + (p.interestRatePct / 100) * (p.tenorMonths / 12)));
  return Math.ceil(total / p.tenorMonths);
}
