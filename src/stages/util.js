/* Choque de Leyendas · stages/util (generado a partir del index.html monolítico v1.4.0) */
import { GYS, K, LH, LW } from '../engine/constants.js';
import { ctx } from '../render/canvas.js';
import { persp } from './lab.js';
import { disc, px } from './roof.js';

export function rng(seed) {
  let s = seed;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}
export function skyBands(x, w, h, band, dither) {
  const bh = h / band.length;
  band.forEach((col, i) => px(x, 0, Math.floor(i * bh), w, Math.ceil(bh) + 1, col));
  if (dither)
    band.forEach((col, i) => {
      if (!i) return;
      const y0 = Math.floor(i * bh);
      x.fillStyle = col;
      for (let xx = y0 & 1; xx < w; xx += 2) x.fillRect(xx, y0 - 1, 1, 1);
    });
}
export function ridge(x, w, top, amp, col, lit, R, rough, snow) {
  const f = [R() * 6, R() * 6, R() * 6, R() * 6],
    Y = [];
  for (let xx = 0; xx < w; xx++) {
    const n =
      Math.sin(xx * 0.011 + f[0]) * 0.45 +
      Math.sin(xx * 0.027 + f[1]) * 0.3 +
      Math.sin(xx * 0.061 + f[2]) * 0.17 +
      Math.sin(xx * 0.13 + f[3]) * 0.08;
    Y.push(Math.round(top + (amp * (1 - n)) / 2 + (R() - 0.5) * rough));
  }
  for (let xx = 0; xx < w; xx++) {
    const y = Y[xx];
    x.fillStyle = col;
    x.fillRect(xx, y, 1, GYS - y);
    if (lit && xx > 0 && Y[xx] < Y[xx - 1] + 1) {
      x.fillStyle = lit;
      x.fillRect(xx, y, 1, Math.min(9, GYS - y));
    }
    if (snow && y < top + amp * 0.32) {
      x.fillStyle = snow;
      x.fillRect(xx, y, 1, Math.max(1, (Math.round(top + amp * 0.32 - y) * 0.7) | 0));
    }
  }
  return Y;
}
export function cloud(x, cx, cy, w, c1, c2, R) {
  for (let i = 0; i < w / 6; i++) {
    const r = 4 + R() * (w / 7),
      xx = cx - w / 2 + R() * w,
      yy = cy - R() * r * 0.6;
    disc(x, xx | 0, yy | 0, r | 0, c2);
  }
  for (let i = 0; i < w / 8; i++) {
    const r = 3 + R() * (w / 9),
      xx = cx - w / 2 + R() * w,
      yy = cy - R() * r * 0.9 - 2;
    disc(x, xx | 0, yy | 0, r | 0, c1);
  }
}
export function floorTiles(cam, base, line, hi, step) {
  const c = cam * K;
  ctx.fillStyle = base;
  ctx.fillRect(0, GYS, LW, LH - GYS);
  ctx.fillStyle = line;
  for (const yy of [3, 8, 15, 24]) ctx.fillRect(0, GYS + yy, LW, 1);
  persp(cam, step, line);
  ctx.fillStyle = hi;
  ctx.fillRect(0, GYS, LW, 1);
  void c;
}
