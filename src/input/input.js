/* Choque de Leyendas · input/input (generado a partir del index.html monolítico v1.4.0) */
import { au } from '../audio/sfx.js';
import { togglePause } from '../engine/game.js';
import { G } from '../engine/state.js';

export const MAP = [
  { l: 'KeyA', r: 'KeyD', u: 'KeyW', d: 'KeyS', p: 'KeyF', k: 'KeyG', s: 'KeyH', x: 'KeyR', a: 'KeyE', t: 'KeyQ' },
  {
    l: 'ArrowLeft',
    r: 'ArrowRight',
    u: 'ArrowUp',
    d: 'ArrowDown',
    p: 'KeyI',
    k: 'KeyO',
    s: 'KeyP',
    x: 'KeyU',
    a: 'KeyK',
    t: 'KeyL',
  },
];
export const BTN = ['l', 'r', 'u', 'd', 'p', 'k', 's', 'x', 'a', 't'];
export const keys = {},
  touch = {};
export let last = [{}, {}];
export const GK = new Set([...Object.values(MAP[0]), ...Object.values(MAP[1]), 'Space', 'Enter', 'Escape']);
export const PADB = { p: [0], k: [1], s: [2], x: [3, 7], a: [4], t: [5], g: [6] },
  padStart = [false, false];
export function readGamepads() {
  const out = [{}, {}];
  let gs = [];
  try {
    gs = [...(navigator.getGamepads ? navigator.getGamepads() : [])].filter((g) => g && g.connected);
  } catch (e) {}
  gs.slice(0, 2).forEach((g, i) => {
    const B = (k) => !!(g.buttons[k] && g.buttons[k].pressed),
      ax = g.axes || [],
      h = out[i];
    h.l = B(14) || ax[0] < -0.5;
    h.r = B(15) || ax[0] > 0.5;
    h.u = B(12) || ax[1] < -0.6;
    h.d = B(13) || ax[1] > 0.5;
    for (const b in PADB)
      if (PADB[b].some(B)) {
        if (b === 'g') {
          h.p = h.k = true;
        } else h[b] = true;
      }
    const st = B(9);
    if (st && !padStart[i]) {
      au();
      togglePause();
    }
    padStart[i] = st;
    if (B(0) && G.scr !== 'fight') h.enter = true;
  });
  return out;
}
export function readPads() {
  const gp = readGamepads();
  const o = [0, 1].map((i) => {
    const h = {};
    for (const b of BTN) h[b] = !!keys[MAP[i][b]] || (i === 0 && !!touch[b]) || !!gp[i][b];
    if (i === 0 && (keys.Enter || keys.Space)) h.p = true;
    return h;
  });
  o.forEach((h, i) => {
    h.pr = {};
    for (const b of BTN) h.pr[b] = h[b] && !last[i][b];
  });
  last = o.map((h) => ({ ...h }));
  return o;
}
export const EMPTY = { pr: {} };

export function init() {
  addEventListener('keydown', (e) => {
    if (GK.has(e.code)) e.preventDefault();
    au();
    if (e.code === 'Escape' && !e.repeat) togglePause();
    keys[e.code] = true;
  });
  addEventListener('keyup', (e) => {
    keys[e.code] = false;
  });
  addEventListener('blur', () => {
    for (const k in keys) keys[k] = false;
    for (const k in touch) touch[k] = false;
  });
}
