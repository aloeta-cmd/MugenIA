/* Choque de Leyendas · engine/ai (generado a partir del index.html monolítico v1.4.0) */
import { FT, G } from './state.js';
import { bench } from './teams.js';
import { BTN } from '../input/input.js';

export function ai(f, o) {
  const A = f.ai,
    I = {},
    F = f.face,
    fw = F > 0 ? 'r' : 'l',
    bk = F > 0 ? 'l' : 'r',
    dist = Math.abs(o.x - f.x),
    lv = G.lvl;
  const threat =
    (o.st === 'attack' && o.mv && o.t <= o.mv.s + o.mv.a && dist < (o.mv.x1 || 200) + 60) ||
    G.proj.some((p) => p.o.i === o.i && Math.abs(p.x - f.x) < 230);
  if (threat && !A.th) {
    A.th = 1;
    if (Math.random() < 0.28 + lv * 0.2) {
      A.plan = 'block';
      A.t = 18;
      A.f = 0;
      A.low = (o.mv && o.mv.h === 'low') || G.proj.some((p) => p.o.i === o.i && p.k === 'spike');
    }
  }
  if (!threat) A.th = 0;
  /* antiaéreo: si el rival cae encima, sube con el gancho (↗ ↓ ↘ + P) */
  if (o.air && o.vy < 4 && dist < 190 && dist > 20 && f.neutral()) {
    if (!A.aa) {
      A.aa = 1;
      if (Math.random() < 0.08 + lv * 0.3) {
        A.plan = 'seq';
        A.seq = [
          [1, 'f'],
          [2, 'd'],
          [3, 'd,f,p'],
        ];
        A.t = 30;
        A.f = 0;
      }
    }
  } else if (!o.air) A.aa = 0;
  if (A.t <= 0) {
    A.f = 0;
    const r = Math.random(),
      sp = f.c.sp,
      rng = sp === 'spit' || sp === 'spike';
    if (f.meter >= 100 && dist < 330 && r < 0.3) {
      A.plan = 'seq';
      A.seq = [[1, 'x']];
      A.t = 20;
    } else if (dist < 80 && o.neutral() && r < 0.08 + lv * 0.07) {
      A.plan = 'seq';
      A.seq = [[1, 'p,k']];
      A.t = 30;
    } else if (dist < 125 && o.st === 'crouch' && r < 0.1 + lv * 0.12) {
      A.plan = 'seq';
      A.seq = [
        [1, 'd'],
        [2, 'd,b'],
        [3, 'b,k'],
      ];
      A.t = 36;
    } else if (dist > 260 && r < 0.12 + lv * 0.1) {
      A.plan = 'seq';
      A.seq = [
        [1, 'f'],
        [3, 'f'],
      ];
      A.t = 22;
    } else if (f.c.sp === 'grab' && dist < 100 && o.neutral() && r < 0.3 + lv * 0.1) {
      A.plan = 'seq';
      A.seq = [[1, 's']];
      A.t = 34;
    } else if (dist < 125) {
      if (r < 0.3) {
        A.plan = 'seq';
        A.seq = [
          [1, 'p'],
          [10, 'k'],
          [26, 's'],
        ];
        A.t = 50;
      } else if (r < 0.48) {
        A.plan = 'seq';
        A.seq = [
          [1, 'p'],
          [10, 'ls'],
        ];
        A.t = 30;
      } else if (r < 0.62) {
        A.plan = 'seq';
        A.seq = [[1, 'ck']];
        A.t = 30;
      } else if (r < 0.72) {
        A.plan = 'seq';
        A.seq = [[1, 'k']];
        A.t = 24;
      } else if (r < 0.85) {
        A.plan = 'back';
        A.t = 14;
      } else {
        A.plan = 'block';
        A.low = Math.random() < 0.5;
        A.t = 16;
      }
    } else if (dist < 300) {
      if ((rng && r < 0.3) || (sp === 'lash' && dist < 255 && r < 0.35) || (sp === 'dash' && r < 0.2)) {
        A.plan = 'seq';
        A.seq = [[1, 's']];
        A.t = 34;
      } else if (r < 0.22) {
        A.plan = 'jump';
        A.t = 40;
      } else {
        A.plan = 'appr';
        A.t = 12 + Math.random() * 20;
      }
    } else {
      if (rng && r < 0.35) {
        A.plan = 'seq';
        A.seq = [[1, 's']];
        A.t = 34;
      } else {
        A.plan = 'appr';
        A.t = 20;
      }
    }
    A.t += Math.round(Math.max(0, 1.2 - lv * 0.45) * 16 * Math.random());
  }
  A.t--;
  A.f++;
  if (A.plan === 'appr') I[fw] = 1;
  else if (A.plan === 'back') I[bk] = 1;
  else if (A.plan === 'block') {
    I[bk] = 1;
    I.d = A.low;
  } else if (A.plan === 'jump') {
    if (A.f < 3) {
      I.u = 1;
      I[fw] = 1;
    }
  } else if (A.plan === 'seq')
    for (const [fr, b] of A.seq)
      if (fr === A.f)
        for (const q of b.split(',')) {
          if (q === 'ck') {
            I.d = 1;
            I.k = 1;
          } else if (q === 'ls') {
            I.d = 1;
            I.s = 1;
          } else if (q === 'f') I[fw] = 1;
          else if (q === 'b') I[bk] = 1;
          else I[q] = 1;
        }
  if (f.st === 'attack' && f.mv && f.mv.id === 'L' && f.mv.hit) I.u = 1;
  if ((f.st === 'jump' || (f.st === 'attack' && f.mv && f.mv.air)) && dist < 150) {
    if (o.launched) {
      const ph = (FT >> 2) % 3;
      if (ph === 0) I.p = 1;
      else if (ph === 2 && f.ai.ac++ % 3 === 2) I.k = 1;
    } else if (f.vy < 2 && Math.random() < 0.3) I.k = 1;
  }
  if (f.st === 'attack' && f.mv && f.mv.id === 'X' && f.t > f.mv.s + f.mv.a && f.meter >= 100 && Math.random() < 0.08)
    I.x = 1;
  if (f.st === 'thrown' && f.t === 3 && Math.random() < 0.1 + lv * 0.3) {
    I.p = 1;
    I.k = 1;
  }
  if (f.tm && f.tm.asCd <= 0 && dist > 140 && Math.random() < 0.01 * (0.5 + lv)) I.a = 1;
  if (f.hp < f.c.hp * 0.3 && bench(f.tm) && Math.random() < 0.006) I.t = 1;
  const pr = {};
  for (const b of BTN) pr[b] = !!I[b] && !f.aiPrev[b];
  f.aiPrev = { ...I };
  I.pr = pr;
  return I;
}
