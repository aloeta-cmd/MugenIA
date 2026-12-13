/* Choque de Leyendas · engine/constants (generado a partir del index.html monolítico v1.4.0) */
import { G } from './state.js';

export const W = 960,
  GY = 470,
  SW = 1100,
  D = Math.PI / 180;
export const LW = 384,
  LH = 216,
  VW = 576,
  K = LW / VW,
  GYS = 190;
export const PF = '"Press Start 2P", monospace';
export const SX = (wx) => Math.round((wx - G.cam) * K),
  SY = (wy) => Math.round(GYS + (wy - GY) * K);
export function hex(h) {
  const n = parseInt(h.slice(1), 16);
  return [n >> 16, (n >> 8) & 255, n & 255];
}
