/* Choque de Leyendas · modes/training (generado a partir del index.html monolítico v1.4.0) */
import { CH } from '../content/roster.js';
import { ai } from '../engine/ai.js';
import { GY, LW, SX, SY } from '../engine/constants.js';
import { startMatch } from '../engine/game.js';
import { FT, G } from '../engine/state.js';
import { homeOf } from './story.js';
import { ctx } from '../render/canvas.js';
import { tx } from '../render/scene.js';

export const BEH = ['PARADO', 'AGACHADO', 'SALTA', 'BLOQUEA', 'CPU'];
export function trainStart() {
  const ci = G.pk[0][0];
  G.dummy = G.dummy != null && G.dummy !== ci ? G.dummy : (ci + 1) % CH.length;
  G.tr = Object.assign({ beh: 0, hb: 1, meter: 1 }, G.tr || {}, { dmg: 0, last: 0, hits: 0, max: 0 });
  G.stage = homeOf(CH[ci]);
  startMatch();
  G.ban = { t: 'ENTRENAMIENTO', l: 70, c: '#9dff5e' };
}
export function dummyIn(b, a) {
  const k = BEH[G.tr.beh];
  if (k === 'CPU') return ai(b, a);
  const I = { pr: {} };
  if (k === 'AGACHADO') I.d = 1;
  else if (k === 'SALTA') {
    if (FT % 50 === 0) {
      I.u = 1;
      I.pr.u = 1;
    }
  } else if (k === 'BLOQUEA') {
    const away = a.x < b.x ? 'r' : 'l';
    I[away] = 1;
    if ((a.st === 'attack' && a.mv && a.mv.h === 'low') || G.proj.some((p) => p.o === a && p.k === 'spike')) I.d = 1;
  }
  return I;
}
export function stepTrain() {
  if (G.sub !== 'train' || !G.tr) return;
  G.timer = 99;
  if (G.tr.meter) G.tm[0].meter = 300;
  for (const f of G.f) {
    if (f.neutral() && f.hp < f.c.hp) {
      f.calm = (f.calm || 0) + 1;
      if (f.calm > 45) {
        f.hp = f.c.hp;
        f.red = 0;
      }
    } else f.calm = 0;
  }
}
export function drawHitboxes() {
  if (G.sub !== 'train' || !G.tr || !G.tr.hb) return;
  ctx.lineWidth = 1;
  for (const f of [...G.f, ...G.as.map((s) => s.f)]) {
    const hh = f.st === 'crouch' || (f.st === 'bstun' && f.bLow) ? 95 : f.st === 'knock' ? 80 : 165;
    ctx.strokeStyle = 'rgba(80,255,140,.9)';
    ctx.fillStyle = 'rgba(80,255,140,.12)';
    const x0 = SX(f.x - 30),
      x1 = SX(f.x + 30),
      y0 = SY(GY - f.y - hh),
      y1 = SY(GY - f.y);
    ctx.fillRect(x0, y0, x1 - x0, y1 - y0);
    ctx.strokeRect(x0 + 0.5, y0 + 0.5, x1 - x0 - 1, y1 - y0 - 1);
    const m = f.mv;
    if (f.st === 'attack' && m && m.dmg) {
      const on = f.t > m.s && f.t <= m.s + m.a,
        a0 = f.x + f.face * m.x0,
        a1 = f.x + f.face * m.x1,
        L = SX(Math.min(a0, a1)),
        R = SX(Math.max(a0, a1)),
        T = SY(GY - f.y - m.yT),
        B = SY(GY - f.y - m.yB);
      ctx.strokeStyle = on ? 'rgba(255,60,60,1)' : 'rgba(255,160,60,.5)';
      ctx.fillStyle = on ? 'rgba(255,60,60,.25)' : 'rgba(0,0,0,0)';
      ctx.fillRect(L, T, R - L, B - T);
      ctx.strokeRect(L + 0.5, T + 0.5, R - L - 1, B - T - 1);
    }
  }
}
export function drawTrainHud() {
  if (G.sub !== 'train' || !G.tr) return;
  const r = G.tr,
    y = 46;
  ctx.fillStyle = 'rgba(0,0,0,.6)';
  ctx.fillRect(LW / 2 - 70, y, 140, 34);
  tx('DAÑO ' + Math.round(r.dmg) + '  ÚLTIMO ' + Math.round(r.last), LW / 2, y + 3, 8, '#fff');
  tx('COMBO ' + r.hits + '  MÁX ' + Math.round(r.max), LW / 2, y + 13, 8, '#ffcf4a');
  tx('MUÑECO: ' + BEH[r.beh], LW / 2, y + 23, 8, '#9dff5e');
}
