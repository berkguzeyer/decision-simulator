/**
 * Formats a number as USD currency (e.g. $1,234,567).
 */
export function formatCurrency(
  value: number,
  compact = false
): string {
  if (compact && Math.abs(value) >= 1_000_000) {
    return `$${(value / 1_000_000).toFixed(2)}M`;
  }
  if (compact && Math.abs(value) >= 1_000) {
    return `$${(value / 1_000).toFixed(1)}K`;
  }
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(value);
}

/**
 * Formats a decimal as a percentage string (e.g. 0.07 → "7.0%").
 */
export function formatPercent(value: number, decimals = 1): string {
  return `${(value * 100).toFixed(decimals)}%`;
}

/**
 * Formats a score (0–1) as a colored label.
 */
export function scoreLabel(value: number): string {
  if (value >= 0.8) return 'Excellent';
  if (value >= 0.65) return 'Good';
  if (value >= 0.5) return 'Fair';
  if (value >= 0.35) return 'Poor';
  return 'Critical';
}

/**
 * Formats hours into "Xh Ym" display string.
 */
export function formatHours(hours: number): string {
  const h = Math.floor(hours);
  const m = Math.round((hours - h) * 60);
  return m > 0 ? `${h}h ${m}m` : `${h}h`;
}

/**
 * Returns year suffix: "year 1" or "year 15"
 */
export function formatYear(year: number): string {
  return `Year ${year}`;
}
