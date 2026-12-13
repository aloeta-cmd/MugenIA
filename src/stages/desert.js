/* Choque de Leyendas · stages/desert (generado a partir del index.html monolítico v1.4.0) */
import { GYS, K, LH, LW } from '../engine/constants.js';
import { ctx } from '../render/canvas.js';

import { mk } from '../render/sprites.js';
import { persp } from './lab.js';
import { disc, px } from './roof.js';
import { ridge, rng, skyBands } from './util.js';

export let DES = null;
export function pyramid(x, cx, base, h, lit, shd, line) {
  for (let k = 0; k < h; k++) {
    const w = Math.round(h - k) * 1.5,
      y = base - k;
    px(x, cx - w, y, w, 1, lit);
    px(x, cx, y, w, 1, shd);
    if (k % 4 === 0) {
      px(x, cx - w, y, w * 2, 1, line);
    }
  }
}
export function buildDesert() {
  const R = rng(167);
  const T = (DES = {});
  let c = (T.sky = mk(LW, GYS)),
    x = c.getContext('2d');
  skyBands(x, LW, GYS, ['#3a6aa8', '#5a86b4', '#7ea0bc', '#a8b8b8', '#d4c8a8', '#ecd098', '#f6d488', '#fbe2a0'], 1);
  x.globalAlpha = 0.15;
  disc(x, 280, 40, 34, '#fff6d0');
  x.globalAlpha = 1;
  disc(x, 280, 40, 18, '#fff8e0');
  disc(x, 280, 40, 14, '#ffffff');
  c = T.far = mk(560, GYS);
  x = c.getContext('2d');
  ridge(x, 560, 140, 24, '#d8b078', '#e8c48c', R, 0);
  pyramid(x, 170, 150, 74, '#e8c080', '#b08048', '#c89860');
  pyramid(x, 300, 150, 58, '#e0b878', '#a87a44', '#c09058');
  pyramid(x, 410, 150, 40, '#d8b070', '#a07440', '#b88a54');
  ridge(x, 560, 150, 18, '#d0a066', '#e0b47a', R, 0);
  c = T.mid = mk(720, GYS);
  x = c.getContext('2d');
  const col = (cx, h) => {
    px(x, cx - 8, GYS - 12 - h, 16, h, '#c89a5a');
    px(x, cx - 8, GYS - 12 - h, 3, h, '#e0b878');
    px(x, cx + 5, GYS - 12 - h, 3, h, '#a87a44');
    for (const yy of [16, 34])
      for (let k = 0; k < 16; k += 4) {
        px(
          x,
          cx - 8 + k,
          GYS - 12 - h + yy,
          3,
          3,
          ['#3a6ab0', '#c83a2a', '#2a8a6a', '#e0b030'][((k / 4 + yy) % 4) | 0],
        );
      }
    for (let yy = 44; yy < h - 8; yy += 10)
      for (let k = 0; k < 3; k++) px(x, cx - 5 + k * 4, GYS - 12 - h + yy + (k % 2) * 3, 2, 4, '#8a6234');
    px(x, cx - 12, GYS - 16 - h, 24, 5, '#d8aa66');
    for (let k = 0; k < 24; k += 3) px(x, cx - 12 + k, GYS - 16 - h, 1, 5, '#b08048');
  };
  for (let i = 0; i < 5; i++) col(40 + i * 34, 96 - (i === 3 ? 30 : 0));
  px(x, 24, GYS - 112, 168, 8, '#d8aa66');
  px(x, 24, GYS - 112, 168, 1, '#f0cc88');
  for (let k = 0; k < 160; k += 12) px(x, 30 + k, GYS - 109, 8, 3, '#3a6ab0');
  /* obelisco */
  px(x, 300, GYS - 130, 14, 118, '#c89a5a');
  px(x, 300, GYS - 130, 3, 118, '#e0b878');
  for (let k = 0; k < 7; k++) px(x, 301 + k, GYS - 137 + k, 12 - 2 * k, 1, '#e8c060');
  for (let yy = GYS - 120; yy < GYS - 20; yy += 9) px(x, 304 + (((yy / 9) | 0) % 3) * 2, yy, 3, 5, '#8a6234');
  /* palmeras */
  const palm = (px0) => {
    for (let k = 0; k < 70; k++) {
      px(x, px0 + Math.round(Math.sin(k * 0.04) * 6), GYS - 12 - k, 4, 1, k % 4 ? '#6a4a2a' : '#8a6234');
    }
    const tx = px0 + Math.round(Math.sin(70 * 0.04) * 6) + 2,
      ty = GYS - 82;
    for (let a = 0; a < 7; a++) {
      const an = -Math.PI + (a * Math.PI) / 6;
      for (let k = 0; k < 22; k++) {
        const xx = tx + Math.cos(an) * k,
          yy = ty + Math.sin(an) * k * 0.6 + k * k * 0.03;
        px(x, xx | 0, yy | 0, 2, 2, k % 3 ? '#3a7a3a' : '#2a5a2a');
      }
    }
  };
  palm(380);
  palm(560);
  palm(680);
  for (let i = 0; i < 3; i++) col(450 + i * 36, 64 + (i % 2) * 20);
  px(x, 0, GYS - 12, 720, 12, '#b88a54');
  px(x, 0, GYS - 12, 720, 1, '#e0b878');
  T.dust = Array.from({ length: 6 }, () => ({ x: R() * LW, y: GYS - 20 - R() * 40, p: R() * 7 }));
}
export function drawDesert(cam, t) {
  const c = cam * K,
    T = DES;
  ctx.drawImage(T.sky, 0, 0);
  const fo = -Math.round(c * 0.22); /* espejismo: el horizonte ondula por bandas */
  ctx.drawImage(T.far, 0, 0, 560, 120, fo, 0, 560, 120);
  for (let yy = 120; yy < GYS; yy += 3) {
    const o = Math.round(Math.sin(t * 0.09 + yy * 0.5) * 1.2);
    ctx.drawImage(T.far, 0, yy, 560, 3, fo + o, yy, 560, 3);
  }
  ctx.fillStyle = 'rgba(255,230,180,.12)';
  ctx.fillRect(0, 140, LW, 14);
  for (let k = 0; k < 2; k++) {
    const X = ((t * 0.35 + k * 230) % (LW + 80)) - 40,
      Y = GYS - 30;
    ctx.fillStyle = 'rgba(60,40,20,.6)';
    for (let i = 0; i < 3; i++) ctx.fillRect(Math.round(X + i * 6), Y + Math.round(Math.sin(t * 0.1 + i) * 1), 4, 2);
  }
  ctx.drawImage(T.mid, -Math.round(c * 0.55), 0);
  for (const d of T.dust) {
    const X = ((((d.x - t * 0.9) % (LW + 60)) + LW + 60) % (LW + 60)) - 30;
    ctx.fillStyle = 'rgba(240,210,160,.22)';
    ctx.fillRect(X | 0, (d.y + Math.sin(t * 0.05 + d.p) * 3) | 0, 40, 3);
  }
  const fl = Math.round(c);
  ctx.fillStyle = '#e0b070';
  ctx.fillRect(0, GYS, LW, LH - GYS);
  ctx.fillStyle = '#c8945a';
  for (let yy = 3; yy < LH - GYS; yy += 5) {
    const o = (((yy * 13 - fl) % 30) + 30) % 30;
    for (let xx = -o; xx < LW; xx += 30) ctx.fillRect(xx, GYS + yy, 16, 1);
  }
  persp(cam, 70, '#d0a060');
  ctx.fillStyle = '#f4cc88';
  ctx.fillRect(0, GYS, LW, 1);
  ctx.fillStyle = 'rgba(255,240,200,.1)';
  ctx.fillRect(0, GYS + 1, LW, 12);
}

/* interfaz común de escenario: el índice lo carga bajo demanda */
export default { build: buildDesert, draw: drawDesert };
