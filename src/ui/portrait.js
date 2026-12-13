/* Choque de Leyendas · ui/portrait (generado a partir del index.html monolítico v1.4.0) */
import { K } from '../engine/constants.js';
import { BASE, PS } from '../engine/poses.js';
import { ctx } from '../render/canvas.js';
import { skel } from '../render/skeleton.js';
import { mk, sprite } from '../render/sprites.js';

export const PORT = new Map();
export function portrait(c, face, W, H, s, hy, pose) {
  const k = c.name + (c.isAlt ? '*' : '') + '|' + face + '|' + W + 'x' + H + '|' + s + '|' + hy + '|' + (pose || '');
  let cv = PORT.get(k);
  if (cv && cv.ok) return cv;
  cv = mk(W, H);
  const g = cv.getContext('2d');
  g.imageSmoothingEnabled = false;
  const p = c.sheet
    ? { an: pose === 'win' ? 'win' : 'idle', af: 0 }
    : { ...BASE, ...(pose ? PS[pose] : c.idleMod || {}), tw: 0.6, mo: pose === 'win' ? 0.6 : 0.1 };
  const sp = sprite('__pt', c, p, 7, K * s, face, false, 1, k, 420);
  let up,
    hx = 0;
  if (c.sheet) up = (c.vh || c.anims.idle.fh * 0.7) * c.scale * s * 0.88;
  else {
    const S = skel(p),
      z = c.sz * K * s;
    up = -S.head[1] * z;
    hx = S.head[0] * z * face;
  }
  g.drawImage(sp[0], Math.round(W / 2 - sp[1] - hx), Math.round(hy + up - sp[2]));
  cv.ok = !c.sheet || c.anims.idle.ok;
  PORT.set(k, cv);
  return cv;
}
export const short = (c) => c.short || c.name;
export function panel(x, y, w, h, c, t, dir) {
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();
  const g = ctx.createLinearGradient(x, y, x, y + h);
  g.addColorStop(0, c.dk2 || '#100818');
  g.addColorStop(1, c.dk || '#201030');
  ctx.fillStyle = g;
  ctx.fillRect(x, y, w, h);
  ctx.globalAlpha = 0.22;
  ctx.fillStyle = c.glow;
  for (let i = -4; i < 10; i++) {
    const xx = x + ((i * 26 + t * (dir || 1) * 1.5) % (w + 60)) - 30;
    ctx.beginPath();
    ctx.moveTo(xx, y + h);
    ctx.lineTo(xx + 10, y + h);
    ctx.lineTo(xx + 40, y);
    ctx.lineTo(xx + 30, y);
    ctx.fill();
  }
  ctx.globalAlpha = 0.5;
  const rg = ctx.createRadialGradient(x + w / 2, y + h * 0.35, 4, x + w / 2, y + h * 0.35, w * 0.7);
  rg.addColorStop(0, c.glow);
  rg.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = rg;
  ctx.fillRect(x, y, w, h);
  ctx.globalAlpha = 1;
  ctx.restore();
}
export function frameBox(x, y, w, h, col) {
  ctx.fillStyle = '#000';
  ctx.fillRect(x - 2, y - 2, w + 4, 2);
  ctx.fillRect(x - 2, y + h, w + 4, 2);
  ctx.fillRect(x - 2, y, 2, h);
  ctx.fillRect(x + w, y, 2, h);
  ctx.strokeStyle = col;
  ctx.lineWidth = 1;
  ctx.strokeRect(x - 0.5, y - 0.5, w + 1, h + 1);
}
export function icon(c, x, y, sz, face, dead) {
  const p = portrait(c, face, sz, sz, sz > 30 ? 1.4 : 1, Math.round(sz * 0.5), '');
  ctx.fillStyle = c.dk2 || '#100818';
  ctx.fillRect(x, y, sz, sz);
  ctx.fillStyle = (c.glow || '#fff') + '44';
  ctx.fillRect(x, y + sz * 0.55, sz, sz * 0.45);
  if (dead) ctx.globalAlpha = 0.35;
  ctx.drawImage(p, x, y);
  ctx.globalAlpha = 1;
  frameBox(x, y, sz, sz, dead ? '#5a4a6a' : c.glow);
}
