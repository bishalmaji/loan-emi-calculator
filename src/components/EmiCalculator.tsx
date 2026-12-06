import React, { useEffect, useId, useMemo, useRef, useState } from 'react';
import {
  calculateEmi,
  DEFAULT_INTEREST_RATE,
  DEFAULT_LOAN_AMOUNT,
  DEFAULT_TENURE_MONTHS,
  MAX_INTEREST_RATE,
  MAX_LOAN_AMOUNT,
  MIN_INTEREST_RATE,
  MIN_LOAN_AMOUNT,
  type EmiResult,
  type TenureUnit,
} from '../core/calculateEmi';
import {
  formatCompactBound,
  formatCurrency,
  formatIndianNumber,
  getCurrencySymbol,
  normalizeCurrencyCode,
} from '../core/format';
import {
  amountToSliderPos,
  clampMonths,
  LOAN_SLIDER_MAX,
  LOAN_SLIDER_MIN,
  monthsToYearsDisplay,
  sliderPosToAmount,
} from '../core/scales';
import {
  validateInterestRate,
  validateLoanAmount,
  validateTenure,
} from '../core/validation';
import { ParameterField } from './ParameterField';
import { ResultsPanel } from './ResultsPanel';
import { TenureControl } from './TenureControl';

export interface EmiChangeDetail {
  emi: number;
  totalInterest: number;
  totalPayment: number;
}

export interface EmiCalculatorProps {
  defaultAmount?: number;
  defaultRate?: number;
  /** Initial loan tenure in years */
  defaultTenure?: number;
  currency?: string;
  onEmiChange?: (detail: EmiChangeDetail) => void;
}

function resolveInitialAmount(val?: number): number {
  if (typeof val === 'number' && Number.isFinite(val)) {
    return Math.min(MAX_LOAN_AMOUNT, Math.max(MIN_LOAN_AMOUNT, val));
  }
  return DEFAULT_LOAN_AMOUNT;
}

function resolveInitialRate(val?: number): number {
  if (typeof val === 'number' && Number.isFinite(val)) {
    return Math.min(MAX_INTEREST_RATE, Math.max(MIN_INTEREST_RATE, val));
  }
  return DEFAULT_INTEREST_RATE;
}

function resolveInitialMonths(tenureYears?: number): number {
  if (typeof tenureYears === 'number' && Number.isFinite(tenureYears)) {
    return clampMonths(tenureYears * 12);
  }
  return DEFAULT_TENURE_MONTHS;
}

