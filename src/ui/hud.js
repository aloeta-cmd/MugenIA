/* Choque de Leyendas · ui/hud (generado a partir del index.html monolítico v1.4.0) */
import { LH, LW } from '../engine/constants.js';
import { G } from '../engine/state.js';
import { bench } from '../engine/teams.js';
import { ctx } from '../render/canvas.js';
import { grad, tx } from '../render/scene.js';
import { icon, short } from './portrait.js';

export function lifebar(x, y, w, h, f, right) {
  const mx = f.c.hp,
    fr = Math.max(0, f.hp) / mx,
    rr = Math.min(1, (Math.max(0, f.hp) + f.red) / mx),
    tr = Math.min(1, f.hpS / mx);
  ctx.fillStyle = '#000';
  ctx.fillRect(x - 2, y - 2, w + 4, h + 4);
  ctx.fillStyle = '#e8dcc0';
  ctx.fillRect(x - 1, y - 1, w + 2, h + 2);
  ctx.fillStyle = '#1a0a14';
  ctx.fillRect(x, y, w, h);
  const fill = (v, c, yy, hh) => {
    const ww = Math.round(w * v);
    ctx.fillStyle = c;
    if (right) ctx.fillRect(x + w - ww, yy, ww, hh);
    else ctx.fillRect(x, yy, ww, hh);
  };
  fill(tr, f.hold > 0 && G.pt % 6 < 3 ? '#ffffff' : '#ff4a2a', y, h);
  fill(rr, '#8a2a6a', y, h);
  fill(fr, '#ffc928', y, h);
  if (h > 4) {
    fill(fr, '#fff4b0', y, 2);
    fill(fr, '#d8701a', y + h - 2, 2);
    fill(fr, '#ffe060', y + 2, 1);
  }
  ctx.fillStyle = 'rgba(0,0,0,.35)';
  for (let i = 1; i < 10; i++) ctx.fillRect(x + Math.round((w * i) / 10), y, 1, h);
  if (fr < 0.25 && fr > 0 && G.pt % 16 < 8) fill(fr, 'rgba(255,59,79,.6)', y, h);
}
export function hud() {
  for (const tm of G.tm) {
    const s = tm.side,
      L = s === 0,
      f = G.f[s],
      w = 144,
      x = L ? 32 : LW - 32 - w,
      y = 6;
    icon(f.c, L ? 4 : LW - 28, 4, 24, L ? 1 : -1, f.hp <= 0);
    lifebar(x, y, w, 9, f, L);
    tx(short(f.c), L ? x : x + w, y + 13, 8, f.c.glow, L ? 'left' : 'right');
    const others = tm.figs.filter((g) => g !== f);
    others.forEach((g, j) => {
      const bw = 64,
        bx = L ? x + j * (bw + 8) : x + w - bw - j * (bw + 8),
        by = y + 25;
      tx(short(g.c), L ? bx : bx + bw, by, 8, g.hp > 0 ? '#e8dcc0' : '#5a4a6a', L ? 'left' : 'right');
      lifebar(bx, by + 10, bw, 3, g, L);
      if (g.hp <= 0) tx('KO', bx + bw / 2, by + 7, 8, '#ff3b4f');
    });
    const lv = Math.floor(tm.meter / 100),
      part = tm.meter - lv * 100,
      mw = 90,
      my = LH - 9,
      mx = L ? 8 : LW - 8 - mw;
    ctx.fillStyle = '#000';
    ctx.fillRect(mx - 1, my - 1, mw + 2, 7);
    for (let i = 0; i < 3; i++) {
      const sx = L ? mx + i * 30 : mx + mw - (i + 1) * 30;
      ctx.fillStyle = '#1d1429';
      ctx.fillRect(sx + (L ? 0 : 1), my, 29, 5);
      const v = i < lv ? 1 : i === lv ? part / 100 : 0;
      if (v > 0) {
        ctx.fillStyle = i < lv ? (G.pt % 16 < 8 && lv === 3 ? '#ffffff' : f.c.glow) : f.c.vein;
        const ww = Math.round(29 * v);
        ctx.fillRect(L ? sx : sx + 30 - ww, my, ww, 5);
      }
    }
    tx(String(lv), L ? mx + mw + 4 : mx - 4, my - 9, 16, lv ? '#ffcf4a' : '#5a4a6a', L ? 'left' : 'right');
    tx('HIPER', L ? mx : mx + mw, my - 11, 8, lv ? '#ffcf4a' : '#cdbfe0', L ? 'left' : 'right');
    const ready = tm.asCd <= 0 && !!bench(tm);
    tx(ready ? 'ASIST OK' : 'ASIST', L ? mx : mx + mw, my - 22, 8, ready ? '#9dff5e' : '#5a4a6a', L ? 'left' : 'right');
  }
  ctx.fillStyle = '#000';
  ctx.fillRect(LW / 2 - 15, 2, 30, 23);
  ctx.fillStyle = '#24140c';
  ctx.fillRect(LW / 2 - 14, 3, 28, 21);
  ctx.fillStyle = '#e8dcc0';
  ctx.fillRect(LW / 2 - 14, 3, 28, 1);
  tx(String(G.timer).padStart(2, '0'), LW / 2 + 1, 6, 16, G.timer <= 10 ? '#ff3b4f' : '#fff');
  if (G.sub === 'train') tx('ENTRENAMIENTO · ESC: OPCIONES', LW / 2, LH - 12, 8, '#9dff5e');
  else if (G.mode === 0)
    tx(
      G.boss ? 'RIVAL FINAL' : 'RIVAL ' + (G.li + 1) + '/' + G.ladder.length,
      LW / 2,
      LH - 12,
      8,
      G.boss ? '#ff3b4f' : '#cdbfe0',
    );
  if (G.cmb) {
    const x = G.cmb.side === 0 ? 12 : LW - 12;
    tx(G.cmb.n + ' HITS', x, 58, 16, grad(58, 16, '#fff2a8', '#ff9a1e'), G.cmb.side === 0 ? 'left' : 'right');
    tx('COMBO', x, 76, 8, '#fff', G.cmb.side === 0 ? 'left' : 'right');
  }
  if (G.note) {
    const n = G.note,
      x = n.side === 0 ? 12 : LW - 12;
    tx(n.t, x, LH - 42, 8, n.c, n.side === 0 ? 'left' : 'right');
  }
}
