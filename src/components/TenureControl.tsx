import React, { useRef } from 'react';
import {
  MAX_TENURE_MONTHS,
  MAX_TENURE_YEARS,
  MIN_TENURE_MONTHS,
  type TenureUnit,
} from '../core/calculateEmi';
import { ErrorMessage } from './ErrorMessage';

interface TenureControlProps {
  inputId: string;
  sliderId: string;
  errorId: string;
  unit: TenureUnit;
  months: number;
  inputValue: string;
  onInputChange: (value: string) => void;
  onInputBlur: () => void;
  onUnitChange: (unit: TenureUnit) => void;
  onSliderChange: (sliderVal: number) => void;
  error: string | null;
}

export const TenureControl: React.FC<TenureControlProps> = ({
  inputId,
  sliderId,
  errorId,
  unit,
  months,
  inputValue,
  onInputChange,
  onInputBlur,
  onUnitChange,
  onSliderChange,
  error,
}) => {
  const yearsBtnRef = useRef<HTMLButtonElement>(null);
  const monthsBtnRef = useRef<HTMLButtonElement>(null);

  const hasError = Boolean(error);

  const sliderMin = unit === 'years' ? 1 : MIN_TENURE_MONTHS;
  const sliderMax = unit === 'years' ? MAX_TENURE_YEARS : MAX_TENURE_MONTHS;
  const sliderValue =
    unit === 'years'
      ? Math.min(MAX_TENURE_YEARS, Math.max(1, Math.round(months / 12)))
      : Math.min(MAX_TENURE_MONTHS, Math.max(MIN_TENURE_MONTHS, months));

  const fillPct = ((sliderValue - sliderMin) / (sliderMax - sliderMin)) * 100;

  const minLabel = unit === 'years' ? '1 Year' : '1 Month';
  const maxLabel = unit === 'years' ? '30 Years' : '360 Months';

  const handleRadioKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>) => {
    if (
      e.key === 'ArrowRight' ||
      e.key === 'ArrowDown' ||
      e.key === 'ArrowLeft' ||
      e.key === 'ArrowUp'
    ) {
      e.preventDefault();
      const nextUnit: TenureUnit = unit === 'years' ? 'months' : 'years';
      onUnitChange(nextUnit);
      if (nextUnit === 'years') {
        yearsBtnRef.current?.focus();
      } else {
        monthsBtnRef.current?.focus();
      }
    }
  };

  return (
    <div className="emi-field">
      <div className="emi-field-row">
        <label htmlFor={inputId} className="emi-field-label">
          Tenure
        </label>

        <div className="emi-tenure-controls">
          <div
            className={`emi-input-box emi-input-box--compact${
              hasError ? ' emi-input-box--error' : ''
            }`}
          >
            <input
              id={inputId}
              type="text"
              inputMode={unit === 'years' ? 'decimal' : 'numeric'}
              value={inputValue}
              aria-label={`Loan tenure in ${unit}`}
              aria-invalid={hasError}
              aria-describedby={hasError ? errorId : undefined}
              className="emi-text-input"
              onChange={(e) => onInputChange(e.target.value)}
              onBlur={onInputBlur}
            />
          </div>

          <div
            role="radiogroup"
            aria-label="Tenure unit"
            className="emi-radiogroup"
          >
            <button
              ref={yearsBtnRef}
              type="button"
              role="radio"
              aria-checked={unit === 'years'}
              tabIndex={unit === 'years' ? 0 : -1}
              className="emi-radio-btn"
              onClick={() => onUnitChange('years')}
              onKeyDown={handleRadioKeyDown}
            >
              Years
            </button>
            <button
              ref={monthsBtnRef}
              type="button"
              role="radio"
              aria-checked={unit === 'months'}
              tabIndex={unit === 'months' ? 0 : -1}
              className="emi-radio-btn"
              onClick={() => onUnitChange('months')}
              onKeyDown={handleRadioKeyDown}
            >
              Months
            </button>
          </div>
        </div>
      </div>

      <div className="emi-slider-group">
        <input
          id={sliderId}
          type="range"
          min={sliderMin}
          max={sliderMax}
          step={1}
          value={sliderValue}
          aria-label={`Tenure slider in ${unit}`}
          aria-valuetext={
            unit === 'years'
              ? `${Number((months / 12).toFixed(2))} years`
              : `${months} months`
          }
          className="emi-range"
          style={{ '--fill-pct': `${fillPct.toFixed(2)}%` } as React.CSSProperties}
          onChange={(e) => onSliderChange(Number(e.target.value))}
        />
        <div className="emi-slider-bounds">
          <span className="emi-bound-label">{minLabel}</span>
          <span className="emi-bound-label">{maxLabel}</span>
        </div>
      </div>

      <ErrorMessage id={errorId} message={error} />
    </div>
  );
};
