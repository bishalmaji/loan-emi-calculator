# Loan EMI Calculator

A loan EMI calculator built with React, TypeScript and Vite. Enter the loan amount, interest rate and tenure to get the monthly EMI, total interest and total payment.

## Live demo

https://loan-emi-calculator.emi-calculator.workers.dev/

## Screenshot

![Loan EMI Calculator](emi_calculator.png)

## Getting started

```bash
npm install
npm run dev
```

## Scripts

- `npm run dev` starts the dev server
- `npm run build` creates the production build

## Formula

```
r = annualRate / 12 / 100
n = tenure in months

EMI = P * r * (1 + r)^n / ((1 + r)^n - 1)    (if r = 0, EMI = P / n)
Total payment  = EMI * n
Total interest = Total payment - P
```