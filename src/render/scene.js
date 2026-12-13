/* Choque de Leyendas · render/scene (generado a partir del index.html monolítico v1.4.0) */
import { GY, GYS, K, LH, LW, PF, SX, SY } from '../engine/constants.js';
import { SET } from '../engine/moves.js';
import { BASE, PS } from '../engine/poses.js';
import { G } from '../engine/state.js';
import { ctx } from './canvas.js';
import { lily } from './human.js';
import { animFor } from './sheets.js';
import { blitS, sprite } from './sprites.js';

export function tx(s, x, y, size, fill, al) {
  s = String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/¡/g, '!');
  ctx.font = `${size}px ${PF}`;
  ctx.textAlign = al || 'center';
  ctx.textBaseline = 'top';
  x = Math.round(x);
  y = Math.round(y);
  const o = size >= 16 ? 2 : 1;
  ctx.fillStyle = '#000';
  for (const [dx, dy] of [
    [-o, 0],
    [o, 0],
    [0, -o],
    [0, o],
    [o, o],
    [-o, o],
    [o, -o],
    [-o, -o],
  ])
    ctx.fillText(s, x + dx, y + dy);
  ctx.fillStyle = fill;
  ctx.fillText(s, x, y);
}
export function grad(y, size, a, b) {
  const g = ctx.createLinearGradient(0, y, 0, y + size);
  g.addColorStop(0, a);
  g.addColorStop(0.55, a);
  g.addColorStop(0.56, b);
  g.addColorStop(1, b);
  return g;
}
export function shadow(sx, h, bw) {
  const k = Math.max(0.35, 1 - h / 260),
    w = Math.round((bw || 30) * k);
  ctx.fillStyle = 'rgba(0,0,0,.45)';
  ctx.fillRect(sx - w, GYS + 1, w * 2, 2);
  ctx.fillRect(sx - w + 4, GYS, w * 2 - 8, 1);
  ctx.fillRect(sx - w + 4, GYS + 3, w * 2 - 8, 1);
}
export function idlePose(t, k, c) {
  const p = { ...BASE, ...((c && c.idleMod) || {}) };
  p.lean += 2 * Math.sin(t * 0.07 + k);
  p.fa2 += 6 * Math.sin(t * 0.07 + k);
  p.tw = 0.6;
  return p;
}
export function winPose(t) {
  const p = { ...BASE, ...PS.win };
  p.fa1 += 8 * Math.sin(t * 0.15);
  p.an = 'win';
  return p;
}
export function drawFighters() {
  const all = [...G.gh.map((g) => g.f), ...G.as.map((a) => a.f), ...G.f];
  for (const f of all) shadow(SX(f.x), f.y, f.c.shw);
  const fs = all
    .map((f, i) => [f, i])
    .sort((p, q) => (p[0].st === 'attack') - (q[0].st === 'attack') || p[1] - q[1])
    .map((p) => p[0]);
  for (const f of fs) {
    const sx = SX(f.x),
      sy = SY(GY - f.y);
    if (sx < -150 || sx > LW + 150) continue;
    if (f.st === 'attack' && f.mv.id === 'X' && !f.c.hum) {
      ctx.fillStyle = f.c.glow + '44';
      for (let r = 60; r > 10; r -= 14) {
        ctx.beginPath();
        ctx.arc(sx, sy - 60, r, 0, 7);
        ctx.fill();
      }
    }
    const isAs = f !== G.f[0] && f !== G.f[1];
    if (f.inv > 0 && f.inv < 99 && f.t % 4 < 2) ctx.globalAlpha = 0.5;
    if (f.st === 'intro' && f.c.intro === 'fade') ctx.globalAlpha = Math.min(1, Math.max(0, (f.t - 8) / 30));
    const pz = f.c.sheet
      ? (() => {
          const [a, fi] = animFor(f);
          return { an: a, af: fi };
        })()
      : f.pose;
    const sp = sprite('f' + f.uid, f.c, pz, G.pt + f.uid * 40, K, f.face, f.flash > 0, 3, f.st + (f.mv ? f.mv.id : ''));
    /* estiramiento/aplastamiento; los personajes de hoja sin animación de agachado se agachan aplastándose */
    let kx = 1 + (f.sq || 0),
      ky = 1 - (f.sq || 0);
    if (
      f.c.sheet &&
      !f.c.anims.crouch &&
      (f.st === 'crouch' ||
        (f.st === 'bstun' && f.bLow) ||
        (f.st === 'attack' && f.mv && (f.mv.id === 'cP' || f.mv.id === 'cK')))
    ) {
      ky *= 0.74;
      kx *= 1.06;
    }
    const jx = G.hs > 0 && f === G.vic ? (G.hs & 2 ? 2 : -2) : 0,
      al = ctx.globalAlpha;
    if (f.tr && f.tr.length) {
      for (let i = 0; i < f.tr.length; i++) {
        const q = f.tr[i];
        ctx.globalAlpha = al * (0.12 + 0.07 * i);
        blitS(sp, SX(q.x), SY(GY - q.y), kx, ky);
      }
      ctx.globalAlpha = al;
    }
    blitS(sp, sx + jx, sy, kx, ky);
    ctx.globalAlpha = 1;
    if (f.c.hum && f.st === 'attack') drawSuperFx(f);
    if (isAs && G.as.some((a) => a.f === f && a.ph !== 'out')) {
      ctx.fillStyle = f.c.glow;
      ctx.fillRect(sx - 1, sy - 150, 3, 3);
    }
  }
}
export function drawSwipes() {
  for (const f of [...G.f, ...G.as.map((a) => a.f)]) {
    const m = f.mv;
    if (f.st !== 'attack' || !m || !m.dmg || m.ext || m.vx || m.id === 'X') continue;
    const t = f.t - m.s;
    if (t < 0 || t > m.a + 3) continue;
    const pr = t / (m.a + 3),
      F = f.face,
      yc = f.y + (m.yB + m.yT) / 2;
    const cx = SX(f.x + F * 8),
      cy = SY(GY - yc - 10),
      R = Math.max(10, m.x1 * K * 0.8);
    const a0 = F > 0 ? -1.25 : Math.PI + 1.25,
      span = (m.h === 'low' ? 1.2 : 1.75) * Math.min(1, pr * 1.8 + 0.3),
      a1 = F > 0 ? a0 + span : a0 - span;
    ctx.globalAlpha = Math.max(0, 1 - pr);
    ctx.lineCap = 'butt';
    ctx.strokeStyle = f.c.glow;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(cx, cy, R, a0, a1, F < 0);
    ctx.stroke();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(cx, cy, R, a0 + (a1 - a0) * 0.35, a1, F < 0);
    ctx.stroke();
    ctx.globalAlpha = 1;
  }
}
export function drawProj() {
  for (const p of G.proj) {
    const sx = SX(p.x),
      sy = SY(GY - p.y),
      c = p.o.c,
      dr = Math.sign(p.vx);
    if (p.k === 'bats') {
      for (let i = 0; i < 5; i++) {
        const bx = sx - dr * i * 8 + Math.round(Math.sin(p.t * 0.3 + i * 2) * 3),
          by = sy + Math.round(Math.cos(p.t * 0.35 + i * 1.7) * 7) - ((i * 5) % 9),
          w = ((p.t + i * 3) >> 2) % 2;
        ctx.fillStyle = '#0a0610';
        ctx.fillRect(bx - 1, by - 1, 3, 3);
        ctx.fillRect(bx - 5, by - 1 - w * 2, 4, 2);
        ctx.fillRect(bx + 2, by - 1 - w * 2, 4, 2);
        ctx.fillRect(bx - 6, by - 2 - w * 3, 1, 2);
        ctx.fillRect(bx + 6, by - 2 - w * 3, 1, 2);
        ctx.fillStyle = '#ff3a4a';
        ctx.fillRect(bx + dr, by - 1, 1, 1);
      }
    } else if (p.k === 'arrow') {
      ctx.fillStyle = '#0a0610';
      ctx.fillRect(Math.min(sx, sx - dr * 22), sy - 1, 23, 3);
      ctx.fillStyle = '#d9c39a';
      ctx.fillRect(Math.min(sx, sx - dr * 20), sy, 21, 1);
      ctx.fillStyle = '#c9d3de';
      ctx.fillRect(sx + dr * 1 - 1, sy - 2, 3, 5);
      ctx.fillRect(sx + dr * 3, sy - 1, 1, 3);
      ctx.fillStyle = '#c0392b';
      ctx.fillRect(sx - dr * 22 - 1, sy - 3, 4, 2);
      ctx.fillRect(sx - dr * 22 - 1, sy + 2, 4, 2);
      ctx.fillStyle = 'rgba(157,255,94,.35)';
      ctx.fillRect(Math.min(sx - dr * 40, sx - dr * 24), sy, 18, 1);
    } else if (p.k === 'bolt') {
      ctx.strokeStyle = '#7fd4ff';
      ctx.lineWidth = 3;
      const pts = [];
      for (let i = 0; i < 7; i++) pts.push([sx - dr * i * 7, sy + (i ? Math.round((Math.random() - 0.5) * 10) : 0)]);
      ctx.beginPath();
      ctx.moveTo(...pts[0]);
      for (const q of pts) ctx.lineTo(...q);
      ctx.stroke();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.fillStyle = 'rgba(127,212,255,.35)';
      ctx.beginPath();
      ctx.arc(sx, sy, 10, 0, 7);
      ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.fillRect(sx - 3, sy - 3, 6, 6);
    } else if (p.k === 'pumpkin') {
      const r = 7;
      ctx.fillStyle = '#0a0610';
      ctx.beginPath();
      ctx.arc(sx, sy, r + 1, 0, 7);
      ctx.fill();
      ctx.fillStyle = '#e8741c';
      ctx.beginPath();
      ctx.arc(sx, sy, r, 0, 7);
      ctx.fill();
      ctx.fillStyle = '#b04e10';
      ctx.fillRect(sx - 1, sy - r, 2, r * 2);
      ctx.fillStyle = '#ffe25a';
      ctx.fillRect(sx - 4, sy - 3, 2, 2);
      ctx.fillRect(sx + 2, sy - 3, 2, 2);
      ctx.fillRect(sx - 3, sy + 2, 6, 1);
      ctx.fillStyle = '#3a5a1a';
      ctx.fillRect(sx, sy - r - 2, 2, 3);
    } else if (p.k === 'axe') {
      ctx.save();
      ctx.translate(sx, sy);
      ctx.rotate(p.t * 0.45 * dr);
      ctx.fillStyle = '#0a0610';
      ctx.fillRect(-9, -2, 18, 4);
      ctx.fillStyle = '#6a4a2a';
      ctx.fillRect(-8, -1, 16, 2);
      ctx.fillStyle = '#0a0610';
      ctx.beginPath();
      ctx.moveTo(4, -2);
      ctx.lineTo(2, -11);
      ctx.lineTo(12, -12);
      ctx.lineTo(10, -2);
      ctx.fill();
      ctx.fillStyle = '#c08040';
      ctx.beginPath();
      ctx.moveTo(5, -2);
      ctx.lineTo(3.5, -10);
      ctx.lineTo(11, -11);
      ctx.lineTo(9, -2);
      ctx.fill();
      ctx.fillStyle = '#fff0c0';
      ctx.fillRect(4, -11, 7, 1);
      ctx.restore();
      ctx.fillStyle = 'rgba(79,195,216,.3)';
      ctx.fillRect(sx - dr * 20, sy - 1, 16, 2);
    } else if (p.k === 'spit') {
      ctx.fillStyle = c.mid;
      for (let i = 1; i < 5; i++)
        ctx.fillRect(sx - dr * i * 5 - 1, sy - 1 + ((p.t + i) % 3) - 1, (3 - i / 2) | 0 || 1, 2);
      ctx.fillStyle = c.ol;
      ctx.fillRect(sx - 6, sy - 5, 12, 10);
      ctx.fillRect(sx - 5, sy - 6, 10, 12);
      ctx.fillStyle = c.mid;
      ctx.fillRect(sx - 5, sy - 4, 10, 8);
      ctx.fillRect(sx - 4, sy - 5, 8, 10);
      ctx.fillStyle = c.vein;
      ctx.fillRect(sx - 2 + dr, sy - 3, 5, 5);
    } else {
      const S = p.st,
        col =
          S === 'rocks'
            ? ['#6a4a2e', '#9a7a52', '#c9a878']
            : S === 'sand'
              ? ['#a8782a', '#e8c070', '#fff0b0']
              : [c.dk, c.body, '#ffffff'];
      for (let i = 0; i < 5; i++) {
        const ox = sx - dr * i * 11,
          hh = Math.round((30 - i * 5) * (0.7 + 0.3 * Math.sin(p.t * 0.5 + i)));
        if (S === 'rocks') {
          ctx.fillStyle = '#0a0610';
          ctx.fillRect(ox - 6, GYS - hh * 0.7 - 1, 12, hh * 0.7 + 1);
          ctx.fillStyle = col[i % 2];
          ctx.fillRect(ox - 5, GYS - hh * 0.7, 10, hh * 0.7);
          ctx.fillStyle = col[2];
          ctx.fillRect(ox - 5, GYS - hh * 0.7, 10, 2);
          ctx.fillRect(ox - 3 + (i % 3), GYS - hh * 0.7 - 6 - ((p.t + i * 3) % 8), 3, 3);
        } else {
          ctx.fillStyle = '#0a0610';
          ctx.beginPath();
          ctx.moveTo(ox - 7, GYS + 1);
          ctx.lineTo(ox, GYS - hh - 1);
          ctx.lineTo(ox + 7, GYS + 1);
          ctx.fill();
          ctx.fillStyle = i === 0 ? col[2] : col[1];
          ctx.beginPath();
          ctx.moveTo(ox - 5, GYS);
          ctx.lineTo(ox, GYS - hh);
          ctx.lineTo(ox + 5, GYS);
          ctx.fill();
          ctx.fillStyle = col[0];
          ctx.fillRect(ox, GYS - hh + 3, 1, hh - 3);
          if (S === 'sand' && i === 0) {
            ctx.fillStyle = '#f2c14e';
            ctx.fillRect(ox - 1, GYS - hh - 12, 3, 9);
            ctx.fillRect(ox - 3, GYS - hh - 9, 7, 2);
            ctx.strokeStyle = '#f2c14e';
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.arc(ox + 0.5, GYS - hh - 15, 3, 0, 7);
            ctx.stroke();
          }
        }
      }
    }
  }
}
export function drawSuperFx(f) {
  const m = f.mv;
  if (!m) return;
  const F = f.face,
    t = f.t - m.s,
    X0 = SX(f.x + F * 20),
    X1 = SX(f.x + F * 360),
    gy = SY(GY - f.y),
    L = Math.abs(X1 - X0);
  if (m.id === 'S' && f.c.sp === 'dash' && t >= 0 && t <= m.a + 4) {
    const e = t / (m.a + 4);
    ctx.globalAlpha = 1 - e;
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(SX(f.x - F * 80), gy - 70);
    ctx.quadraticCurveTo(SX(f.x), gy - 82, SX(f.x + F * 70), gy - 64);
    ctx.stroke();
    ctx.strokeStyle = f.c.glow;
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.globalAlpha = 1;
    return;
  }
  if (m.id !== 'X' || t < 0 || t > m.a + 24) return;
  const e = Math.min(1, t / (m.a + 4)),
    fade = t > m.a + 8 ? 1 - (t - m.a - 8) / 16 : 1,
    fx = f.c.fx,
    at = (k) => X0 + (X1 - X0) * k;
  ctx.globalAlpha = Math.max(0, fade);
  if (fx === 'slash') {
    for (let i = 0; i < 7; i++) {
      if (t < i * 2) continue;
      const x = at((i + 0.5) / 7),
        y = gy - 30 - ((i * 37) % 90),
        r = 16 + (i % 3) * 6;
      ctx.strokeStyle = i % 2 ? f.c.glow : '#ffffff';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(x, y, r, i % 2 ? 0.4 : 3.5, i % 2 ? 2.8 : 5.9);
      ctx.stroke();
    }
  } else if (fx === 'bats') {
    for (let i = 0; i < 34; i++) {
      const k = (e * 1.3 + i * 0.031) % 1,
        x = at(k) + Math.sin(t * 0.3 + i) * 6,
        y = gy - 20 - ((i * 29) % 120) + Math.cos(t * 0.25 + i) * 6,
        w = ((t + i) >> 2) % 2;
      ctx.fillStyle = '#0a0610';
      ctx.fillRect(x - 1, y, 3, 2);
      ctx.fillRect(x - 4, y - w * 2, 3, 1);
      ctx.fillRect(x + 2, y - w * 2, 3, 1);
      ctx.fillStyle = '#ff3a4a';
      ctx.fillRect(x, y, 1, 1);
    }
    ctx.fillStyle = 'rgba(120,20,50,.18)';
    ctx.fillRect(Math.min(X0, X1), gy - 140, L, 140);
  } else if (fx === 'volt') {
    for (let b = 0; b < 4; b++) {
      let x = X0,
        y = gy - 60 - b * 14;
      ctx.strokeStyle = b % 2 ? '#7fe8ff' : '#ffffff';
      ctx.lineWidth = b % 2 ? 3 : 1;
      ctx.beginPath();
      ctx.moveTo(x, y);
      for (let i = 1; i <= 12; i++) {
        x = at((i / 12) * e);
        y = gy - 40 - Math.random() * 90;
        ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
  } else if (fx === 'quake') {
    ctx.strokeStyle = '#1a0a04';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(X0, gy);
    for (let i = 1; i <= 14; i++) ctx.lineTo(at((i / 14) * e), gy + (i % 2 ? 3 : -1));
    ctx.stroke();
    for (let i = 0; i < 12; i++) {
      const k = i / 12;
      if (k > e) break;
      const up = Math.max(0, Math.sin((t - i * 1.5) * 0.2)) * 50;
      ctx.fillStyle = '#0a0610';
      ctx.fillRect(at(k) - 5, gy - up - 5, 10, 10);
      ctx.fillStyle = i % 2 ? '#9a7a52' : '#c9a878';
      ctx.fillRect(at(k) - 4, gy - up - 4, 8, 8);
    }
    ctx.fillStyle = 'rgba(255,179,71,.18)';
    ctx.fillRect(Math.min(X0, X1), gy - 12, L * e, 12);
  } else if (fx === 'arrows') {
    for (let i = 0; i < 18; i++) {
      const x = at(i / 18 + 0.02),
        y = gy - 150 + ((t * 10 + i * 37) % 150);
      ctx.strokeStyle = '#d9c39a';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(x - F * 6, y - 12);
      ctx.lineTo(x, y);
      ctx.stroke();
      ctx.fillStyle = '#c9d3de';
      ctx.fillRect(x - 1, y - 1, 3, 3);
      ctx.fillStyle = '#c0392b';
      ctx.fillRect(x - F * 6 - 1, y - 13, 2, 3);
    }
  } else if (fx === 'sand') {
    for (let i = 0; i < 8; i++) {
      const x = at((i + 0.5) / 8),
        h = Math.max(0, Math.sin((t - i) * 0.18)) * 130;
      ctx.fillStyle = i % 2 ? 'rgba(232,192,112,.7)' : 'rgba(255,240,176,.6)';
      ctx.fillRect(x - 6, gy - h, 12, h);
      if (h > 40) {
        ctx.fillStyle = '#f2c14e';
        ctx.fillRect(x - 1, gy - h - 14, 3, 10);
        ctx.fillRect(x - 4, gy - h - 10, 9, 2);
        ctx.strokeStyle = '#f2c14e';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(x + 0.5, gy - h - 18, 3.5, 0, 7);
        ctx.stroke();
      }
    }
  } else if (fx === 'storm') {
    for (let b = 0; b < 5; b++) {
      if (t < b * 4 || t > b * 4 + 10) continue;
      const x = at((b + 0.5) / 5);
      let y = -30 - G.camY * K,
        xx = x;
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(xx, y);
      while (y < gy) {
        y += 14;
        xx += (Math.random() - 0.5) * 14;
        ctx.lineTo(xx, y);
      }
      ctx.stroke();
      ctx.strokeStyle = '#7fd4ff';
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.fillStyle = 'rgba(200,240,255,.5)';
      ctx.fillRect(x - 10, gy - 4, 20, 6);
    }
    if (t % 8 < 2 && !SET.calm) {
      ctx.fillStyle = 'rgba(200,230,255,.12)';
      ctx.fillRect(0, -200, LW, LH + 400);
    }
  } else if (fx === 'fire') {
    for (let i = 0; i < 16; i++) {
      const k = i / 16;
      if (k > e) break;
      const x = at(k),
        h = 26 + Math.sin(t * 0.5 + i) * 10 + (i % 3) * 8;
      ctx.fillStyle = '#0a0610';
      ctx.beginPath();
      ctx.moveTo(x - 8, gy);
      ctx.quadraticCurveTo(x, gy - h * 0.5, x + Math.sin(t * 0.4 + i) * 4, gy - h - 2);
      ctx.quadraticCurveTo(x + 4, gy - h * 0.4, x + 8, gy);
      ctx.fill();
      ctx.fillStyle = i % 2 ? '#ff8a2a' : '#ffd25a';
      ctx.beginPath();
      ctx.moveTo(x - 6, gy);
      ctx.quadraticCurveTo(x, gy - h * 0.5, x + Math.sin(t * 0.4 + i) * 4, gy - h);
      ctx.quadraticCurveTo(x + 3, gy - h * 0.4, x + 6, gy);
      ctx.fill();
    }
    const hx = at(Math.min(1, e * 1.1)),
      hy = gy - 70;
    ctx.fillStyle = 'rgba(20,10,20,.75)';
    ctx.beginPath();
    ctx.ellipse(hx, hy, 30, 12, 0, 0, 7);
    ctx.fill();
    ctx.fillRect(hx - F * 22 - 2, hy, 4, 36);
    ctx.fillRect(hx + F * 18 - 2, hy, 4, 36);
    ctx.beginPath();
    ctx.moveTo(hx + F * 24, hy - 6);
    ctx.lineTo(hx + F * 40, hy - 24);
    ctx.lineTo(hx + F * 46, hy - 18);
    ctx.lineTo(hx + F * 30, hy + 2);
    ctx.fill();
    ctx.fillStyle = '#ff8a2a';
    ctx.fillRect(hx + F * 40, hy - 22, 2, 2);
  } else if (fx === 'holy') {
    for (let i = 0; i < 6; i++) {
      if (t < i * 3) continue;
      const x = at((i + 0.5) / 6),
        a = Math.min(1, (t - i * 3) / 6);
      ctx.fillStyle = `rgba(255,236,160,${0.35 * a})`;
      ctx.fillRect(x - 9, -40 - G.camY * K, 18, gy + 40 + G.camY * K);
      ctx.fillStyle = `rgba(255,255,255,${0.6 * a})`;
      ctx.fillRect(x - 3, -40 - G.camY * K, 6, gy + 40 + G.camY * K);
      for (let k = 0; k < 3; k++) {
        const yy = gy - ((t * 3 + k * 40 + i * 17) % 140);
        ctx.fillStyle = '#fff6c0';
        ctx.fillRect(x - 1 + (k - 1) * 5, yy - 3, 2, 7);
        ctx.fillRect(x - 3 + (k - 1) * 5, yy - 1, 6, 2);
      }
    }
    lily(at(Math.min(1, e)), gy - 110, '#ffe08a');
  } else if (fx === 'flood') {
    const xe = at(Math.min(1, e * 1.15)),
      dir = Math.sign(X1 - X0);
    ctx.fillStyle = 'rgba(40,110,170,.7)';
    ctx.beginPath();
    ctx.moveTo(X0, gy + 4);
    for (let i = 0; i <= 16; i++) {
      const x = X0 + ((xe - X0) * i) / 16,
        h = (i / 16) * 70 + Math.sin(t * 0.4 + i) * 6;
      ctx.lineTo(x, gy - h);
    }
    ctx.lineTo(xe + dir * 14, gy - 50);
    ctx.lineTo(xe + dir * 6, gy + 4);
    ctx.fill();
    ctx.fillStyle = 'rgba(90,180,220,.8)';
    ctx.beginPath();
    ctx.moveTo(X0, gy + 4);
    for (let i = 0; i <= 16; i++) {
      const x = X0 + ((xe - X0) * i) / 16,
        h = (i / 16) * 46 + Math.sin(t * 0.5 + i * 1.3) * 4;
      ctx.lineTo(x, gy - h);
    }
    ctx.lineTo(xe, gy + 4);
    ctx.fill();
    ctx.fillStyle = '#e8f8ff';
    for (let i = 0; i < 10; i++) {
      const x = xe - dir * (i * 5) + Math.sin(t * 0.6 + i) * 3,
        y = gy - 66 - (i % 3) * 6 + i * 2;
      ctx.fillRect(x | 0, y | 0, 3, 2);
    }
  }
  ctx.globalAlpha = 1;
}
export function drawFx() {
  for (const p of G.fx) {
    const sx = SX(p.x),
      sy = SY(p.y);
    if (p.bolt) {
      const top = p.short ? sy - 90 : -40 - G.camY * K;
      let y = top,
        x = sx;
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = p.l > p.L - 4 ? 4 : 2;
      ctx.beginPath();
      ctx.moveTo(x, y);
      while (y < sy) {
        y += 12;
        x += (Math.random() - 0.5) * 12;
        ctx.lineTo(x, y);
      }
      ctx.stroke();
      ctx.strokeStyle = p.c;
      ctx.lineWidth = 1;
      ctx.stroke();
      continue;
    }
    if (p.ring) {
      const f = 1 - p.l / p.L,
        r = Math.max(2, Math.round(p.r * K * (0.35 + f * 0.9)));
      ctx.strokeStyle = f < 0.25 ? '#ffffff' : p.c;
      ctx.lineWidth = Math.max(1, Math.round(3 * (1 - f)));
      ctx.globalAlpha = 1 - f * 0.5;
      ctx.beginPath();
      ctx.arc(sx, sy, r, 0, 7);
      ctx.stroke();
      ctx.globalAlpha = 1;
      continue;
    }
    if (p.sl) {
      const f = 1 - p.l / p.L,
        c = Math.cos(p.a),
        s = Math.sin(p.a),
        d0 = p.len * K * f * 0.7,
        d1 = p.len * K * (0.35 + f);
      ctx.strokeStyle = f < 0.35 ? '#ffffff' : p.c;
      ctx.lineWidth = f < 0.5 ? 2 : 1;
      ctx.beginPath();
      ctx.moveTo(Math.round(sx + c * d0), Math.round(sy + s * d0));
      ctx.lineTo(Math.round(sx + c * d1), Math.round(sy + s * d1));
      ctx.stroke();
      continue;
    }
    if (p.star) {
      const f = 1 - p.l / p.L,
        r = Math.round((p.big ? 18 : 11) * (0.4 + f));
      ctx.fillStyle = p.l > p.L - 3 ? '#ffffff' : p.c;
      ctx.fillRect(sx - r, sy - 1, r * 2, 2);
      ctx.fillRect(sx - 1, sy - r, 2, r * 2);
      const q = Math.round(r * 0.6);
      for (let i = 0; i < q; i++) {
        ctx.fillRect(sx - q + i, sy - q + i, 1, 1);
        ctx.fillRect(sx + q - i, sy - q + i, 1, 1);
      }
      if (f < 0.4) {
        ctx.fillStyle = '#fff';
        ctx.fillRect(sx - 3, sy - 3, 6, 6);
      }
    } else {
      ctx.globalAlpha = p.l < 8 ? 0.6 : 1;
      ctx.fillStyle = p.c;
      ctx.fillRect(sx, sy, p.s, p.s);
      ctx.globalAlpha = 1;
    }
  }
}
