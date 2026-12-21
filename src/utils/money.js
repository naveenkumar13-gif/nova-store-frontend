const usdFormatter = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

const inrFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  minimumFractionDigits: 0,
  maximumFractionDigits: 0,
});

/**
 * Formats a numeric price in the specified currency (USD or INR).
 */
export function formatCurrency(amount, currency = 'USD') {
  const numeric = Number(amount);
  const safe = Number.isFinite(numeric) ? numeric : 0;
  if (currency === 'INR') {
    return inrFormatter.format(safe);
  }
  return usdFormatter.format(safe);
}
