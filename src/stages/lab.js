/* Choque de Leyendas · stages/lab (generado a partir del index.html monolítico v1.4.0) */
import { GYS, K, LH, LW, SW } from '../engine/constants.js';
import { ctx } from '../render/canvas.js';
import { mk } from '../render/sprites.js';
import { disc, px } from './roof.js';

export let LAB = null;
export function persp(cam, step, col) {
  ctx.fillStyle = col;
  for (let wx = 0; wx <= SW; wx += step) {
    const sx = (wx - cam) * K;
    for (let yy = 0; yy < LH - GYS; yy++) {
      const X = Math.round(LW / 2 + (sx - LW / 2) * (1 + (yy / (LH - GYS)) * 0.9));
      ctx.fillRect(X, GYS + yy, 1, 1);
    }
  }
}
export function buildLab() {
  let s = 29;
  const R = () => (s = (s * 16807) % 2147483647) / 2147483647;
  LAB = {};
  let c = (LAB.bg = mk(LW, GYS)),
    x = c.getContext('2d');
  ['#020607', '#03090b', '#050d10', '#071216', '#09181c', '#0b1e23', '#0e252b', '#112c33'].forEach((col, i, A) =>
    px(x, 0, Math.floor((i * GYS) / A.length), LW, Math.ceil(GYS / A.length) + 1, col),
  );
  c = LAB.far = mk(560, GYS);
  x = c.getContext('2d');
  for (let bx = 0; bx < 560; bx += 36) {
    px(x, bx, 24, 34, GYS - 44, '#0a181c');
    px(x, bx, 24, 34, 1, '#1a3a42');
    px(x, bx + 33, 24, 1, GYS - 44, '#06100f');
    for (let yy = 40; yy < GYS - 30; yy += 22) px(x, bx + 3, yy, 28, 1, '#0d2126');
    if (R() < 0.55) {
      px(x, bx + 7, 48, 12, 8, '#06100f');
      px(x, bx + 8, 49, 10, 6, '#0d2620');
      px(x, bx + 9, 50, 1 + ((R() * 7) | 0), 1, '#5dff9a');
      px(x, bx + 9, 52, 1 + ((R() * 7) | 0), 1, '#2fae6a');
      px(x, bx + 9, 54, 1 + ((R() * 5) | 0), 1, '#5dff9a');
    }
  }
  for (const yy of [10, 15]) {
    px(x, 0, yy, 560, 3, '#16292e');
    px(x, 0, yy, 560, 1, '#2c4f57');
  }
  for (let bx = 20; bx < 560; bx += 96) {
    px(x, bx, 13, 4, GYS - 13, '#16292e');
    px(x, bx, 13, 1, GYS - 13, '#2c4f57');
    for (let yy = 30; yy < GYS; yy += 40) px(x, bx - 1, yy, 6, 3, '#1f3a40');
  }
  c = LAB.mid = mk(720, GYS);
  x = c.getContext('2d');
  LAB.tanks = [];
  for (let i = 0; i < 5; i++) {
    const cx = 70 + i * 140 + ((R() * 20) | 0),
      w = 50,
      h = 118,
      top = GYS - 24 - h;
    LAB.tanks.push({ cx, top, w, h, ph: R() * 7, k: R() });
    px(x, cx - 31, GYS - 26, 62, 26, '#0a1518');
    px(x, cx - 31, GYS - 26, 62, 2, '#2c4f57');
    for (let k = 0; k < 4; k++) px(x, cx - 24 + k * 13, GYS - 17, 8, 2, k === i % 4 ? '#5dff9a' : '#16292e');
    px(x, cx - 29, top - 14, 58, 14, '#0a1518');
    px(x, cx - 29, top - 14, 58, 1, '#2c4f57');
    px(x, cx - 3, 0, 6, top - 14, '#0d1d21');
    px(x, cx - 3, 0, 1, top - 14, '#24444b');
    px(x, cx - w / 2 - 1, top, 1, h, '#2c4f57');
    px(x, cx + w / 2, top, 1, h, '#2c4f57');
  }
}
export function drawLab(cam, t) {
  const c = cam * K;
  ctx.drawImage(LAB.bg, 0, 0);
  ctx.drawImage(LAB.far, -Math.round(c * 0.25), 0);
  const ox = -Math.round(c * 0.55);
  ctx.drawImage(LAB.mid, ox, 0);
  for (const T of LAB.tanks) {
    const X = T.cx + ox,
      L = X - T.w / 2,
      bot = T.top + T.h;
    if (X < -40 || X > LW + 40) continue;
    const lv = T.top + 8 + Math.round(Math.sin(t * 0.03 + T.ph) * 1.5),
      q = (bot - lv) / 4;
    ctx.fillStyle = '#04160f';
    ctx.fillRect(L, T.top, T.w, T.h);
    ['#0a3a24', '#0d4a2c', '#115a34', '#16703f'].forEach((col, i) => {
      ctx.fillStyle = col;
      ctx.fillRect(L, Math.floor(lv + i * q), T.w, Math.ceil(q) + 1);
    });
    /* criatura original en el tanque: masa con zarcillos */
    const by = (T.top + T.h * 0.55) | 0,
      bx = X + Math.round(Math.sin(t * 0.02 + T.ph) * 2),
      pu = Math.round(Math.sin(t * 0.05 + T.ph));
    ctx.fillStyle = '#03100a';
    for (let k = 0; k < 5; k++) {
      let a = k * 1.25 + T.k * 3,
        qx = bx,
        qy = by;
      for (let j = 0; j < 11; j++) {
        a += Math.sin(t * 0.04 + j * 0.7 + k) * 0.25;
        qx += Math.cos(a) * 2;
        qy += Math.sin(a) * 2;
        ctx.fillRect(Math.round(qx), Math.round(qy), j < 6 ? 2 : 1, j < 6 ? 2 : 1);
      }
    }
    disc(ctx, bx, by, 10 + pu, '#03100a');
    disc(ctx, bx + 1, by - 12, 6, '#03100a');
    if (((t + T.k * 200) | 0) % 180 > 8) {
      ctx.fillStyle = T.k > 0.5 ? '#c8ffd8' : '#ffffff';
      ctx.fillRect(bx - 3, by - 14, 2, 1);
      ctx.fillRect(bx + 2, by - 14, 3, 1);
    }
    ctx.fillStyle = '#7dffb0';
    for (let k = 0; k < 7; k++) {
      const yy = bot - ((t * 0.6 + k * 23 + T.ph * 30) % (T.h - 10)),
        xx = L + 4 + (((k * 13 + T.ph * 9) | 0) % (T.w - 8)) + Math.round(Math.sin(t * 0.1 + k));
      if (yy > lv) ctx.fillRect(xx | 0, yy | 0, k % 3 ? 1 : 2, k % 3 ? 1 : 2);
    }
    ctx.fillStyle = 'rgba(180,255,220,.18)';
    ctx.fillRect(L + 3, T.top + 2, 2, T.h - 4);
    ctx.fillRect(L + 7, T.top + 2, 1, T.h - 4);
    ctx.fillStyle = 'rgba(120,255,180,.07)';
    ctx.fillRect(L - 6, T.top - 4, T.w + 12, T.h + 8);
  }
  if ((t >> 4) % 8 < 2) {
    ctx.fillStyle = 'rgba(255,40,40,.07)';
    ctx.fillRect(0, 0, LW, GYS);
  }
  if (t % 210 < 4 || (t % 210 > 8 && t % 210 < 10)) {
    ctx.fillStyle = 'rgba(0,0,0,.35)';
    ctx.fillRect(0, 0, LW, GYS);
  }
  const o2 = Math.round(c * 0.8) % 16;
  ctx.fillStyle = '#071012';
  ctx.fillRect(0, GYS - 10, LW, 10);
  ctx.fillStyle = '#24444b';
  ctx.fillRect(0, GYS - 10, LW, 1);
  ctx.fillRect(0, GYS - 5, LW, 1);
  for (let i = -o2; i < LW; i += 16) {
    ctx.fillStyle = '#16292e';
    ctx.fillRect(i, GYS - 10, 2, 10);
  }
  ctx.fillStyle = '#0a1619';
  ctx.fillRect(0, GYS, LW, LH - GYS);
  ctx.fillStyle = '#112329';
  for (let yy = 2; yy < LH - GYS; yy += 3) ctx.fillRect(0, GYS + yy, LW, 1);
  persp(cam, 40, '#152c33');
  for (let i = -(Math.round(c) % 8); i < LW; i += 8) {
    ctx.fillStyle = '#d8b02a';
    ctx.fillRect(i, GYS, 4, 2);
    ctx.fillStyle = '#1a1a10';
    ctx.fillRect(i + 4, GYS, 4, 2);
  }
  ctx.fillStyle = 'rgba(93,255,154,.05)';
  ctx.fillRect(0, GYS + 2, LW, 8);
}

/* interfaz común de escenario: el índice lo carga bajo demanda */
export default { build: buildLab, draw: drawLab };
