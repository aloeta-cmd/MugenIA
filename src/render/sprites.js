/* Choque de Leyendas · render/sprites (generado a partir del index.html monolítico v1.4.0) */
import { K } from '../engine/constants.js';
import { FT } from '../engine/state.js';
import { ctx, swapCtx } from './canvas.js';
import { drawFig } from './cel.js';
import { drawHuman } from './human.js';
import { animT, drawSheet, findAnim } from './sheets.js';

export function nearest(pal, r, g, b) {
  let bi = 0,
    bd = 1e9;
  for (let i = 0; i < pal.length; i++) {
    const p = pal[i],
      d = (p[0] - r) ** 2 * 0.3 + (p[1] - g) ** 2 * 0.59 + (p[2] - b) ** 2 * 0.11;
    if (d < bd) {
      bd = d;
      bi = i;
    }
  }
  return bi;
}
export function pixelize(g, c, fl) {
  const w = g.canvas.width,
    h = g.canvas.height,
    im = g.getImageData(0, 0, w, h),
    d = im.data,
    pal = c.pal,
    qc = c.qc,
    ol = pal[0];
  const A = new Uint8Array(w * h);
  for (let j = 0, i = 0; j < w * h; j++, i += 4) {
    if (d[i + 3] < 110) {
      d[i + 3] = 0;
      continue;
    }
    const key = (d[i] << 16) | (d[i + 1] << 8) | d[i + 2];
    let q = qc.get(key);
    if (q === undefined) {
      q = nearest(pal, d[i], d[i + 1], d[i + 2]);
      qc.set(key, q);
    }
    const P = pal[q];
    if (fl && q !== 0) {
      d[i] = 255;
      d[i + 1] = 255;
      d[i + 2] = q <= 2 ? 200 : 255;
    } else {
      d[i] = P[0];
      d[i + 1] = P[1];
      d[i + 2] = P[2];
    }
    d[i + 3] = 255;
    A[j] = 1;
  }
  for (let y = 1; y < h - 1; y++)
    for (let x = 1; x < w - 1; x++) {
      const j = y * w + x;
      if (A[j]) continue;
      if (A[j - 1] || A[j + 1] || A[j - w] || A[j + w]) {
        const i = j * 4;
        d[i] = ol[0];
        d[i + 1] = ol[1];
        d[i + 2] = ol[2];
        d[i + 3] = 255;
      }
    }
  g.putImageData(im, 0, 0);
}
export function mk(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
}
export const SL = {};
export function sprite(key, c, p, t, sc, face, fl, ev, state, bh) {
  bh = bh || 250;
  const ay = bh - 14;
  let s = SL[key];
  if (!s) s = SL[key] = { cv: mk(400, bh), last: -99, ck: '' };
  if (c.sheet) {
    const a = p && p.an ? (typeof p.an === 'string' ? findAnim(c, p.an) : p.an) : c.anims.idle,
      fi = p && p.af != null ? p.af : animT(a, t);
    const ck =
      c.name +
      (c.isAlt ? '*' : '') +
      '|' +
      face +
      '|' +
      (fl ? 1 : 0) +
      '|' +
      (c.scale * sc).toFixed(3) +
      '|' +
      a.name +
      '|' +
      fi +
      '|' +
      a.ok;
    if (s.ck !== ck) {
      const g = s.cv.getContext('2d');
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.clearRect(0, 0, 400, bh);
      if (a.ok && a.img.naturalWidth) drawSheet(g, c, a, fi, face > 0 ? 110 : 290, ay, face, (c.scale * sc) / K, fl);
      s.ck = ck;
      s.last = FT;
    }
    return [s.cv, face > 0 ? 110 : 290, ay];
  }
  const ck = c.name + (c.isAlt ? '*' : '') + '|' + face + '|' + (fl ? 1 : 0) + '|' + sc.toFixed(3) + '|' + state;
  if (FT - s.last >= ev || s.ck !== ck || FT < s.last) {
    const g = s.cv.getContext('2d', { willReadFrequently: true });
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.clearRect(0, 0, 400, bh);
    const prev = swapCtx(g);
    (c.hum ? drawHuman : drawFig)(c, face > 0 ? 110 : 290, ay, face, p, t, sc);
    swapCtx(prev);
    pixelize(g, c, fl);
    s.last = FT;
    s.ck = ck;
  }
  return [s.cv, face > 0 ? 110 : 290, ay];
}
export function blit(sp, x, y) {
  ctx.drawImage(sp[0], Math.round(x - sp[1]), Math.round(y - sp[2]));
}
export function blitS(sp, x, y, kx, ky) {
  if (Math.abs(kx - 1) < 0.01 && Math.abs(ky - 1) < 0.01) return blit(sp, x, y);
  const w = sp[0].width,
    h = sp[0].height;
  ctx.drawImage(sp[0], Math.round(x - sp[1] * kx), Math.round(y - sp[2] * ky), Math.round(w * kx), Math.round(h * ky));
}
