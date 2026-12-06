export const MIN_LOAN_AMOUNT = 10_000;
export const MAX_LOAN_AMOUNT = 100_000_000;
export const DEFAULT_LOAN_AMOUNT = 1_000_000;

export const MIN_INTEREST_RATE = 0;
export const MAX_INTEREST_RATE = 36;
export const DEFAULT_INTEREST_RATE = 8.5;

export const MIN_TENURE_MONTHS = 1;
export const MAX_TENURE_MONTHS = 360;
export const MAX_TENURE_YEARS = 30;
export const DEFAULT_TENURE_MONTHS = 60;

export type TenureUnit = 'years' | 'months';

export interface EmiInput {
  principal: number;
  annualRate: number;
  months: number;
}

export interface EmiResult {
  emi: number;
  totalInterest: number;
  totalPayment: number;
  principal: number;
  months: number;
  principalRatio: number;
}

// Calculate monthly EMI, total payment, and total interest.
export function calculateEmi({ principal, annualRate, months }: EmiInput): EmiResult {
  if (!Number.isFinite(principal) || principal <= 0) {
    throw new RangeError('Principal must be a finite positive number.');
  }
  if (!Number.isFinite(annualRate) || annualRate < 0) {
    throw new RangeError('Annual interest rate must be a finite non-negative number.');
  }
  if (!Number.isFinite(months) || months < 1) {
    throw new RangeError('Tenure in months must be at least 1.');
  }

  const r = annualRate / 12 / 100;
  const n = months;

  let emi: number;
  if (r === 0) {
    emi = principal / n;
  } else {
    const factor = Math.pow(1 + r, n);
    emi = (principal * r * factor) / (factor - 1);
  }

  const totalPayment = emi * n;
  const totalInterest = totalPayment - principal;
  const principalRatio = totalPayment > 0 ? principal / totalPayment : 1;

  return {
    emi,
    totalInterest,
    totalPayment,
    principal,
    months: n,
    principalRatio,
  };
}