export const EmiCalculator: React.FC<EmiCalculatorProps> = ({
  defaultAmount,
  defaultRate,
  defaultTenure,
  currency = 'INR',
  onEmiChange,
}) => {
  const uid = useId().replace(/:/g, '');
  const normalizedCurrency = normalizeCurrencyCode(currency);
  const currencySymbol = getCurrencySymbol(normalizedCurrency);

  const initialAmount = resolveInitialAmount(defaultAmount);
  const initialRate = resolveInitialRate(defaultRate);
  const initialMonths = resolveInitialMonths(defaultTenure);

  const [amount, setAmount] = useState<number>(initialAmount);
  const [amountText, setAmountText] = useState<string>(() =>
    formatIndianNumber(initialAmount)
  );
  const [amountError, setAmountError] = useState<string | null>(null);

  const [rate, setRate] = useState<number>(initialRate);
  const [rateText, setRateText] = useState<string>(() => String(initialRate));
  const [rateError, setRateError] = useState<string | null>(null);

  const [months, setMonths] = useState<number>(initialMonths);
  const [unit, setUnit] = useState<TenureUnit>('years');
  const [tenureText, setTenureText] = useState<string>(() =>
    monthsToYearsDisplay(initialMonths)
  );
  const [tenureError, setTenureError] = useState<string | null>(null);

  useEffect(() => {
    const nextAmount = resolveInitialAmount(defaultAmount);
    setAmount(nextAmount);
    setAmountText(formatIndianNumber(nextAmount));
    setAmountError(null);
  }, [defaultAmount]);

  useEffect(() => {
    const nextRate = resolveInitialRate(defaultRate);
    setRate(nextRate);
    setRateText(String(nextRate));
    setRateError(null);
  }, [defaultRate]);

  useEffect(() => {
    const nextMonths = resolveInitialMonths(defaultTenure);
    setMonths(nextMonths);
    setTenureText(
      unit === 'years' ? monthsToYearsDisplay(nextMonths) : String(nextMonths)
    );
    setTenureError(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [defaultTenure]);

  const allValid = !amountError && !rateError && !tenureError;

  const result: EmiResult | null = useMemo(() => {
    if (!allValid) return null;
    return calculateEmi({
      principal: amount,
      annualRate: rate,
      months,
    });
  }, [allValid, amount, rate, months]);

  // Emit bubbling, composed emi-change event whenever valid results change
  const lastEmittedRef = useRef<string>('');
  useEffect(() => {
    if (!result || !onEmiChange) return;
    const key = `${result.emi}|${result.totalInterest}|${result.totalPayment}`;
    if (lastEmittedRef.current === key) return;
    lastEmittedRef.current = key;
    onEmiChange({
      emi: result.emi,
      totalInterest: result.totalInterest,
      totalPayment: result.totalPayment,
    });
  }, [result, onEmiChange]);

  // Debounced screen-reader announcement in visually hidden region
  const [srAnnouncement, setSrAnnouncement] = useState<string>('');
  useEffect(() => {
    const timer = window.setTimeout(() => {
      if (result) {
        setSrAnnouncement(
          `Monthly EMI ${formatCurrency(result.emi, normalizedCurrency)}. Principal ${formatCurrency(result.principal, normalizedCurrency)}. Total interest ${formatCurrency(result.totalInterest, normalizedCurrency)}. Total payment ${formatCurrency(result.totalPayment, normalizedCurrency)}.`
        );
      } else {
        setSrAnnouncement('Calculation paused. Fix invalid loan inputs.');
      }
    }, 400);

    return () => window.clearTimeout(timer);
  }, [result, normalizedCurrency]);

  // Handlers: Loan Amount
  const handleAmountInputChange = (raw: string) => {
    setAmountText(raw);
    const check = validateLoanAmount(raw, normalizedCurrency);
    if (check.valid && check.value !== null) {
      setAmount(check.value);
      setAmountError(null);
    } else {
      setAmountError(check.error);
    }
  };

  const handleAmountBlur = () => {
    const check = validateLoanAmount(amountText, normalizedCurrency);
    if (check.valid && check.value !== null) {
      setAmount(check.value);
      setAmountText(formatIndianNumber(check.value));
      setAmountError(null);
    } else {
      setAmountError(check.error);
    }
  };

  const handleAmountSliderChange = (sliderPos: number) => {
    const nextAmount = sliderPosToAmount(sliderPos);
    setAmount(nextAmount);
    setAmountText(formatIndianNumber(nextAmount));
    setAmountError(null);
  };

  // Handlers: Interest Rate
  const handleRateInputChange = (raw: string) => {
    setRateText(raw);
    const check = validateInterestRate(raw);
    if (check.valid && check.value !== null) {
      setRate(check.value);
      setRateError(null);
    } else {
      setRateError(check.error);
    }
  };

  const handleRateBlur = () => {
    const check = validateInterestRate(rateText);
    if (check.valid && check.value !== null) {
      setRate(check.value);
      setRateText(String(check.value));
      setRateError(null);
    } else {
      setRateError(check.error);
    }
  };

  const handleRateSliderChange = (nextRate: number) => {
    setRate(nextRate);
    setRateText(String(nextRate));
    setRateError(null);
  };

  // Handlers: Tenure 
  const handleTenureInputChange = (raw: string) => {
    setTenureText(raw);
    const check = validateTenure(raw, unit);
    if (check.valid && check.value !== null) {
      setMonths(check.value);
      setTenureError(null);
    } else {
      setTenureError(check.error);
    }
  };

  const handleTenureBlur = () => {
    const check = validateTenure(tenureText, unit);
    if (check.valid && check.value !== null) {
      setMonths(check.value);
      setTenureText(
        unit === 'years' ? monthsToYearsDisplay(check.value) : String(check.value)
      );
      setTenureError(null);
    } else {
      setTenureError(check.error);
    }
  };

  const handleUnitChange = (nextUnit: TenureUnit) => {
    if (nextUnit === unit) return;
    setUnit(nextUnit);
    setTenureText(
      nextUnit === 'years' ? monthsToYearsDisplay(months) : String(months)
    );
    setTenureError(null);
  };

  const handleTenureSliderChange = (sliderVal: number) => {
    const nextMonths = unit === 'years' ? sliderVal * 12 : sliderVal;
    const clamped = clampMonths(nextMonths);
    setMonths(clamped);
    setTenureText(unit === 'years' ? String(sliderVal) : String(clamped));
    setTenureError(null);
  };

  const loanSliderPos = amountToSliderPos(amount);
  const loanFillPct = (loanSliderPos / LOAN_SLIDER_MAX) * 100;
  const rateFillPct =
    ((rate - MIN_INTEREST_RATE) / (MAX_INTEREST_RATE - MIN_INTEREST_RATE)) * 100;

  return (
    <div className="emi-container">
      <article className="emi-card">
        <header className="emi-header">
          <h1 className="emi-title">EMI Calculator</h1>
          <p className="emi-subtitle">Plan your loan in seconds</p>
        </header>

        <div className="emi-grid">
          <section aria-label="Loan parameters" className="emi-inputs-col">
            <ParameterField
              inputId={`emi-amount-input-${uid}`}
              sliderId={`emi-amount-slider-${uid}`}
              errorId={`emi-amount-error-${uid}`}
              label="Loan Amount"
              prefix={currencySymbol}
              inputValue={amountText}
              inputMode="numeric"
              inputAriaLabel={`Loan Amount in ${normalizedCurrency}`}
              onInputChange={handleAmountInputChange}
              onInputBlur={handleAmountBlur}
              sliderValue={loanSliderPos}
              sliderMin={LOAN_SLIDER_MIN}
              sliderMax={LOAN_SLIDER_MAX}
              sliderStep={1}
              sliderAriaLabel="Loan Amount slider"
              sliderAriaValueText={formatCurrency(amount, normalizedCurrency)}
              onSliderChange={handleAmountSliderChange}
              fillPct={loanFillPct}
              minLabel={formatCompactBound(MIN_LOAN_AMOUNT, normalizedCurrency)}
              maxLabel={formatCompactBound(MAX_LOAN_AMOUNT, normalizedCurrency)}
              error={amountError}
            />

            <ParameterField
              inputId={`emi-rate-input-${uid}`}
              sliderId={`emi-rate-slider-${uid}`}
              errorId={`emi-rate-error-${uid}`}
              label="Interest Rate"
              labelSubDesktop="(per year)"
              labelSubMobile="(p.a.)"
              suffix="%"
              inputValue={rateText}
              inputMode="decimal"
              inputAriaLabel="Interest Rate per year in percent"
              onInputChange={handleRateInputChange}
              onInputBlur={handleRateBlur}
              sliderValue={rate}
              sliderMin={MIN_INTEREST_RATE}
              sliderMax={MAX_INTEREST_RATE}
              sliderStep={0.1}
              sliderAriaLabel="Interest Rate slider"
              sliderAriaValueText={`${rate}%`}
              onSliderChange={handleRateSliderChange}
              fillPct={rateFillPct}
              minLabel="0%"
              maxLabel="36%"
              error={rateError}
            />

            <TenureControl
              inputId={`emi-tenure-input-${uid}`}
              sliderId={`emi-tenure-slider-${uid}`}
              errorId={`emi-tenure-error-${uid}`}
              unit={unit}
              months={months}
              inputValue={tenureText}
              onInputChange={handleTenureInputChange}
              onInputBlur={handleTenureBlur}
              onUnitChange={handleUnitChange}
              onSliderChange={handleTenureSliderChange}
              error={tenureError}
            />
          </section>

          <ResultsPanel
            result={result}
            currency={normalizedCurrency}
            instanceId={uid}
          />
        </div>

        <div className="emi-sr-only" aria-live="polite" aria-atomic="true">
          {srAnnouncement}
        </div>
      </article>
    </div>
  );
};
