/* Choque de Leyendas · engine/pose-target (generado a partir del index.html monolítico v1.4.0) */
import { BASE, PS } from './poses.js';

export function tgt(f) {
  const s = f.st,
    P = (k) => ({ ...BASE, ...PS[k] });
  let p;
  const back = f.face > 0 ? f.inp.l : f.inp.r;
  if (s === 'idle') {
    p = { ...BASE, ...(f.c.idleMod || {}) };
    p.lean += 2 * Math.sin(f.t * 0.07);
    p.fa2 += 6 * Math.sin(f.t * 0.07);
  } else if (s === 'walk') {
    p = { ...BASE };
    const ph = f.t * 0.22;
    p.fl1 = 20 * Math.sin(ph) + 5;
    p.bl1 = -20 * Math.sin(ph) - 5;
    p.fl2 = -12 - 28 * Math.max(0, Math.cos(ph));
    p.bl2 = -12 - 28 * Math.max(0, -Math.cos(ph));
    p.lean = f.wd < 0 ? 2 : 12;
  } else if (s === 'crouch') p = P(back ? 'cblock' : 'crouch');
  else if (s === 'jump') {
    p = P('jump');
    if (f.vy > 4) {
      p.fl2 = -50;
      p.bl2 = -40;
    }
  } else if (s === 'attack') {
    const m = f.mv;
    p = P(m.pose);
    if (m.id === 'S' && f.c.pj && f.c.pj.k === 'arrow') p.bowDraw = f.t < m.s ? f.t / m.s : 0;
    if (m.ext) {
      const t = f.t,
        e = t <= m.s ? (t / m.s) * 0.15 : t <= m.s + m.a ? 1 : Math.max(0, 1 - (t - m.s - m.a) / (m.r * 0.6));
      p.ext = m.ext * e;
      if (m.maw) p.maw = e;
    }
  } else if (s === 'intro') {
    const c = f.c;
    p = f.t < 40 ? P(c.intro === 'drop' ? 'jump' : 'crouch') : P('win');
    if (c.name === 'MUSASHI' && f.t >= 40) p = P('block');
    if (c.name === 'ROBIN HOOD' && f.t >= 40) {
      p = P('punch');
      p.bowDraw = 1;
    }
  } else if (s === 'hit' || s === 'thrown') p = P('hit');
  else if (s === 'dash') p = P(f.dsh > 0 ? 'dash' : 'hit');
  else if (s === 'throw') {
    p = P('punch');
    p.fa1 = 70;
    p.fa2 = 25;
    p.ba1 = 60;
    p.ba2 = 40;
    if (f.t > 14) {
      p.lean = -20;
      p.fa1 = 150;
    }
  } else if (s === 'bstun') p = P(f.bLow ? 'cblock' : 'block');
  else if (s === 'knock') p = P('knock');
  else if (s === 'down' || s === 'ko') p = P('down');
  else if (s === 'getup') p = P('crouch');
  else if (s === 'win') {
    p = P('win');
    p.fa1 += 8 * Math.sin(f.t * 0.15);
  } else p = { ...BASE };
  return p;
}
export function lerpPose(f) {
  const t = tgt(f),
    k = f.st === 'attack' ? 0.5 : f.st === 'knock' || f.st === 'hit' ? 0.45 : 0.25;
  for (const q in t) if (q !== 'bowDraw') f.pose[q] += (t[q] - f.pose[q]) * k;
  f.pose.ext = t.ext;
  f.pose.maw = t.maw;
  f.pose.bowDraw = t.bowDraw || 0;
}
