import {
  MAX_INTEREST_RATE,
  MAX_LOAN_AMOUNT,
  MAX_TENURE_MONTHS,
  MAX_TENURE_YEARS,
  MIN_INTEREST_RATE,
  MIN_LOAN_AMOUNT,
  MIN_TENURE_MONTHS,
  type TenureUnit,
} from './calculateEmi';
import { formatCurrency } from './format';
import { yearsToMonths } from './scales';

export interface ValidationResult<T = number> {
  valid: boolean;
  value: T | null;
  error: string | null;
}

const NUMERIC_PATTERN = /^[+-]?(\d+(\.\d+)?|\.\d+)$/;

function parseStrictNumber(raw: string, allowCommas = false): number | null {
  const cleaned = allowCommas ? raw.replace(/,/g, '').trim() : raw.trim();
  if (!cleaned || !NUMERIC_PATTERN.test(cleaned)) {
    return null;
  }
  const parsed = Number(cleaned);
  return Number.isFinite(parsed) ? parsed : null;
}

export function validateLoanAmount(raw: string, currency = 'INR'): ValidationResult<number> {
  const trimmed = raw.trim();
  if (!trimmed) {
    return {
      valid: false,
      value: null,
      error: `Enter a loan amount between ${formatCurrency(MIN_LOAN_AMOUNT, currency)} and ${formatCurrency(MAX_LOAN_AMOUNT, currency)}.`,
    };
  }

  const parsed = parseStrictNumber(trimmed, true);
  if (parsed === null) {
    return {
      valid: false,
      value: null,
      error: 'Enter a valid numeric loan amount.',
    };
  }

  if (parsed < 0) {
    return {
      valid: false,
      value: null,
      error: 'Loan amount cannot be negative.',
    };
  }

  if (parsed < MIN_LOAN_AMOUNT || parsed > MAX_LOAN_AMOUNT) {
    return {
      valid: false,
      value: null,
      error: `Amount must be between ${formatCurrency(MIN_LOAN_AMOUNT, currency)} and ${formatCurrency(MAX_LOAN_AMOUNT, currency)}.`,
    };
  }

  return {
    valid: true,
    value: parsed,
    error: null,
  };
}

export function validateInterestRate(raw: string): ValidationResult<number> {
  const trimmed = raw.trim();
  if (!trimmed) {
    return {
      valid: false,
      value: null,
      error: `Enter an interest rate between ${MIN_INTEREST_RATE}% and ${MAX_INTEREST_RATE}%.`,
    };
  }

  const parsed = parseStrictNumber(trimmed, false);
  if (parsed === null) {
    return {
      valid: false,
      value: null,
      error: 'Enter a valid numeric interest rate.',
    };
  }

  if (parsed < 0) {
    return {
      valid: false,
      value: null,
      error: 'Interest rate cannot be negative.',
    };
  }

  if (parsed < MIN_INTEREST_RATE || parsed > MAX_INTEREST_RATE) {
    return {
      valid: false,
      value: null,
      error: `Rate must be between ${MIN_INTEREST_RATE}% and ${MAX_INTEREST_RATE}%.`,
    };
  }

  return {
    valid: true,
    value: parsed,
    error: null,
  };
}

export function validateTenure(raw: string, unit: TenureUnit): ValidationResult<number> {
  const trimmed = raw.trim();
  if (!trimmed) {
    return {
      valid: false,
      value: null,
      error:
        unit === 'months'
          ? `Enter a tenure between ${MIN_TENURE_MONTHS} and ${MAX_TENURE_MONTHS} month.`
          : `Enter a tenure up to ${MAX_TENURE_YEARS} years`,
    };
  }

  const parsed = parseStrictNumber(trimmed, false);
  if (parsed === null) {
    return {
      valid: false,
      value: null,
      error: 'Enter a valid numeric tenure.',
    };
  }

  if (parsed < 0) {
    return {
      valid: false,
      value: null,
      error: 'Tenure cannot be negative.',
    };
  }

  if (unit === 'months') {
    if (!Number.isInteger(parsed)) {
      return {
        valid: false,
        value: null,
        error: `Enter whole month between ${MIN_TENURE_MONTHS} and ${MAX_TENURE_MONTHS}.`,
      };
    }
    if (parsed < MIN_TENURE_MONTHS || parsed > MAX_TENURE_MONTHS) {
      return {
        valid: false,
        value: null,
        error: `Tenure must be between ${MIN_TENURE_MONTHS} and ${MAX_TENURE_MONTHS} month.`,
      };
    }
    return {
      valid: true,
      value: parsed,
      error: null,
    };
  }

  if (parsed > MAX_TENURE_YEARS) {
    return {
      valid: false,
      value: null,
      error: `Tenure cannot exceed ${MAX_TENURE_YEARS} years (${MAX_TENURE_MONTHS} months).`,
    };
  }

  const months = yearsToMonths(parsed);
  if (months < MIN_TENURE_MONTHS || months > MAX_TENURE_MONTHS) {
    return {
      valid: false,
      value: null,
      error: `Tenure must be at least 1 month`,
    };
  }

  return {
    valid: true,
    value: months,
    error: null,
  };
}
