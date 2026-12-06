import React from 'react';
import { ErrorMessage } from './ErrorMessage';

interface ParameterFieldProps {
  inputId: string;
  sliderId: string;
  errorId: string;
  label: string;
  labelSubDesktop?: string;
  labelSubMobile?: string;
  prefix?: string;
  suffix?: string;
  inputValue: string;
  inputMode?: 'numeric' | 'decimal';
  inputAriaLabel: string;
  onInputChange: (value: string) => void;
  onInputBlur: () => void;
  sliderValue: number;
  sliderMin: number;
  sliderMax: number;
  sliderStep: number;
  sliderAriaLabel: string;
  sliderAriaValueText?: string;
  onSliderChange: (value: number) => void;
  fillPct: number;
  minLabel: string;
  maxLabel: string;
  error: string | null;
}

export const ParameterField: React.FC<ParameterFieldProps> = ({
  inputId,
  sliderId,
  errorId,
  label,
  labelSubDesktop,
  labelSubMobile,
  prefix,
  suffix,
  inputValue,
  inputMode = 'decimal',
  inputAriaLabel,
  onInputChange,
  onInputBlur,
  sliderValue,
  sliderMin,
  sliderMax,
  sliderStep,
  sliderAriaLabel,
  sliderAriaValueText,
  onSliderChange,
  fillPct,
  minLabel,
  maxLabel,
  error,
}) => {
  const hasError = Boolean(error);

  return (
    <div className="emi-field">
      <div className="emi-field-row">
        <label htmlFor={inputId} className="emi-field-label">
          {label}
          {labelSubDesktop && (
            <>
              {' '}
              <span className="emi-field-sub-desktop">{labelSubDesktop}</span>
            </>
          )}
          {labelSubMobile && (
            <span className="emi-field-sub-mobile">{labelSubMobile}</span>
          )}
        </label>

        <div className={`emi-input-box${hasError ? ' emi-input-box--error' : ''}`}>
          {prefix && (
            <span aria-hidden="true" className="emi-input-affix">
              {prefix}
            </span>
          )}
          <input
            id={inputId}
            type="text"
            inputMode={inputMode}
            value={inputValue}
            aria-label={inputAriaLabel}
            aria-invalid={hasError}
            aria-describedby={hasError ? errorId : undefined}
            className="emi-text-input"
            onChange={(e) => onInputChange(e.target.value)}
            onBlur={onInputBlur}
          />
          {suffix && (
            <span aria-hidden="true" className="emi-input-affix">
              {suffix}
            </span>
          )}
        </div>
      </div>

      <div className="emi-slider-group">
        <input
          id={sliderId}
          type="range"
          min={sliderMin}
          max={sliderMax}
          step={sliderStep}
          value={sliderValue}
          aria-label={sliderAriaLabel}
          aria-valuetext={sliderAriaValueText}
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
