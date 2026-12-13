/* Choque de Leyendas · audio/music (generado a partir del index.html monolítico v1.4.0) */
import { AC, BUS, env, nz, osc } from './sfx.js';
import { G } from '../engine/state.js';
import { scaleData, trackData } from '../content/index.js';

/* escalas y temas desde src/content/scales.json y src/content/music/*.json */
export const SC = scaleData;
export const _ = null;
export const TRACKS = trackData;
export const MUS = { cur: null, want: null, step: 0, next: 0, iv: 0 };
export const mtof = (m) => 440 * Math.pow(2, (m - 69) / 12);
export function deg(tr, d, oct) {
  const s = SC[tr.sc],
    n = s.length,
    o = Math.floor(d / n),
    i = ((d % n) + n) % n;
  return tr.root + s[i] + 12 * (o + (oct || 0));
}
export function playStep(tr, st, t) {
  const O = BUS.mus,
    sd = 60 / tr.bpm / 4,
    bar = Math.floor(st / 16) % tr.prog.length,
    ch = tr.prog[bar],
    i = st % 16;
  const b = tr.bass[i];
  if (b != null) {
    const f = mtof(deg(tr, ch + b, 0));
    const o = AC.createOscillator(),
      fl = AC.createBiquadFilter(),
      g = AC.createGain();
    o.type = 'sawtooth';
    o.frequency.value = f;
    fl.type = 'lowpass';
    fl.frequency.setValueAtTime(900, t);
    fl.frequency.exponentialRampToValueAtTime(180, t + sd * 1.8);
    env(g, t, 0.005, 0.2, sd * 1.8);
    o.connect(fl);
    fl.connect(g);
    g.connect(O);
    o.start(t);
    o.stop(t + sd * 2);
  }
  if (i % 4 === 0) {
    for (const k of [0, 2, 4]) {
      const f = mtof(deg(tr, ch + k, 1));
      osc('triangle', f, f, t, sd * 3.5, 0.025, O, 0.02);
    }
  }
  const m = tr.mel[st % tr.mel.length];
  if (m != null) {
    const f = mtof(deg(tr, m, 2));
    const o = AC.createOscillator(),
      o2 = AC.createOscillator(),
      g = AC.createGain();
    o.type = 'square';
    o2.type = 'triangle';
    o.frequency.value = f;
    o2.frequency.value = f * 1.005;
    env(g, t, 0.01, 0.055, sd * 2.4);
    o.connect(g);
    o2.connect(g);
    g.connect(O);
    g.connect(BUS.dl);
    o.start(t);
    o2.start(t);
    o.stop(t + sd * 2.6);
    o2.stop(t + sd * 2.6);
  }
  const d = tr.dr[i],
    h = tr.hat[i];
  if (d === 'k') {
    osc('sine', 150, 42, t, 0.22, 0.55, O);
  } else if (d === 's') {
    nz('bandpass', 1900, 900, 1, t, 0.14, 0.32, O);
    osc('triangle', 190, 150, t, 0.08, 0.15, O);
  }
  if (h === 'h' || (G.intense && i % 2 === 1)) nz('highpass', 7500, 6000, 1, t, 0.035, 0.09, O);
}
export function musicTick() {
  if (!AC || AC.state !== 'running' || !BUS) return;
  const w = MUS.want;
  if (w !== MUS.cur) {
    MUS.cur = w;
    MUS.step = 0;
    MUS.next = AC.currentTime + 0.05;
  }
  if (!MUS.cur) return;
  const tr = TRACKS[MUS.cur];
  const sd = 60 / (tr.bpm * (G.intense && !tr.once ? 1.06 : 1)) / 4;
  while (MUS.next < AC.currentTime + 0.15) {
    if (tr.once && MUS.step >= tr.mel.length) {
      MUS.cur = MUS.want = null;
      break;
    }
    playStep(tr, MUS.step, MUS.next);
    MUS.step++;
    MUS.next += sd;
  }
}

export function init() {
  setInterval(musicTick, 30);
}
