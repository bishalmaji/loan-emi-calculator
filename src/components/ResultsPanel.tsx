import React from 'react';
import type { EmiResult } from '../core/calculateEmi';
import { formatCurrency } from '../core/format';

interface ResultsPanelProps {
  result: EmiResult | null;
  currency: string;
  instanceId: string;
}

const CIRCUMFERENCE = 2 * Math.PI * 60;

export const ResultsPanel: React.FC<ResultsPanelProps> = ({
  result,
  currency,
  instanceId,
}) => {
  const principalGradId = `emi-grad-principal-${instanceId}`;
  const interestGradId = `emi-grad-interest-${instanceId}`;

  const isValid = result !== null;
  const principalArc = isValid ? result.principalRatio * CIRCUMFERENCE : 0;
  const principalPctText = isValid
    ? `${(result.principalRatio * 100).toFixed(1)}%`
    : '—';

  return (
    <section
      aria-label="Loan calculation results"
      className="emi-results-panel"
    >
      <div className="emi-hero">
        <span className="emi-hero-label">Monthly EMI</span>
        <p
          className={`emi-hero-value${
            !isValid ? ' emi-hero-value--placeholder' : ''
          }`}
        >
          {isValid ? formatCurrency(result.emi, currency) : '—'}
        </p>
      </div>

      <div className="emi-chart-section">
        <div className="emi-donut-wrap">
          <svg
            viewBox="0 0 160 160"
            className="emi-donut-svg"
            role="img"
            aria-label={
              isValid
                ? `Principal ${principalPctText} and Interest ${(100 - result.principalRatio * 100).toFixed(1)}% breakdown chart`
                : 'Principal and interest breakdown chart unavailable'
            }
          >
            <defs>
              <linearGradient id={principalGradId} x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#FFF6E5" />
                <stop offset="45%" stopColor="#F4D9A0" />
                <stop offset="100%" stopColor="#C1A873" />
              </linearGradient>
              <linearGradient id={interestGradId} x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#ED9748" />
                <stop offset="100%" stopColor="#C8792C" />
              </linearGradient>
            </defs>

            <circle cx="80" cy="80" r="71" fill="none" stroke="#3F2D1A" strokeWidth="1" />
            <circle cx="80" cy="80" r="49" fill="none" stroke="#3F2D1A" strokeWidth="1" />
            <circle cx="80" cy="80" r="60" fill="none" stroke="#1F1610" strokeWidth="20" />

            {isValid && (
              <>
                <circle
                  cx="80"
                  cy="80"
                  r="60"
                  fill="none"
                  stroke={`url(#${interestGradId})`}
                  strokeWidth="20"
                  strokeDasharray={`${CIRCUMFERENCE.toFixed(2)} ${CIRCUMFERENCE.toFixed(2)}`}
                  strokeDashoffset="0"
                />
                <circle
                  cx="80"
                  cy="80"
                  r="60"
                  fill="none"
                  stroke={`url(#${principalGradId})`}
                  strokeWidth="20"
                  strokeDasharray={`${principalArc.toFixed(2)} ${CIRCUMFERENCE.toFixed(2)}`}
                  strokeDashoffset="0"
                />
              </>
            )}
          </svg>

          <div className="emi-donut-center">
            <span className="emi-donut-center-label">Principal</span>
            <span className="emi-donut-center-pct">{principalPctText}</span>
          </div>
        </div>

        <div className="emi-legend">
          <div className="emi-legend-item">
            <span className="emi-dot emi-dot--lg emi-dot--gold" aria-hidden="true" />
            <span>Principal</span>
          </div>
          <div className="emi-legend-item">
            <span className="emi-dot emi-dot--lg emi-dot--amber" aria-hidden="true" />
            <span>Interest</span>
          </div>
        </div>
      </div>

      <dl className="emi-breakdown">
        <div className="emi-breakdown-row">
          <dt className="emi-breakdown-term">
            <span className="emi-dot emi-dot--sm emi-dot--gold" aria-hidden="true" />
            Principal
          </dt>
          <dd className="emi-breakdown-val">
            {isValid ? formatCurrency(result.principal, currency) : '—'}
          </dd>
        </div>

        <div className="emi-breakdown-row">
          <dt className="emi-breakdown-term">
            <span className="emi-dot emi-dot--sm emi-dot--amber" aria-hidden="true" />
            Total Interest
          </dt>
          <dd className="emi-breakdown-val">
            {isValid ? formatCurrency(result.totalInterest, currency) : '—'}
          </dd>
        </div>

        <div className="emi-total-row">
          <dt className="emi-total-term">Total Payment</dt>
          <dd className="emi-total-val">
            {isValid ? formatCurrency(result.totalPayment, currency) : '—'}
          </dd>
        </div>
      </dl>
    </section>
  );
};
