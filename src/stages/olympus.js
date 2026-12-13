/* Choque de Leyendas · stages/olympus (generado a partir del index.html monolítico v1.4.0) */
import { GYS, K, LH, LW } from '../engine/constants.js';
import { ctx } from '../render/canvas.js';
import { mk } from '../render/sprites.js';
import { disc, px } from './roof.js';
import { cloud, floorTiles, rng, skyBands } from './util.js';

export let OLY = null;
export function column(x, cx, top, bot, w, broken) {
  const sh = '#c8c0dc',
    hi = '#fbf8ff',
    mid = '#ece6f4';
  if (!broken) {
    px(x, cx - w / 2 - 3, top, w + 6, 3, mid);
    px(x, cx - w / 2 - 4, top - 2, w + 8, 2, hi);
    px(x, cx - w / 2 - 1, top + 3, w + 2, 2, sh);
  }
  px(x, cx - w / 2, top + 5, w, bot - top - 9, mid);
  for (let k = 1; k < w; k += 3) px(x, cx - w / 2 + k, top + 5, 1, bot - top - 9, sh);
  px(x, cx - w / 2, top + 5, 2, bot - top - 9, hi);
  px(x, cx + w / 2 - 2, top + 5, 2, bot - top - 9, sh);
  px(x, cx - w / 2 - 3, bot - 4, w + 6, 4, mid);
  px(x, cx - w / 2 - 3, bot - 4, w + 6, 1, hi);
  if (broken) for (let k = 0; k < w; k += 2) px(x, cx - w / 2 + k, top + 5 - ((k * 7) % 5), 2, (k * 7) % 5, mid);
}
export function buildOlympus() {
  const R = rng(131);
  const T = (OLY = {});
  let c = (T.sky = mk(LW, GYS)),
    x = c.getContext('2d');
  skyBands(
    x,
    LW,
    GYS,
    ['#2a6ac8', '#3478d0', '#4486d8', '#5896e0', '#70a8e6', '#8cbaec', '#a8ccf0', '#c4dcf4', '#dce8f8'],
    1,
  );
  c = T.far = mk(560, GYS);
  x = c.getContext('2d');
  /* isla flotante con templo lejano */
  const ix = 380,
    iy = 78;
  for (let k = 0; k < 30; k++) px(x, ix - 40 + k, iy + 4, 80 - 2 * k, 1, k % 3 ? '#9a8cb0' : '#b0a4c4');
  px(x, ix - 40, iy, 80, 5, '#e0d8ec');
  for (let k = 0; k < 6; k++) px(x, ix - 26 + k * 10, iy - 18, 3, 18, '#f4f0fa');
  px(x, ix - 30, iy - 22, 60, 4, '#f4f0fa');
  for (let k = 0; k < 9; k++) px(x, ix - 28 + k * 3.2, iy - 23 - Math.min(k, 8 - k), 60 - k * 6.4, 1, '#fbf8ff');
  px(x, ix - 8, iy + 30, 1, 10, '#9a8cb0');
  for (let i = 0; i < 7; i++) cloud(x, 40 + i * 80 + R() * 20, 150 - R() * 30, 90 + R() * 40, '#ffffff', '#c8d4ee', R);
  for (let i = 0; i < 8; i++) cloud(x, i * 76 + R() * 20, GYS - 6, 110, '#f4f6ff', '#b8c4e4', R);
  c = T.mid = mk(720, GYS);
  x = c.getContext('2d');
  T.fire = [];
  const colon = (bx, n, gap, top) => {
    px(x, bx - 10, top - 12, n * gap + 8, 4, '#fbf8ff');
    px(x, bx - 8, top - 8, n * gap + 4, 6, '#ece6f4');
    for (let k = 0; k < n * gap; k += 6) px(x, bx - 6 + k, top - 7, 3, 4, '#c8c0dc');
    for (let k = 0; k < (n * gap) / 2; k++)
      px(x, bx - 10 + k, top - 13 - Math.round(k * 0.28), n * gap + 8 - 2 * k, 1, k % 4 ? '#ece6f4' : '#fbf8ff');
    for (let i = 0; i < n; i++) column(x, bx + i * gap, top, GYS - 12, 12, false);
  };
  colon(30, 4, 40, GYS - 118);
  column(x, 230, GYS - 70, GYS - 12, 12, true);
  column(x, 262, GYS - 96, GYS - 12, 12, true);
  colon(320, 5, 42, GYS - 128);
  column(x, 560, GYS - 60, GYS - 12, 12, true);
  colon(610, 3, 40, GYS - 110);
  for (const fx of [200, 300, 590]) {
    px(x, fx - 6, GYS - 34, 13, 4, '#c8a040');
    px(x, fx - 4, GYS - 30, 9, 6, '#a8802a');
    px(x, fx - 1, GYS - 24, 3, 12, '#a8802a');
    px(x, fx - 5, GYS - 14, 11, 2, '#c8a040');
    T.fire.push({ x: fx, y: GYS - 34 });
  }
  px(x, 0, GYS - 12, 720, 12, '#d8d0e6');
  px(x, 0, GYS - 12, 720, 1, '#fbf8ff');
  for (let k = 0; k < 720; k += 24) px(x, k, GYS - 10, 1, 10, '#bab0cc');
  c = T.near = mk(LW + 200, 50);
  x = c.getContext('2d');
  for (let i = 0; i < 12; i++) cloud(x, i * 50 + R() * 20, 44, 80, '#ffffff', '#dce4f8', R);
}
export function drawOlympus(cam, t) {
  const c = cam * K,
    T = OLY;
  ctx.drawImage(T.sky, 0, 0);
  ctx.save();
  ctx.translate(70, 30);
  ctx.rotate(t * 0.0015);
  for (let k = 0; k < 12; k++) {
    ctx.rotate(Math.PI / 6);
    ctx.fillStyle = k % 2 ? 'rgba(255,250,220,.10)' : 'rgba(255,250,220,.06)';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(260, -22);
    ctx.lineTo(260, 22);
    ctx.fill();
  }
  ctx.restore();
  disc(ctx, 70, 30, 16, '#fffbe0');
  disc(ctx, 70, 30, 12, '#ffffff');
  const fo = -Math.round(c * 0.22 + t * 0.03) % 560;
  ctx.drawImage(T.far, fo, 0);
  ctx.drawImage(T.far, fo + 560, 0);
  const ox = -Math.round(c * 0.55);
  ctx.drawImage(T.mid, ox, 0);
  for (const f of T.fire) {
    const X = f.x + ox;
    if (X < -12 || X > LW + 12) continue;
    ctx.fillStyle = 'rgba(255,200,90,.2)';
    ctx.fillRect(X - 8, f.y - 16, 17, 16);
    for (let k = 0; k < 6; k++) {
      const h = 4 + ((t * 0.5 + k * 7) % 9),
        xx = X - 4 + k * 1.6 + Math.sin(t * 0.2 + k) * 1;
      ctx.fillStyle = k % 2 ? '#ffcf4a' : '#ff8a2a';
      ctx.fillRect(xx | 0, (f.y - h) | 0, 2, h | 0);
    }
    ctx.fillStyle = '#fff6c0';
    ctx.fillRect(X - 1, f.y - 4, 3, 3);
  }
  floorTiles(cam, '#e6e0ee', '#c8bcd8', '#ffffff', 60);
  ctx.fillStyle = '#d4cce2';
  for (let i = 0; i < 18; i++) {
    const X = (((i * 61 - Math.round(c)) % LW) + LW) % LW;
    ctx.fillRect(X, GYS + 3 + ((i * 5) % 20), 12, 1);
    ctx.fillRect(X + 10, GYS + 4 + ((i * 5) % 20), 6, 1);
  }
  ctx.fillStyle = 'rgba(255,240,200,.12)';
  ctx.fillRect(0, GYS + 1, LW, 8);
  const nx = -Math.round(c * 1.2 + t * 0.2) % 200;
  ctx.globalAlpha = 0.85;
  ctx.drawImage(T.near, nx, LH - 30);
  ctx.globalAlpha = 1;
}

/* interfaz común de escenario: el índice lo carga bajo demanda */
export default { build: buildOlympus, draw: drawOlympus };
