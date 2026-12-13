/* Choque de Leyendas · ui/vs (generado a partir del index.html monolítico v1.4.0) */
import { CH } from '../content/roster.js';

import { LH, LW } from '../engine/constants.js';
import { rivals } from '../engine/game.js';
import { SET } from '../engine/moves.js';
import { G } from '../engine/state.js';
import { ctx } from '../render/canvas.js';
import { grad, tx } from '../render/scene.js';
import { stg } from '../stages/index.js';
import { panel, portrait, short } from './portrait.js';

export function drawVs() {
  const t = G.vsT,
    t1 = G.pk[0],
    t2 = rivals(),
    sl = Math.min(1, t / 16),
    e = 1 - Math.pow(1 - sl, 3),
    hit = t >= 16 && t < 22;
  ctx.save();
  if (hit) ctx.translate(Math.round((Math.random() - 0.5) * 6), Math.round((Math.random() - 0.5) * 6));
  ctx.fillStyle = 'rgba(0,0,0,.55)';
  ctx.fillRect(-10, -10, LW + 20, LH + 20);
  const half = (team, L) => {
    const c = CH[team[0]],
      off = (1 - e) * (L ? -260 : 260);
    ctx.save();
    ctx.translate(off, 0);
    ctx.beginPath();
    if (L) {
      ctx.moveTo(-10, 0);
      ctx.lineTo(LW / 2 + 30, 0);
      ctx.lineTo(LW / 2 - 30, LH);
      ctx.lineTo(-10, LH);
    } else {
      ctx.moveTo(LW + 10, 0);
      ctx.lineTo(LW / 2 + 34, 0);
      ctx.lineTo(LW / 2 - 26, LH);
      ctx.lineTo(LW + 10, LH);
    }
    ctx.closePath();
    ctx.clip();
    panel(L ? -10 : LW / 2 - 30, 0, LW / 2 + 40, LH, c, t * 2, L ? 1 : -1);
    for (let i = 0; i < 16; i++) {
      const yy = (i * 29) % LH,
        xx = ((((i * 83 + t * (L ? 9 : -9)) % (LW + 100)) + LW + 100) % (LW + 100)) - 50;
      ctx.fillStyle = 'rgba(255,255,255,.18)';
      ctx.fillRect(xx, yy, 30 + (i % 3) * 20, 1);
    }
    for (const k of [2, 1]) {
      const ck = CH[team[k]];
      if (!ck) continue;
      const pp = portrait(ck, L ? 1 : -1, 110, 140, 1.7, 36, '');
      ctx.globalAlpha = 0.55;
      ctx.drawImage(pp, L ? (k === 1 ? 118 : 150) : LW - 110 - (k === 1 ? 118 : 150), LH - 140 + (k === 2 ? -6 : 4));
      ctx.globalAlpha = 1;
    }
    const pp = portrait(c, L ? 1 : -1, 190, 216, 2.6, 44, '');
    ctx.drawImage(pp, L ? -10 : LW - 180, 0);
    ctx.restore();
    const nx = L ? 8 + off : LW - 8 + off;
    ctx.fillStyle = 'rgba(0,0,0,.55)';
    ctx.fillRect(L ? off : LW / 2 + off, LH - 40, LW / 2, 40);
    tx(short(c), nx, LH - 37, 16, grad(LH - 37, 16, '#ffffff', c.glow), L ? 'left' : 'right');
    tx(
      team
        .slice(1)
        .map((ci) => short(CH[ci]))
        .join(' + '),
      nx,
      LH - 14,
      8,
      '#e8dcc0',
      L ? 'left' : 'right',
    );
  };
  half(t1, true);
  half(t2, false);
  ctx.fillStyle = '#000';
  ctx.beginPath();
  ctx.moveTo(LW / 2 + 29, 0);
  ctx.lineTo(LW / 2 + 35, 0);
  ctx.lineTo(LW / 2 - 25, LH);
  ctx.lineTo(LW / 2 - 31, LH);
  ctx.fill();
  ctx.fillStyle = '#ffcf3a';
  ctx.beginPath();
  ctx.moveTo(LW / 2 + 31, 0);
  ctx.lineTo(LW / 2 + 33, 0);
  ctx.lineTo(LW / 2 - 27, LH);
  ctx.lineTo(LW / 2 - 29, LH);
  ctx.fill();
  if (t >= 12) {
    const z = Math.max(1, 3 - (t - 12) * 0.25),
      s = Math.round(32 * z);
    tx('VS', LW / 2 + 2, LH / 2 - s / 2 - 6, s, grad(LH / 2 - s / 2 - 6, s, '#fff2a8', '#ff6a1e'));
  }
  if (hit && !SET.calm) {
    ctx.fillStyle = `rgba(255,255,255,${0.6 - (t - 16) * 0.1})`;
    ctx.fillRect(-10, -10, LW + 20, LH + 20);
  }
  ctx.restore();
  ctx.fillStyle = 'rgba(0,0,0,.6)';
  ctx.fillRect(0, 0, LW, 13);
  tx(
    (G.mode === 0
      ? (G.sub === 'story'
          ? G.li === G.ladder.length - 1
            ? 'RIVAL FINAL'
            : 'RIVAL ' + (G.li + 1) + ' DE ' + G.ladder.length
          : 'EQUIPO RIVAL ' + (G.li + 1) + ' DE ' + G.ladder.length) + '  ·  '
      : '') +
      'ESCENARIO: ' +
      stg().name,
    LW / 2,
    3,
    8,
    '#e8dcc0',
  );
}
