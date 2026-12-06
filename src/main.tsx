import React from 'react';
import ReactDOM from 'react-dom/client';
import { EmiCalculator } from './components/EmiCalculator';
import { ensureFontsLoaded } from './styles/injectFonts';
import tokensCss from './styles/tokens.css?inline';
import calculatorCss from './styles/calculator.css?inline';

ensureFontsLoaded();

const rootEl = document.getElementById('root');
if (rootEl) {
 
  const host = document.createElement('div');
  host.style.display = 'block';
  host.style.width = '100%';
  rootEl.appendChild(host);

  const shadow = host.attachShadow({ mode: 'open' });
  const style = document.createElement('style');
  style.textContent = `${tokensCss}\n${calculatorCss}`;
  shadow.appendChild(style);

  const mountPoint = document.createElement('div');
  shadow.appendChild(mountPoint);

  ReactDOM.createRoot(mountPoint).render(
    <React.StrictMode>
      <EmiCalculator />
    </React.StrictMode>
  );
}
