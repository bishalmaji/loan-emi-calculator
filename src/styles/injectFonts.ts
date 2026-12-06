import fontCss from './fonts.css?inline';

const FONT_STYLE_ATTR = 'data-emi-manrope-fonts';

export function ensureFontsLoaded(): void {
  if (typeof document === 'undefined') return;
  if (document.head.querySelector(`style[${FONT_STYLE_ATTR}]`)) return;

  const style = document.createElement('style');
  style.setAttribute(FONT_STYLE_ATTR, 'true');
  style.textContent = fontCss;
  document.head.appendChild(style);
}
