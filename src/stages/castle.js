/* Choque de Leyendas · stages/castle (generado a partir del index.html monolítico v1.4.0) */
import { sfx } from '../audio/sfx.js';
import { GYS, K, LH, LW } from '../engine/constants.js';
import { SET } from '../engine/moves.js';
import { G } from '../engine/state.js';
import { ctx } from '../render/canvas.js';

import { mk } from '../render/sprites.js';
import { disc, px } from './roof.js';
import { floorTiles, ridge, rng, skyBands } from './util.js';

export let CASTLE = null;
export function buildCastle() {
  const R = rng(97);
  const T = (CASTLE = {});
  let c = (T.sky = mk(LW, GYS)),
    x = c.getContext('2d');
  skyBands(x, LW, GYS, ['#06040c', '#0a0612', '#10081a', '#170a22', '#1f0c2a', '#2a0f30', '#381236', '#46163a'], 1);
  for (let i = 0; i < 60; i++) px(x, (R() * LW) | 0, (R() * 90) | 0, 1, 1, R() < 0.3 ? '#cdb8e0' : '#6a5a80');
  const mx = 92,
    my = 54;
  x.globalAlpha = 0.08;
  disc(x, mx, my, 40, '#ff6a4a');
  x.globalAlpha = 0.14;
  disc(x, mx, my, 30, '#ff4a3a');
  x.globalAlpha = 1;
  disc(x, mx, my, 24, '#c8382c');
  disc(x, mx - 3, my - 3, 20, '#e0503a');
  for (const [a, b, r] of [
    [-8, -6, 5],
    [6, 4, 4],
    [-2, 10, 3],
    [10, -10, 3],
  ])
    disc(x, mx + a, my + b, r, '#a82c24');
  c = T.far = mk(560, GYS);
  x = c.getContext('2d');
  ridge(x, 560, 92, 60, '#1c1026', '#281634', R, 3);
  /* castillo en el risco: torres, almenas y ventanas encendidas */
  const cx = 330,
    base = 118;
  T.win = [];
  for (let i = 0; i < 26; i++) px(x, cx - 60 + i * 5, base - (i % 5) * 2 + 20, 6, GYS, '#0c0812');
  const tower = (tx, w, h, spire) => {
    px(x, tx, base - h, w, h + 40, '#0c0812');
    for (let k = 0; k < w; k += 3) px(x, tx + k, base - h - 2, 2, 2, '#0c0812');
    if (spire) {
      for (let k = 0; k < spire; k++)
        px(
          x,
          tx + w / 2 - (w / 2 + 1) * (1 - k / spire),
          base - h - k,
          Math.max(1, (w + 2) * (1 - k / spire)),
          1,
          '#0c0812',
        );
    }
    for (let yy = base - h + 6; yy < base + 10; yy += 11)
      if (R() < 0.6) T.win.push({ x: tx + w / 2 - 1, y: yy, p: R() * 7 });
  };
  tower(cx - 52, 10, 40, 14);
  tower(cx - 30, 14, 58, 22);
  tower(cx - 8, 22, 44, 0);
  tower(cx + 20, 12, 72, 28);
  tower(cx + 40, 9, 34, 12);
  px(x, cx - 56, base - 18, 110, 30, '#0c0812');
  for (let k = 0; k < 110; k += 4) px(x, cx - 56 + k, base - 20, 2, 2, '#0c0812');
  c = T.mid = mk(720, GYS);
  x = c.getContext('2d');
  T.cand = [];
  /* muro gótico con arcos ojivales abiertos al cielo */
  for (let bx = 0; bx < 720; bx += 90) {
    px(x, bx, GYS - 110, 90, 98, '#221a2c');
    for (let yy = GYS - 108; yy < GYS - 12; yy += 7)
      for (let k = (((yy / 7) | 0) % 2) * 6; k < 90; k += 12) px(x, bx + k, yy, 11, 1, '#2c2238');
    const ax = bx + 22,
      aw = 46,
      ab = GYS - 22,
      at = GYS - 92;
    x.save();
    x.globalCompositeOperation = 'destination-out';
    x.beginPath();
    x.moveTo(ax, ab);
    x.lineTo(ax, at + 20);
    x.quadraticCurveTo(ax, at, ax + aw / 2, at - 6);
    x.quadraticCurveTo(ax + aw, at, ax + aw, at + 20);
    x.lineTo(ax + aw, ab);
    x.fill();
    x.restore();
    x.strokeStyle = '#3a2e48';
    x.lineWidth = 2;
    x.beginPath();
    x.moveTo(ax, ab);
    x.lineTo(ax, at + 20);
    x.quadraticCurveTo(ax, at, ax + aw / 2, at - 6);
    x.quadraticCurveTo(ax + aw, at, ax + aw, at + 20);
    x.lineTo(ax + aw, ab);
    x.stroke();
    px(x, ax + aw / 2 - 1, at - 4, 2, ab - at + 4, '#221a2c');
    px(x, ax, at + 34, aw, 2, '#221a2c');
    if (R() < 0.5) {
      px(x, bx + 2, GYS - 110, 4, -6, '#221a2c');
    }
    T.cand.push({ x: bx + 8, y: GYS - 34 }, { x: bx + 82, y: GYS - 34 });
  }
  for (let k = 0; k < 720; k += 6) if (R() < 0.4) px(x, k, GYS - 112 - ((R() * 6) | 0), 5, 6, '#221a2c');
  /* balaustrada */
  px(x, 0, GYS - 26, 720, 4, '#3a2e48');
  px(x, 0, GYS - 26, 720, 1, '#54466a');
  for (let k = 2; k < 720; k += 9) {
    px(x, k, GYS - 22, 5, 10, '#2c2238');
    px(x, k + 1, GYS - 20, 3, 6, '#3a2e48');
  }
  px(x, 0, GYS - 12, 720, 12, '#1a1422');
  /* árboles muertos */
  c = T.tree = mk(90, GYS);
  x = c.getContext('2d');
  const br = (x0, y0, a, l, w) => {
    if (l < 4) return;
    const x1 = x0 + Math.cos(a) * l,
      y1 = y0 + Math.sin(a) * l;
    x.strokeStyle = '#08060c';
    x.lineWidth = w;
    x.beginPath();
    x.moveTo(x0, y0);
    x.lineTo(x1, y1);
    x.stroke();
    br(x1, y1, a - 0.45 - R() * 0.3, l * 0.72, Math.max(1, w * 0.65));
    br(x1, y1, a + 0.35 + R() * 0.3, l * 0.66, Math.max(1, w * 0.6));
  };
  br(45, GYS, -Math.PI / 2, 40, 6);
  T.bats = Array.from({ length: 9 }, () => ({ x: R() * LW, y: 20 + R() * 60, v: 0.3 + R() * 0.5, p: R() * 7 }));
  T.bolt = 0;
}
export function drawCastle(cam, t) {
  const c = cam * K,
    T = CASTLE;
  ctx.drawImage(T.sky, 0, 0);
  for (let k = 0; k < 5; k++) {
    const y = 40 + k * 9,
      xx = ((k * 131 + t * (0.08 + k * 0.03)) % (LW + 160)) - 80;
    ctx.fillStyle = k % 2 ? 'rgba(40,20,50,.75)' : 'rgba(70,30,60,.6)';
    ctx.fillRect(Math.round(xx), y, 70 + k * 10, 3);
    ctx.fillRect(Math.round(xx) + 10, y - 1, 50, 1);
  }
  if (T.bolt > 0) {
    T.bolt--;
    ctx.fillStyle = `rgba(220,200,255,${SET.calm ? 0 : (T.bolt / 14) * 0.5})`;
    ctx.fillRect(0, 0, LW, GYS);
    if (T.bolt > 8) {
      ctx.strokeStyle = '#f4ecff';
      ctx.lineWidth = 1;
      ctx.beginPath();
      let bx = T.bx,
        by = 0;
      ctx.moveTo(bx, by);
      while (by < 100) {
        bx += (Math.random() - 0.5) * 14;
        by += 6 + Math.random() * 8;
        ctx.lineTo(bx | 0, by | 0);
      }
      ctx.stroke();
    }
  } else if (Math.random() < 0.0035) {
    T.bolt = 14;
    T.bx = 60 + Math.random() * (LW - 120);
    if (G.scr === 'fight') sfx('thunder');
  }
  ctx.drawImage(T.far, -Math.round(c * 0.22), 0);
  for (const w of T.win) {
    const X = w.x - Math.round(c * 0.22);
    if ((t * 0.02 + w.p) % 5 > 0.15) {
      ctx.fillStyle = Math.sin(t * 0.13 + w.p) > -0.7 ? '#ffb84a' : '#c87a2a';
      ctx.fillRect(X, w.y, 2, 3);
    }
  }
  for (const b of T.bats) {
    const X = Math.round((b.x + t * b.v) % (LW + 40)) - 20,
      Y = Math.round(b.y + Math.sin(t * 0.07 + b.p) * 5),
      f = ((t + b.p * 9) >> 2) % 2;
    ctx.fillStyle = '#050308';
    ctx.fillRect(X - 1, Y, 3, 2);
    if (f) {
      ctx.fillRect(X - 4, Y - 2, 3, 1);
      ctx.fillRect(X + 2, Y - 2, 3, 1);
      ctx.fillRect(X - 2, Y - 1, 1, 1);
      ctx.fillRect(X + 2, Y - 1, 1, 1);
    } else {
      ctx.fillRect(X - 4, Y + 1, 3, 1);
      ctx.fillRect(X + 2, Y + 1, 3, 1);
    }
  }
  const ox = -Math.round(c * 0.55);
  ctx.drawImage(T.mid, ox, 0);
  for (const k of T.cand) {
    const X = k.x + ox;
    if (X < -10 || X > LW + 10) continue;
    ctx.fillStyle = '#4a3a2a';
    ctx.fillRect(X - 3, k.y + 6, 7, 2);
    ctx.fillRect(X, k.y, 1, 8);
    ctx.fillRect(X - 3, k.y, 1, 6);
    ctx.fillRect(X + 3, k.y, 1, 6);
    for (const d of [-3, 0, 3]) {
      const fl = Math.round(Math.sin(t * 0.3 + d + k.x) * 1);
      ctx.fillStyle = 'rgba(255,160,60,.16)';
      ctx.fillRect(X + d - 3, k.y - 9, 7, 8);
      ctx.fillStyle = '#ffcf6a';
      ctx.fillRect(X + d, k.y - 3 + fl, 1, 2);
      ctx.fillStyle = '#fff3c0';
      ctx.fillRect(X + d, k.y - 2, 1, 1);
      ctx.fillStyle = '#e8e0d0';
      ctx.fillRect(X + d, k.y - 1, 1, 2);
    }
  }
  for (let k = 0; k < 3; k++) {
    const xx = ((k * 170 + t * 0.25) % (LW + 220)) - 110;
    ctx.fillStyle = 'rgba(150,130,180,.13)';
    ctx.fillRect(Math.round(xx), GYS - 30 + k * 5, 140, 6);
  }
  floorTiles(cam, '#2a2232', '#1c1624', '#4a3e58', 36);
  for (let i = 0; i < 40; i++) {
    const X = (((i * 53 - Math.round(c)) % LW) + LW) % LW,
      Y = GYS + 4 + ((i * 7) % (LH - GYS - 6));
    ctx.fillStyle = '#3a3046';
    ctx.fillRect(X, Y, 4, 2);
  }
  ctx.drawImage(T.tree, (-Math.round(c * 1.15) % 640) + 560, 0);
}

/* interfaz común de escenario: el índice lo carga bajo demanda */
export default { build: buildCastle, draw: drawCastle };
