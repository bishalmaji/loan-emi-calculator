import {
  MAX_LOAN_AMOUNT,
  MAX_TENURE_MONTHS,
  MIN_LOAN_AMOUNT,
  MIN_TENURE_MONTHS,
} from './calculateEmi';

export const LOAN_SLIDER_MIN = 0;
export const LOAN_SLIDER_MAX = 1000;

//Map a slider position.
export function sliderPosToAmount(position: number): number {
  const clampedPos = Math.min(LOAN_SLIDER_MAX, Math.max(LOAN_SLIDER_MIN, position));
  if (clampedPos === LOAN_SLIDER_MIN) return MIN_LOAN_AMOUNT;
  if (clampedPos === LOAN_SLIDER_MAX) return MAX_LOAN_AMOUNT;

  const t = clampedPos / LOAN_SLIDER_MAX;
  const raw = MIN_LOAN_AMOUNT * Math.pow(MAX_LOAN_AMOUNT / MIN_LOAN_AMOUNT, t);

  let step: number;
  if (raw < 100_000) {
    step = 5_000;
  } else if (raw < 1_000_000) {
    step = 10_000;
  } else if (raw < 10_000_000) {
    step = 50_000;
  } else {
    step = 500_000;
  }

  const rounded = Math.round(raw / step) * step;
  return Math.min(MAX_LOAN_AMOUNT, Math.max(MIN_LOAN_AMOUNT, rounded));
}

// Inverse mapping from exact loan amount to slider position.
export function amountToSliderPos(amount: number): number {
  const clamped = Math.min(MAX_LOAN_AMOUNT, Math.max(MIN_LOAN_AMOUNT, amount));
  const t = Math.log(clamped / MIN_LOAN_AMOUNT) / Math.log(MAX_LOAN_AMOUNT / MIN_LOAN_AMOUNT);
  return t * LOAN_SLIDER_MAX;
}

//Formats stored months as years with up to 2 decimal places.
export function monthsToYearsDisplay(months: number): string {
  const years = months / 12;
  return Number(years.toFixed(2)).toString();
}

//Converts decimal years into the nearest whole month.
export function yearsToMonths(years: number): number {
  return Math.round(years * 12);
}

// Clamps a numeric value to valid month bounds when explicitly needed.
export function clampMonths(months: number): number {
  return Math.min(MAX_TENURE_MONTHS, Math.max(MIN_TENURE_MONTHS, Math.round(months)));
}
