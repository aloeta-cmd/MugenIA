/* Choque de Leyendas · stages/dock (generado a partir del index.html monolítico v1.4.0) */
import { GYS, K, LH, LW } from '../engine/constants.js';
import { ctx } from '../render/canvas.js';
import { mk } from '../render/sprites.js';
import { persp } from './lab.js';
import { CROWD, disc, px } from './roof.js';

export let DOCK = null;
export function buildDock() {
  let s = 53;
  const R = () => (s = (s * 16807) % 2147483647) / 2147483647;
  DOCK = {};
  const hz = GYS - 40;
  let c = (DOCK.sky = mk(LW, GYS)),
    x = c.getContext('2d');
  const band = ['#1c0a2e', '#2e0f3c', '#4a1648', '#6e2050', '#982e52', '#c24450', '#e2664a', '#f59448', '#ffbf5e'],
    bh = hz / band.length;
  band.forEach((col, i) => px(x, 0, Math.floor(i * bh), LW, Math.ceil(bh) + 1, col));
  band.forEach((col, i) => {
    if (!i) return;
    const y0 = Math.floor(i * bh);
    x.fillStyle = col;
    for (let xx = y0 & 1; xx < LW; xx += 2) x.fillRect(xx, y0 - 1, 1, 1);
  });
  const sx = 250,
    sy = hz - 14;
  for (let r = 36; r > 24; r -= 3) {
    x.globalAlpha = 0.1;
    disc(x, sx, sy, r, '#ffe9a8');
  }
  x.globalAlpha = 1;
  disc(x, sx, sy, 22, '#ffd77a');
  disc(x, sx - 3, sy - 4, 15, '#fff0b8');
  for (let k = 0; k < 5; k++) {
    x.fillStyle = band[6 + (k > 2 ? 1 : 0)];
    x.fillRect(sx - 24, sy + 3 + k * 4, 48, 1 + (k >> 1));
  }
  for (let i = 0; i < 9; i++) {
    const cy = (8 + R() * 60) | 0,
      cx = (R() * LW) | 0,
      w = (30 + R() * 70) | 0;
    px(x, cx, cy, w, 2, '#c2445a');
    px(x, cx + 6, cy - 1, w - 14, 1, '#e0705a');
    px(x, cx + 4, cy + 2, w - 8, 1, '#7a2350');
  }
  ['#5a1f52', '#4c1b4c', '#3e1745', '#32133d', '#261036'].forEach((col, i) => px(x, 0, hz + i * 8, LW, 8, col));
  c = DOCK.far = mk(560, GYS);
  x = c.getContext('2d');
  for (let i = 0; i < 4; i++) {
    const bx = 40 + i * 140 + ((R() * 30) | 0),
      h = 60 + ((R() * 30) | 0),
      t0 = hz - h;
    px(x, bx, t0, 3, h, '#2a0c2c');
    px(x, bx - 30, t0, 72, 3, '#2a0c2c');
    px(x, bx + 38, t0 + 3, 1, 16 + ((R() * 20) | 0), '#2a0c2c');
    for (let k = 0; k < 7; k++) px(x, bx - 28 + k * 10, t0 + 1, 1, 1, '#4a1840');
    px(x, bx - 8, t0 - 8, 16, 8, '#2a0c2c');
    px(x, bx + 2, t0 - 6, 3, 2, '#ffb04a');
    for (let k = 0; k < h; k += 6) {
      px(x, bx - 2, t0 + k, 1, 4, '#2a0c2c');
      px(x, bx + 4, t0 + k + 2, 1, 4, '#2a0c2c');
    }
  }
  for (let i = 0; i < 3; i++) {
    const bx = (R() * 500) | 0;
    px(x, bx, hz - 6, 46, 6, '#2a0c2c');
    px(x, bx + 8, hz - 12, 14, 6, '#2a0c2c');
    px(x, bx + 12, hz - 10, 2, 1, '#ffd27a');
  }
  c = DOCK.mid = mk(720, GYS);
  x = c.getContext('2d');
  const cc = [
    ['#7a2a36', '#4a1820'],
    ['#2a5a66', '#183840'],
    ['#8a6a2a', '#54401a'],
    ['#4a3a6a', '#2c2244'],
  ];
  let bx = -10;
  while (bx < 720) {
    const st = 1 + ((R() * 3) | 0);
    for (let k = 0; k < st; k++) {
      const [c1, c2] = cc[(R() * 4) | 0],
        w = 58,
        h = 22,
        y = GYS - 14 - (k + 1) * h;
      px(x, bx, y, w, h, c2);
      px(x, bx + 1, y + 1, w - 2, h - 2, c1);
      for (let r = bx + 4; r < bx + w - 3; r += 4) px(x, r, y + 2, 1, h - 4, c2);
      px(x, bx + 1, y + 1, w - 2, 1, '#ffb07a55');
    }
    bx += 58 + (R() < 0.4 ? 30 + ((R() * 40) | 0) : 2);
  }
  DOCK.gulls = Array.from({ length: 5 }, () => ({ x: R() * LW, y: 16 + R() * 50, v: 0.15 + R() * 0.3, p: R() * 7 }));
}
export function drawDock(cam, t) {
  const c = cam * K,
    hz = GYS - 40;
  ctx.drawImage(DOCK.sky, 0, 0);
  for (let k = 0; k < 10; k++) {
    const w = Math.round((20 - k) * (1 + 0.3 * Math.sin(t * 0.07 + k))),
      xo = Math.round(Math.sin(t * 0.05 + k * 1.3) * 3);
    ctx.fillStyle = k < 4 ? '#ffd27a' : '#e2664a';
    ctx.fillRect(250 - w + xo, hz + 2 + k * 3, w * 2, 1);
  }
  for (let k = 0; k < 14; k++) {
    const y = hz + 3 + ((k * 7) % 34),
      xo = ((k * 53 + t * 0.3 * ((k % 3) + 1)) % (LW + 40)) - 20;
    ctx.fillStyle = '#7a2a5a';
    ctx.fillRect(Math.round(xo), y, 6 + (k % 4) * 3, 1);
  }
  ctx.drawImage(DOCK.far, -Math.round(c * 0.25), 0);
  for (const g of DOCK.gulls) {
    const X = Math.round((g.x + t * g.v) % (LW + 40)) - 20,
      Y = Math.round(g.y + Math.sin(t * 0.04 + g.p) * 3),
      w = ((t + g.p * 9) >> 3) % 2;
    ctx.fillStyle = '#2a0c2c';
    ctx.fillRect(X - 2, Y - w, 2, 1);
    ctx.fillRect(X, Y, 1, 1);
    ctx.fillRect(X + 1, Y - w, 2, 1);
  }
  ctx.drawImage(DOCK.mid, -Math.round(c * 0.55), 0);
  const ox2 = -Math.round(c * 0.8);
  ctx.fillStyle = '#2a1610';
  ctx.fillRect(0, GYS - 12, LW, 12);
  ctx.fillStyle = '#5a3422';
  ctx.fillRect(0, GYS - 12, LW, 1);
  for (const p of CROWD) {
    const X = p.x + ox2;
    if (X < -10 || X > LW + 10) continue;
    const bob = Math.round(Math.sin(t * 0.12 + p.ph) * 1.2 + (p.arm ? Math.max(0, Math.sin(t * 0.2 + p.ph)) * 1.5 : 0)),
      top = GYS - 12 - p.h - bob,
      col = p.c === '#1d1230' ? '#2e1418' : '#3a1a1e';
    ctx.fillStyle = col;
    ctx.fillRect(X, top + 4, 6, p.h - 4);
    ctx.fillRect(X + 1, top, 4, 4);
    ctx.fillStyle = '#8a4a34';
    ctx.fillRect(X + 1, top, 4, 1);
    ctx.fillRect(X + 5, top + 4, 1, 3);
    if (p.arm) {
      ctx.fillStyle = col;
      const up = Math.sin(t * 0.2 + p.ph) > 0;
      ctx.fillRect(X - 1, up ? top - 3 : top + 4, 1, up ? 7 : 5);
      ctx.fillRect(X + 6, up ? top - 3 : top + 4, 1, up ? 7 : 5);
    }
  }
  for (let i = -(Math.round(c * 0.8) % 60); i < LW; i += 60) {
    ctx.fillStyle = '#1e0f0a';
    ctx.fillRect(i, GYS - 24, 3, 24);
    if (((t + i * 7) >> 4) % 23) {
      ctx.fillStyle = 'rgba(255,200,110,.18)';
      ctx.fillRect(i - 5, GYS - 31, 13, 10);
      ctx.fillStyle = '#ffcf7a';
      ctx.fillRect(i - 1, GYS - 27, 5, 3);
    }
  }
  ctx.fillStyle = '#4a2a1a';
  ctx.fillRect(0, GYS, LW, LH - GYS);
  ctx.fillStyle = '#3a2014';
  for (const yy of [4, 10, 18, 28]) ctx.fillRect(0, GYS + yy, LW, 1);
  persp(cam, 55, '#38200f');
  ctx.fillStyle = '#7a4a2a';
  ctx.fillRect(0, GYS, LW, 1);
  ctx.fillStyle = 'rgba(255,170,90,.08)';
  ctx.fillRect(0, GYS + 1, LW, 10);
}

/* interfaz común de escenario: el índice lo carga bajo demanda */
export default { build: buildDock, draw: drawDock };
