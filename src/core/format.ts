const numberFormatter = new Intl.NumberFormat('en-IN', {
  maximumFractionDigits: 0,
});

export function normalizeCurrencyCode(currency?: string | null): string {
  const trimmed = (currency ?? '').trim().toUpperCase();
  return trimmed || 'INR';
}

export function getCurrencySymbol(currency = 'INR'): string {
  const code = normalizeCurrencyCode(currency);
  try {
    const parts = new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: code,
      currencyDisplay: 'narrowSymbol',
    }).formatToParts(0);
    const symbolPart = parts.find((part) => part.type === 'currency');
    return symbolPart?.value ?? code;
  } catch {
    return code === 'INR' ? '₹' : code;
  }
}

export function formatIndianNumber(value: number): string {
  return numberFormatter.format(Math.round(value));
}

export function formatCurrency(value: number, currency = 'INR'): string {
  const code = normalizeCurrencyCode(currency);
  const rounded = Math.round(value);
  try {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: code,
      currencyDisplay: 'narrowSymbol',
      maximumFractionDigits: 0,
    }).format(rounded);
  } catch {
    return `${getCurrencySymbol(code)}${formatIndianNumber(rounded)}`;
  }
}

//Format slider min/max bounds
 
export function formatCompactBound(amount: number, currency = 'INR'): string {
  const code = normalizeCurrencyCode(currency);
  const symbol = getCurrencySymbol(code);

  if (code === 'INR') {
    if (amount >= 10_000_000) {
      const cr = amount / 10_000_000;
      return `${symbol}${Number(cr.toFixed(1))}Cr`;
    }
    if (amount >= 100_000) {
      const lakh = amount / 100_000;
      return `${symbol}${Number(lakh.toFixed(1))}L`;
    }
    if (amount >= 1_000) {
      const k = amount / 1_000;
      return `${symbol}${Number(k.toFixed(1))}K`;
    }
    return `${symbol}${amount}`;
  }

  if (amount >= 1_000_000) {
    return `${symbol}${Number((amount / 1_000_000).toFixed(1))}M`;
  }
  if (amount >= 1_000) {
    return `${symbol}${Number((amount / 1_000).toFixed(1))}K`;
  }
  return `${symbol}${amount}`;
}
