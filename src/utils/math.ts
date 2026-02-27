/**
 * Clamps a value between min and max.
 */
export function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

/**
 * Linear interpolation between a and b by t (0–1).
 */
export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * clamp(t, 0, 1);
}

/**
 * Compound growth: principal * (1 + rate)^years
 */
export function compoundGrowth(
  principal: number,
  rate: number,
  years: number
): number {
  return principal * Math.pow(1 + rate, years);
}

/**
 * Future value of an annuity (regular contribution at end of each period).
 * FV = PMT * [((1 + r)^n - 1) / r]
 */
export function futureValueAnnuity(
  payment: number,
  rate: number,
  periods: number
): number {
  if (rate === 0) return payment * periods;
  return payment * ((Math.pow(1 + rate, periods) - 1) / rate);
}

/**
 * US Federal income tax for a given gross income (2024 single-filer brackets).
 * Returns the total federal tax owed.
 */
export function federalIncomeTax(grossIncome: number): number {
  const brackets: Array<[number, number, number]> = [
    [0, 11_600, 0.10],
    [11_600, 47_150, 0.12],
    [47_150, 100_525, 0.22],
    [100_525, 191_950, 0.24],
    [191_950, 243_725, 0.32],
    [243_725, 609_350, 0.35],
    [609_350, Infinity, 0.37],
  ];

  const standardDeduction = 14_600;
  const taxableIncome = Math.max(0, grossIncome - standardDeduction);
  let tax = 0;

  for (const [lower, upper, rate] of brackets) {
    if (taxableIncome <= lower) break;
    const taxable = Math.min(taxableIncome, upper) - lower;
    tax += taxable * rate;
  }

  return tax;
}

/**
 * FICA tax: Social Security (6.2% up to $168,600) + Medicare (1.45% + 0.9% above $200k).
 */
export function ficaTax(grossIncome: number): number {
  const ssCap = 168_600;
  const ssTax = Math.min(grossIncome, ssCap) * 0.062;
  const medicareTax = grossIncome * 0.0145;
  const additionalMedicare =
    grossIncome > 200_000 ? (grossIncome - 200_000) * 0.009 : 0;
  return ssTax + medicareTax + additionalMedicare;
}

/**
 * Box-Muller transform: generates a normally distributed random number.
 * μ = mean, σ = standard deviation.
 */
export function sampleNormal(mean: number, stdDev: number): number {
  const u1 = Math.random();
  const u2 = Math.random();
  const z = Math.sqrt(-2 * Math.log(Math.max(u1, 1e-10))) * Math.cos(2 * Math.PI * u2);
  return mean + z * stdDev;
}

/**
 * Computes a percentile from a sorted array.
 */
export function percentile(sorted: number[], p: number): number {
  if (sorted.length === 0) return 0;
  const idx = (p / 100) * (sorted.length - 1);
  const lower = Math.floor(idx);
  const upper = Math.ceil(idx);
  if (lower === upper) return sorted[lower] ?? 0;
  return lerp(sorted[lower] ?? 0, sorted[upper] ?? 0, idx - lower);
}

/**
 * Normalizes a value from [inMin, inMax] to [0, 1].
 */
export function normalize(
  value: number,
  inMin: number,
  inMax: number
): number {
  if (inMax === inMin) return 0;
  return clamp((value - inMin) / (inMax - inMin), 0, 1);
}
