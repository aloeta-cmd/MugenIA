/* Choque de Leyendas · stages/roof (generado a partir del index.html monolítico v1.4.0) */
import { GYS, K, LH, LW, PF, SW } from '../engine/constants.js';
import { ctx } from '../render/canvas.js';

import { mk } from '../render/sprites.js';

export let SKY = null,
  FAR = null,
  MID = null,
  CROWD = [],
  SIGN = null,
  LIGHTS = [];
export function px(x, X, Y, w, h, c) {
  x.fillStyle = c;
  x.fillRect(X | 0, Y | 0, w | 0, h | 0);
}
export function disc(x, cx, cy, r, c) {
  x.fillStyle = c;
  for (let dy = -r; dy <= r; dy++) {
    const hw = Math.round(Math.sqrt(r * r - dy * dy));
    x.fillRect(cx - hw, cy + dy, hw * 2 + 1, 1);
  }
}
export function buildStage() {
  let s = 11;
  const R = () => (s = (s * 16807) % 2147483647) / 2147483647;
  SKY = mk(LW, GYS);
  let x = SKY.getContext('2d');
  const band = ['#05020b', '#0a0418', '#110726', '#1a0b35', '#251044', '#331652', '#43205e', '#55296a'],
    bh = GYS / band.length;
  band.forEach((c, i) => {
    px(x, 0, Math.floor(i * bh), LW, Math.ceil(bh) + 1, c);
  });
  band.forEach((c, i) => {
    if (i === 0) return;
    const y0 = Math.floor(i * bh);
    x.fillStyle = c;
    for (let yy = -3; yy < 0; yy++)
      for (let xx = yy & 1; xx < LW; xx += yy === -3 ? 4 : 2) x.fillRect(xx, y0 + yy, 1, 1);
  });
  for (let i = 0; i < 70; i++) {
    px(x, R() * LW, R() * GYS * 0.5, 1, 1, R() < 0.2 ? '#ffffff' : '#8d7bb8');
  }
  FAR = mk(540, GYS);
  x = FAR.getContext('2d');
  for (let r = 40; r > 24; r -= 4) {
    x.globalAlpha = 0.08;
    disc(x, 360, 44, r, '#c9a8ff');
  }
  x.globalAlpha = 1;
  disc(x, 360, 44, 22, '#efe6ff');
  x.fillStyle = '#c8b6ea';
  for (let dy = -22; dy <= 22; dy++) {
    const hw = Math.round(Math.sqrt(484 - dy * dy));
    for (let xx = 0; xx < hw; xx++) {
      const X = 360 + hw - xx;
      if (xx < 5 + dy * 0.15 && (X + dy) & 1) x.fillRect(X, 44 + dy, 1, 1);
    }
  }
  for (const [a, b, r] of [
    [352, 38, 4],
    [366, 52, 3],
    [370, 34, 2],
    [350, 52, 2],
  ])
    disc(x, a, b, r, '#cbb9ea');
  let bx = 0;
  while (bx < 540) {
    const w = 14 + R() * 26,
      h = 28 + R() * 64,
      top = GYS - 14 - h;
    px(x, bx, top, w, h + 14, '#1c102b');
    px(x, bx, top, w, 1, '#2b1a3f');
    for (let wy = top + 3; wy < GYS - 18; wy += 4)
      for (let wx = bx + 2; wx < bx + w - 2; wx += 3)
        if (R() < 0.16) px(x, wx, wy, 1, 1, R() < 0.5 ? '#5b4a86' : '#7a5a3a');
    if (R() < 0.25) px(x, bx + w / 2, top - 10, 1, 10, '#1c102b');
    bx += w + R() * 3;
  }
  MID = mk(640, GYS);
  x = MID.getContext('2d');
  bx = -4;
  LIGHTS = [];
  SIGN = null;
  while (bx < 640) {
    const w = 34 + R() * 46,
      h = 40 + R() * 78,
      top = GYS - 24 - h;
    px(x, bx, top, w, h + 24, '#0f0918');
    px(x, bx, top, w, 2, '#2a1c3d');
    px(x, bx, top + 2, 1, h, '#1a1128');
    for (let wy = top + 6; wy < GYS - 30; wy += 7)
      for (let wx = bx + 4; wx < bx + w - 5; wx += 6)
        if (R() < 0.34) {
          const cc = R() < 0.66 ? '#ffbe6e' : R() < 0.5 ? '#78e6ff' : '#c878ff';
          px(x, wx, wy, 3, 4, cc);
          px(x, wx, wy + 3, 3, 1, '#00000055');
        } else px(x, wx, wy, 3, 4, '#171026');
    if (R() < 0.45) {
      const tx = (bx + w * 0.3) | 0;
      px(x, tx, top - 14, 14, 11, '#0f0918');
      px(x, tx + 1, top - 3, 1, 3, '#0f0918');
      px(x, tx + 12, top - 3, 1, 3, '#0f0918');
      px(x, tx - 1, top - 15, 16, 2, '#2a1c3d');
      for (let i = 0; i < 7; i++) px(x, tx + 7 - i, top - 15 - Math.floor(i / 1.3) + 0, i * 2 + 1, 1, '#0f0918');
    }
    if (R() < 0.4) {
      const ax = (bx + w * 0.7) | 0;
      px(x, ax, top - 22, 1, 22, '#2a1c3d');
      LIGHTS.push([ax, top - 23]);
    }
    if (!SIGN && bx > 220 && w > 44) SIGN = [(bx + w / 2) | 0, top + 12];
    bx += w + 3 + R() * 8;
  }
  CROWD = [];
  for (let i = 0; i < 46; i++) {
    CROWD.push({
      x: i * 15 + R() * 8,
      h: (12 + R() * 5) | 0,
      ph: R() * 7,
      arm: R() < 0.45,
      ph2: R() < 0.12,
      c: R() < 0.5 ? '#1d1230' : '#24173a',
    });
  }
}
export const rain = Array.from({ length: 90 }, () => ({
  x: Math.random() * LW,
  y: Math.random() * LH,
  s: 3 + Math.random() * 3,
}));
export const spl = [];
export let lt = 0;
export function drawRoof(cam, t) {
  const c = cam * K;
  if (SKY) ctx.drawImage(SKY, 0, 0);
  if (lt > 0 && lt % 3 !== 1) {
    ctx.fillStyle = 'rgba(200,180,255,.28)';
    ctx.fillRect(0, 0, LW, GYS);
  }
  if (FAR) ctx.drawImage(FAR, -Math.round(c * 0.25), 0);
  if (MID) {
    const ox = -Math.round(c * 0.55);
    ctx.drawImage(MID, ox, 0);
    for (const [a, b] of LIGHTS)
      if ((t >> 5) % 2 === 0) {
        ctx.fillStyle = '#ff3b4f';
        ctx.fillRect(a + ox, b, 1, 1);
        ctx.fillStyle = 'rgba(255,59,79,.35)';
        ctx.fillRect(a + ox - 1, b - 1, 3, 3);
      }
    if (SIGN) {
      const on = !(t % 170 < 6 || (t % 170 > 10 && t % 170 < 13));
      ctx.fillStyle = '#120a1d';
      ctx.fillRect(SIGN[0] + ox - 46, SIGN[1] - 3, 92, 14);
      ctx.strokeStyle = on ? '#ff5fa8' : '#4a2140';
      ctx.lineWidth = 1;
      ctx.strokeRect(SIGN[0] + ox - 45.5, SIGN[1] - 2.5, 91, 13);
      ctx.font = '8px ' + PF;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'top';
      if (on) {
        ctx.fillStyle = 'rgba(255,95,168,.25)';
        ctx.fillRect(SIGN[0] + ox - 50, SIGN[1] - 6, 100, 20);
      }
      ctx.fillStyle = on ? '#ffd0e6' : '#4a2140';
      ctx.fillText('HOTEL ONIX', SIGN[0] + ox, SIGN[1]);
    }
  }
  /* tejado vecino con público */
  const ox2 = -Math.round(c * 0.8);
  ctx.fillStyle = '#160d22';
  ctx.fillRect(0, GYS - 12, LW, 12);
  ctx.fillStyle = '#2b1d3d';
  ctx.fillRect(0, GYS - 12, LW, 1);
  for (const p of CROWD) {
    const X = p.x + ox2;
    if (X < -10 || X > LW + 10) continue;
    const bob = Math.round(Math.sin(t * 0.12 + p.ph) * 1.2 + (p.arm ? Math.max(0, Math.sin(t * 0.2 + p.ph)) * 1.5 : 0)),
      top = GYS - 12 - p.h - bob;
    ctx.fillStyle = p.c;
    ctx.fillRect(X, top + 4, 6, p.h - 4);
    ctx.fillRect(X + 1, top, 4, 4);
    ctx.fillStyle = '#3b2a55';
    ctx.fillRect(X + 1, top, 4, 1);
    ctx.fillRect(X, top + 4, 1, 3);
    if (p.arm) {
      ctx.fillStyle = p.c;
      const up = Math.sin(t * 0.2 + p.ph) > 0;
      ctx.fillRect(X - 1, up ? top - 3 : top + 4, 1, up ? 7 : 5);
      ctx.fillRect(X + 6, up ? top - 3 : top + 4, 1, up ? 7 : 5);
    }
    if (p.ph2 && ((t + p.x) | 0) % 40 < 30) {
      ctx.fillStyle = '#9ff3ff';
      ctx.fillRect(X + 6, top + 1, 1, 2);
    }
  }
  ctx.fillStyle = '#0d0815';
  ctx.fillRect(0, GYS - 4, LW, 4);
  for (let i = -(Math.round(c * 0.8) % 12); i < LW; i += 12) {
    ctx.fillStyle = '#2b1d3d';
    ctx.fillRect(i, GYS - 8, 1, 4);
  }
  ctx.fillRect(0, GYS - 8, LW, 1);
  /* suelo */
  ctx.fillStyle = '#231831';
  ctx.fillRect(0, GYS, LW, LH - GYS);
  ctx.fillStyle = '#2e2140';
  for (const yy of [3, 8, 15, 24]) ctx.fillRect(0, GYS + yy, LW, 1);
  ctx.fillStyle = '#2e2140';
  for (let wx = 0; wx <= SW; wx += 80) {
    const sx = (wx - cam) * K;
    for (let yy = 0; yy < LH - GYS; yy += 1) {
      const X = Math.round(LW / 2 + (sx - LW / 2) * (1 + (yy / (LH - GYS)) * 0.9));
      ctx.fillRect(X, GYS + yy, 1, 1);
    }
  }
  ctx.fillStyle = '#4a3766';
  ctx.fillRect(0, GYS, LW, 1);
  for (const wx of [260, 560, 860]) {
    const X = Math.round((wx - cam) * K);
    if (X < -40 || X > LW + 40) continue;
    ctx.fillStyle = '#160f21';
    ctx.fillRect(X - 22, GYS + 10, 44, 4);
    ctx.fillRect(X - 16, GYS + 9, 32, 6);
    ctx.fillStyle = (t >> 3) % 2 ? '#ff5fa8' : '#b04a86';
    ctx.fillRect(X - 8 + ((t >> 4) % 3), GYS + 11, 6, 1);
    ctx.fillStyle = '#78e6ff';
    ctx.fillRect(X + 5 - ((t >> 4) % 2), GYS + 12, 4, 1);
  }
  for (const wx of [30, SW - 90]) {
    const X = Math.round((wx - cam) * K);
    if (X < -40 || X > LW) continue;
    ctx.fillStyle = '#120b1a';
    ctx.fillRect(X, GYS - 18, 34, 18);
    ctx.fillStyle = '#2b1d3d';
    ctx.fillRect(X, GYS - 18, 34, 1);
    ctx.fillRect(X + 2, GYS - 15, 30, 4);
    ctx.fillStyle = '#0a0610';
    ctx.fillRect(X + 8, GYS - 9, 18, 8);
    ctx.fillStyle = '#3b2a55';
    const f = (t >> 2) % 2;
    ctx.fillRect(X + 16, GYS - 8 + f, 1, 6 - f * 2);
    ctx.fillRect(X + 10 + f * 2, GYS - 5, 12 - f * 4, 1);
  }
}
export function drawRain() {
  ctx.fillStyle = 'rgba(170,150,230,.45)';
  for (const r of rain) {
    for (let i = 0; i < r.s; i++) ctx.fillRect(Math.round(r.x - i * 0.4), Math.round(r.y + i), 1, 1);
  }
  ctx.fillStyle = 'rgba(190,170,255,.6)';
  for (const s of spl) {
    ctx.fillRect(s.x - 1, s.y - 1, 1, 1);
    ctx.fillRect(s.x + 1, s.y - 1, 1, 1);
  }
}
export function stepRain() {
  for (const r of rain) {
    r.y += r.s * 0.9;
    r.x -= 0.35 * r.s;
    if (r.y > GYS + Math.random() * (LH - GYS)) {
      if (spl.length < 30) spl.push({ x: r.x | 0, y: r.y | 0, l: 4 });
      r.y = -8;
      r.x = Math.random() * (LW + 40);
    }
  }
  for (let i = spl.length - 1; i >= 0; i--) if (--spl[i].l <= 0) spl.splice(i, 1);
  if (lt > 0) lt--;
  else if (Math.random() < 0.0022) lt = 12;
}

/* interfaz común de escenario: el índice lo carga bajo demanda */
export default { build: buildStage, draw: drawRoof };
