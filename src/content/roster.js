/* Choque de Leyendas · content/roster (generado a partir del index.html monolítico v1.4.0) */
import { hex } from '../engine/constants.js';
import { characterData } from './index.js';
import { mats } from '../render/human.js';

export const EXTRA = [
  '#f4f0e6',
  '#141018',
  '#3a1414',
  '#1a0f08',
  '#e8e0d0',
  '#ff8a2a',
  '#ffd25a',
  '#2a0806',
  '#5a2a2a',
  '#fff8e8',
  '#1a0a04',
  '#3a5a1a',
  '#c0392b',
  '#f2efe6',
  '#d9c39a',
  '#c9d3de',
  '#e8e2d0',
  '#bff4ff',
  '#fff8d0',
  '#3a1a08',
  '#000000',
  '#ffffff',
];
/* personajes desde src/content/characters/*.json (copia profunda: el motor añade campos derivados) */
export const CH = characterData.map((c) => structuredClone(c));
/* historias por nombre de personaje (modo historia) */
export const STORY = Object.fromEntries(CH.map((c) => [c.name, c.story]));

export function init() {
  for (const c of CH) {
    c.hum = 1;
    c.ol = '#0a0610';
    c.M = mats(c.look);
    const g = c.M;
    c.body = Object.values(g)[0][0];
    c.mid = Object.values(g)[0][2];
    c.dk = Object.values(g)[0][1];
    c.dk2 = Object.values(g)[0][3];
    c.hi = '#ffffff';
    c.teeth = '#fff';
    c.eye = '#fff';
    c.pal = [c.ol, ...Object.values(g).flat(), ...EXTRA, c.glow, c.vein].map(hex);
    c.qc = new Map();
  }
}
