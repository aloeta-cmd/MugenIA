/* Choque de Leyendas · stages/temple (generado a partir del index.html monolítico v1.4.0) */
import { GYS, K, LW } from '../engine/constants.js';
import { ctx } from '../render/canvas.js';
import { mk } from '../render/sprites.js';
import { disc, px } from './roof.js';
import { floorTiles, ridge, rng, skyBands } from './util.js';

export let TEMPLE = null;
export function pagoda(x, cx, base, lv, sc, wall, roof, trim) {
  for (let i = 0; i < lv; i++) {
    const w = Math.round((30 - i * 5) * sc),
      h = Math.round(9 * sc),
      y = base - (i + 1) * Math.round(13 * sc);
    px(x, cx - w / 2 + 3, y + 3, w - 6, h, wall);
    for (let k = 0; k < 4; k++) px(x, cx - w / 2 + 3, y + 4 + k, w - 6, 1, k % 2 ? trim : wall);
    const rw = w + Math.round(8 * sc);
    px(x, cx - rw / 2, y, rw, Math.max(2, Math.round(3 * sc)), roof);
    px(x, cx - rw / 2 - 2, y - 1, 3, 2, roof);
    px(x, cx + rw / 2 - 1, y - 1, 3, 2, roof);
    px(x, cx - rw / 2 + 2, y - 2, rw - 4, 2, roof);
  }
  px(x, cx - 1, base - lv * Math.round(13 * sc) - 10, 2, 10, trim);
}
export function buildTemple() {
  const R = rng(71);
  const T = (TEMPLE = {});
  let c = (T.sky = mk(LW, GYS)),
    x = c.getContext('2d');
  skyBands(
    x,
    LW,
    GYS,
    ['#26305e', '#34407a', '#4c5490', '#6e6a9e', '#9a7ea2', '#c8909c', '#e8a494', '#f6be98', '#fcd8a8', '#fde6bc'],
    1,
  );
  disc(x, 300, 58, 15, '#fff3d6');
  disc(x, 300, 58, 12, '#fffaf0');
  x.globalAlpha = 0.12;
  disc(x, 300, 58, 26, '#ffe6b0');
  x.globalAlpha = 1;
  for (let i = 0; i < 14; i++) {
    x.fillStyle = R() < 0.5 ? '#e8d8f0' : '#cdb8dc';
    const y = (10 + R() * 60) | 0,
      xx = (R() * LW) | 0,
      w = (20 + R() * 60) | 0;
    x.fillRect(xx, y, w, 1);
    x.fillRect(xx + 5, y - 1, w - 12, 1);
  }
  c = T.far = mk(560, GYS);
  x = c.getContext('2d');
  ridge(x, 560, 60, 70, '#7a6c9c', '#9a8cb6', R, 1, '#e8e0f4');
  x.globalAlpha = 0.55;
  px(x, 0, 108, 560, 10, '#e6c8c4');
  px(x, 0, 116, 560, 8, '#f0d4c8');
  x.globalAlpha = 1;
  const Y2 = ridge(x, 560, 104, 60, '#4e4a7a', '#68609a', R, 2);
  const pk = Y2.indexOf(Math.min(...Y2.slice(80, 480)));
  pagoda(x, pk, Y2[pk] + 3, 5, 0.7, '#2a2848', '#1a1834', '#c8604a');
  x.globalAlpha = 0.5;
  px(x, 0, 150, 560, 14, '#e8c8c4');
  x.globalAlpha = 1;
  ridge(x, 560, 140, 40, '#2e2c50', '#3e3a64', R, 2);
  c = T.mid = mk(720, GYS);
  x = c.getContext('2d');
  T.lan = [];
  const hall = (bx, w) => {
    const top = GYS - 62;
    px(x, bx - 4, GYS - 12, w + 8, 12, '#5a5048');
    px(x, bx - 4, GYS - 12, w + 8, 1, '#8a7c6a');
    for (let k = 0; k < w; k += 8) px(x, bx + k, GYS - 8, 1, 8, '#463e38');
    px(x, bx, top + 10, w, GYS - 12 - top - 10, '#e6d4ae');
    for (let k = 0; k < w; k += 4) px(x, bx + k, top + 12, 1, GYS - 26 - top, '#c8b48c');
    for (let yy = top + 16; yy < GYS - 14; yy += 5) px(x, bx, yy, w, 1, '#c8b48c');
    for (let k = 0; k <= w; k += Math.round(w / 4)) {
      px(x, bx + k - 2, top + 8, 5, GYS - 12 - top - 8, '#a82a22');
      px(x, bx + k - 2, top + 8, 1, GYS - 20 - top, '#d2463a');
    }
    for (let r = 0; r < 12; r++) {
      const ww = w + 30 - r * 2 + (r < 3 ? (3 - r) * 3 : 0);
      px(x, bx + w / 2 - ww / 2, top + 8 - r, ww, 1, r % 3 ? '#24403c' : '#2e524c');
    }
    px(x, bx - 18, top + 4, 6, 3, '#24403c');
    px(x, bx + w + 12, top + 4, 6, 3, '#24403c');
    px(x, bx - 20, top + 2, 3, 2, '#2e524c');
    px(x, bx + w + 17, top + 2, 3, 2, '#2e524c');
    px(x, bx + w / 2 - w * 0.35, top - 4, w * 0.7, 2, '#c8a040');
    for (let r = 0; r < 9; r++) {
      const ww = w * 0.6 - r * 2;
      px(x, bx + w / 2 - ww / 2, top - 6 - r, ww, 1, r % 3 ? '#24403c' : '#2e524c');
    }
    px(x, bx + w / 2 - ww0(w), top - 10, 4, 2, '#2e524c');
    T.lan.push({ x: bx - 10, y: top + 16 }, { x: bx + w + 10, y: top + 16 });
  };
  const ww0 = (w) => w * 0.3 + 4;
  const tree = (bx) => {
    for (let k = 0; k < 44; k++) px(x, bx + Math.round(Math.sin(k * 0.15) * 3), GYS - 12 - k, 4, 1, '#3a2420');
    px(x, bx - 12, GYS - 40, 14, 2, '#3a2420');
    px(x, bx + 2, GYS - 48, 16, 2, '#3a2420');
    for (let i = 0; i < 26; i++) {
      const xx = bx - 22 + R() * 48,
        yy = GYS - 66 + R() * 30,
        r = (4 + R() * 7) | 0;
      disc(x, xx | 0, yy | 0, r, R() < 0.5 ? '#e88aa8' : '#f4a8c0');
    }
    for (let i = 0; i < 14; i++) {
      disc(x, (bx - 18 + R() * 40) | 0, (GYS - 68 + R() * 20) | 0, (2 + R() * 4) | 0, '#ffd0de');
    }
  };
  hall(40, 120);
  tree(222);
  hall(300, 140);
  tree(500);
  hall(560, 120);
  c = T.gate = mk(80, GYS);
  x = c.getContext('2d'); /* torii en primer plano */
  px(x, 10, GYS - 96, 6, 96, '#b8281e');
  px(x, 64, GYS - 96, 6, 96, '#b8281e');
  px(x, 11, GYS - 96, 1, 96, '#e0463a');
  px(x, 65, GYS - 96, 1, 96, '#e0463a');
  px(x, 2, GYS - 104, 76, 6, '#1e1a1a');
  px(x, 0, GYS - 106, 4, 3, '#1e1a1a');
  px(x, 76, GYS - 106, 4, 3, '#1e1a1a');
  px(x, 6, GYS - 98, 68, 4, '#b8281e');
  px(x, 6, GYS - 86, 68, 4, '#b8281e');
  px(x, 36, GYS - 98, 8, 16, '#1e1a1a');
  px(x, 37, GYS - 96, 6, 12, '#c8a040');
}
export function drawTemple(cam, t) {
  const c = cam * K,
    T = TEMPLE;
  ctx.drawImage(T.sky, 0, 0);
  for (let k = 0; k < 6; k++) {
    const y = 24 + k * 11,
      xx = ((k * 97 + t * (0.05 + k * 0.02)) % (LW + 120)) - 60;
    ctx.fillStyle = 'rgba(255,236,226,.28)';
    ctx.fillRect(Math.round(xx), y, 50 + k * 8, 2);
    ctx.fillRect(Math.round(xx) + 8, y - 1, 30 + k * 6, 1);
  }
  ctx.drawImage(T.far, -Math.round(c * 0.22), 0);
  for (let k = 0; k < 3; k++) {
    const xx = ((k * 180 + t * 0.12) % (LW + 200)) - 100;
    ctx.fillStyle = 'rgba(240,212,204,.35)';
    ctx.fillRect(Math.round(xx), 138 + k * 6, 120, 3);
  }
  const ox = -Math.round(c * 0.55);
  ctx.drawImage(T.mid, ox, 0);
  for (const L of T.lan) {
    const X = L.x + ox,
      sw = Math.round(Math.sin(t * 0.04 + L.x) * 1.5);
    if (X < -20 || X > LW + 20) continue;
    ctx.fillStyle = '#1e1a1a';
    ctx.fillRect(X, L.y - 8, 1, 8);
    ctx.fillStyle = 'rgba(255,170,80,.18)';
    ctx.fillRect(X - 8 + sw, L.y - 4, 17, 18);
    ctx.fillStyle = '#d8402a';
    ctx.fillRect(X - 3 + sw, L.y, 7, 9);
    ctx.fillStyle = '#ff9a4a';
    ctx.fillRect(X - 2 + sw, L.y + 2, 5, 5);
    ctx.fillStyle = '#1e1a1a';
    ctx.fillRect(X - 3 + sw, L.y, 7, 1);
    ctx.fillRect(X - 3 + sw, L.y + 8, 7, 1);
  }
  /* humo de incienso */
  for (let k = 0; k < 10; k++) {
    const p = (t * 0.4 + k * 14) % 140,
      X = Math.round(LW * 0.5 - ((c * 0.55) % LW) + Math.sin(p * 0.06 + k) * 4) + (k % 2) * 240,
      Y = GYS - 14 - p * 0.6;
    ctx.fillStyle = `rgba(230,220,240,${0.25 * (1 - p / 140)})`;
    ctx.fillRect(((X % LW) + LW) % LW, Y | 0, 2, 2);
  }
  floorTiles(cam, '#8a7c6a', '#6e6252', '#b8a88c', 48);
  ctx.fillStyle = 'rgba(255,210,180,.07)';
  ctx.fillRect(0, GYS + 1, LW, 10);
  const gx = (-Math.round(c * 1.15) % 700) + 500;
  ctx.drawImage(T.gate, gx, 0);
}

/* interfaz común de escenario: el índice lo carga bajo demanda */
export default { build: buildTemple, draw: drawTemple };
