/* Choque de Leyendas · engine/moves (generado a partir del index.html monolítico v1.4.0) */

/* golpes desde src/content/moves.json */
export const MV = structuredClone(moveData);
export const SET = {
  calm: !!(
    typeof window !== 'undefined' &&
    window.matchMedia &&
    matchMedia('(prefers-reduced-motion: reduce)').matches
  ),
  haptic: true,
};
export const saveSet = () => {
  try {
    localStorage.setItem('cdl_a11y', JSON.stringify(SET));
  } catch (e) {}
};
export function buzz(ms) {
  if (SET.haptic && document.body.classList.contains('touch') && navigator.vibrate)
    try {
      navigator.vibrate(ms);
    } catch (e) {}
}
export const APP_VERSION = typeof __APP_VERSION__ !== 'undefined' ? __APP_VERSION__ : 'dev';
import { moveData } from '../content/index.js';

export function init() {
  try {
    Object.assign(SET, JSON.parse(localStorage.getItem('cdl_a11y') || '{}'));
  } catch (e) {}
}
