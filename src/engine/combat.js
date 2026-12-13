/* Choque de Leyendas · engine/combat (generado a partir del index.html monolítico v1.4.0) */
import { sfx } from '../audio/sfx.js';
import { GY, SW } from './constants.js';
import { buzz } from './moves.js';
import { G } from './state.js';
import { stg } from '../stages/index.js';

export function hit(a, d, m, srcX, hy) {
  if (d.inv > 0 || d.st === 'down' || d.st === 'getup' || d.st === 'ko' || d.st === 'thrown') return false;
  if (d.st === 'knock' && d.cc >= (d.launched ? 10 : 4)) return false;
  const dir = d.x >= srcX ? 1 : -1,
    I = d.inp,
    away = dir > 0 ? I.r : I.l,
    hx = d.x - dir * 22;
  const canB =
    (d.neutral() || d.st === 'bstun') &&
    away &&
    !(m.h === 'low' && !I.d) &&
    !((m.h === 'air' || m.h === 'high') && I.d);
  const dmg = m.dmg * a.c.pow;
  if (canB) {
    const ch = dmg * (m.id === 'X' ? 0.25 : 0.08);
    d.hp = Math.max(1, d.hp - ch);
    d.set('bstun');
    d.stun = m.bs || 12;
    d.bLow = !!I.d;
    d.vx = dir * (m.kb || 4) * 0.8;
    G.hs = 5;
    a.meter += 3;
    d.meter += 4;
    burst(hx, GY - hy, '#9fe6ff', 8, 7);
    star(hx, GY - hy, '#9fe6ff', 0);
    ring(hx, GY - hy, '#9fe6ff', 14);
    d.sq = 0.06;
    G.vic = d;
    sfx('block');
    return true;
  }
  const wasLaunched = d.launched && d.air;
  const sc = Math.max(0.3, 1 - d.cc * 0.1);
  d.cc++;
  const tk = Math.min(d.hp, dmg * sc);
  d.hp -= tk;
  if (!a.cpu && a.i === 0) buzz(m.id === 'X' ? 45 : 12);
  if (!d.cpu && d.i === 0) buzz(28);
  if (G.sub === 'train' && G.tr) {
    if (d.hp < 1) d.hp = 1;
    if (d.cc === 1) G.tr.dmg = 0;
    G.tr.dmg += tk;
    G.tr.last = tk;
    G.tr.hits = d.cc;
    G.tr.max = Math.max(G.tr.max, G.tr.dmg);
  }
  d.red = Math.min(d.c.hp - d.hp, d.red + tk * 0.5);
  d.flash = 7;
  a.meter += m.id === 'X' ? 0 : 9;
  d.meter += 6;
  if (m.launch && d.hp > 0) {
    d.set('knock');
    d.vy = 19;
    d.vx = dir * 1;
    d.y = Math.max(d.y, 1);
    d.launched = 1;
  } else if (wasLaunched && d.hp > 0) {
    d.set('knock');
    d.y = Math.max(d.y, 1);
    if (m.id === 'jK' && d.cc >= 4) {
      d.vy = -10;
      d.vx = dir * 3;
      d.launched = 0;
    } else {
      d.vy = 5;
      d.vx = dir * 1.5;
    }
  } else if (d.hp <= 0 || m.kd || d.air) {
    d.set('knock');
    d.vy = m.id === 'X' ? 13 : 9;
    d.y = Math.max(d.y, 1);
    d.vx = dir * (m.kb || 5) * 0.9;
    d.launched = 0;
  } else {
    d.set('hit');
    d.stun = m.hs;
    d.vx = dir * m.kb;
  }
  const heavy = dmg > 90 || m.id === 'X' || m.launch;
  d.mv = null;
  G.hs = m.id === 'X' ? 22 : heavy ? 12 : dmg > 60 ? 9 : 7;
  G.shake = Math.max(G.shake, heavy ? 7 : dmg > 60 ? 4 : 2.5);
  G.vic = d;
  d.sq = heavy ? 0.16 : 0.1;
  if (heavy) G.flash = 3;
  burst(hx, GY - hy, '#fff3c4', heavy ? 18 : 10, heavy ? 13 : 9);
  burst(hx, GY - hy, a.c.vein, 8, 8);
  star(hx, GY - hy, a.c.glow, heavy ? 1 : 0);
  ring(hx, GY - hy, heavy ? '#ffffff' : a.c.glow, heavy ? 30 : 18);
  slashes(hx, GY - hy, dir, a.c.glow, heavy ? 8 : 4);
  sfx('hit', dmg);
  if (d.cc >= 2) G.cmb = { n: d.cc, side: a.i, t: 70 };
  return true;
}
export function introFx(f) {
  const c = f.c,
    x = f.x,
    y = GY - 90;
  if (c.intro === 'fade') {
    burst(x, y, c.fx === 'bats' ? '#0a0610' : '#e8c070', 26, 12);
    burst(x, y, c.glow, 10, 8);
    sfx(c.fx === 'bats' ? 'bats' : 'swish');
  } else if (c.intro === 'bolt') {
    G.flash = 6;
    G.shake = 6;
    G.fx.push({ bolt: 1, x, y: GY, l: 10, L: 10, c: c.glow });
    ring(x, GY - 10, '#ffffff', 40);
    dust(x, 14, 7);
    sfx('zap');
  } else if (c.intro === 'volt') {
    for (let i = 0; i < 3; i++)
      G.fx.push({ bolt: 1, x: x + (i - 1) * 30, y: GY - 40, l: 8, L: 8, c: c.glow, short: 1 });
    burst(x, y, c.glow, 16, 10);
    sfx('zap');
  } else if (c.intro === 'fire') {
    burst(x, GY - 150, '#ff8a2a', 20, 8);
    burst(x, GY - 150, '#ffd25a', 12, 6);
    sfx('fire');
  } else sfx('swish');
}
export function tryGrab(a, d, cmd) {
  if (
    Math.abs(d.x - a.x) > (cmd ? 105 : 88) ||
    d.air ||
    a.air ||
    d.inv > 0 ||
    !['idle', 'walk', 'crouch', 'dash', 'attack'].includes(d.st)
  )
    return false;
  a.cmd = !!cmd;
  a.mv = null;
  a.set('throw');
  a.grab = d;
  d.mv = null;
  d.set('thrown');
  d.grabber = a;
  d.face = -a.face;
  d.buf = {};
  G.hs = 4;
  sfx('grab');
  return true;
}
export function throwHit(a, d, dir) {
  const dmg = (a.cmd ? 160 : 110) * a.c.pow;
  d.hp = Math.max(G.sub === 'train' ? 1 : 0, d.hp - dmg);
  if (G.sub === 'train' && G.tr) {
    G.tr.dmg = G.tr.last = dmg;
    G.tr.hits = 1;
    G.tr.max = Math.max(G.tr.max, dmg);
  }
  d.red = Math.min(d.c.hp - d.hp, d.red + dmg * 0.4);
  d.flash = 7;
  d.cc = 1;
  a.meter += 12;
  d.meter += 8;
  d.grabber = null;
  d.set('knock');
  d.vy = a.cmd ? -6 : 11;
  d.vx = dir * (a.cmd ? 2 : 7);
  d.y = Math.max(1, d.y);
  d.launched = 0;
  d.wb = 0;
  G.hs = a.cmd ? 14 : 10;
  if (a.cmd) {
    G.shakeV = 9;
    dust(d.x, 16, 8);
  }
  G.shake = 8;
  G.shakeV = 4;
  G.flash = 3;
  G.vic = d;
  const hy = GY - 110;
  burst(d.x, hy, '#fff3c4', 18, 12);
  ring(d.x, hy, '#ffffff', 30);
  slashes(d.x, hy, dir, a.c.glow, 6);
  sfx('hit', 130);
}
export function chk(a, d) {
  const m = a.mv;
  if (a.st !== 'attack' || !m || m.hit || !m.dmg) return;
  const t = a.t;
  if (t <= m.s || t > m.s + m.a) return;
  const x0 = a.x + a.face * m.x0,
    x1 = a.x + a.face * m.x1,
    L = Math.min(x0, x1),
    R = Math.max(x0, x1),
    B = a.y + m.yB,
    T = a.y + m.yT;
  const hh = d.st === 'crouch' || (d.st === 'bstun' && d.bLow) ? 95 : d.st === 'knock' ? 80 : 165;
  if (R < d.x - 30 || L > d.x + 30 || T < d.y || B > d.y + hh) return;
  m.hit = true;
  hit(a, d, m, a.x, (Math.max(B, d.y) + Math.min(T, d.y + hh)) / 2);
}
export function spawn(f) {
  f.proj = 1;
  const J = f.c.pj || {};
  if (f.c.sp === 'spit') {
    const k = J.k || 'spit';
    sfx(k === 'bolt' ? 'zap' : k === 'arrow' ? 'bow' : k === 'bats' ? 'bats' : 'spit');
    G.proj.push({
      o: f,
      k,
      x: f.x + f.face * 70,
      y: f.y + (J.y || 128),
      vx: (J.vx || 8.5) * f.face,
      vy: J.vy || 0,
      g: J.g || 0,
      r: k === 'arrow' ? 10 : 15,
      t: 0,
      m: { dmg: J.dmg || 90, h: 'mid', hs: 20, bs: 12, kb: 6, id: 'S' },
    });
  } else {
    sfx('thud');
    G.shake = Math.max(G.shake, 3);
    G.proj.push({
      o: f,
      k: 'spike',
      st: J.k || 'ice',
      x: f.x + f.face * 60,
      y: 30,
      vx: 7 * f.face,
      r: 22,
      t: 0,
      m: { dmg: 95, h: 'low', hs: 22, bs: 14, kb: 5, kd: 1, id: 'S' },
    });
  }
}
export function stepProj() {
  const P = G.proj;
  for (const p of P) {
    p.x += p.vx;
    p.t++;
    if (p.g) {
      p.y += p.vy;
      p.vy -= p.g;
      if (p.y <= 14) {
        p.dead = 1;
        burst(p.x, GY - 14, '#ff8a2a', 22, 12);
        burst(p.x, GY - 14, '#ffd25a', 12, 8);
        ring(p.x, GY - 20, '#ff8a2a', 26);
        dust(p.x, 8, 5);
        sfx('thud');
        G.shake = Math.max(G.shake, 4);
      }
    }
    if (p.k === 'bats') p.y += Math.sin(p.t * 0.25) * 1.6;
    const o = G.f[p.o.i ? 0 : 1];
    const hh = o.st === 'crouch' || (o.st === 'bstun' && o.bLow) ? 95 : 165;
    if (
      !p.dead &&
      Math.abs(p.x - o.x) < 28 + p.r &&
      p.y - p.r < o.y + hh &&
      p.y + p.r > o.y &&
      o.st !== 'down' &&
      o.st !== 'ko'
    ) {
      const ok = hit(p.o, o, p.m, p.x - p.vx * 5, p.y);
      if (ok || o.inv <= 0) p.dead = 1;
    }
    if (p.k === 'spike' && p.t % 4 === 0)
      burst(p.x, GY - 4, p.st === 'rocks' ? '#8a6a4a' : p.st === 'sand' ? '#e8c070' : p.o.c.glow, 3, 5);
    if (p.k === 'pumpkin' && p.t % 2 === 0)
      G.fx.push({ x: p.x - p.vx, y: GY - p.y, vx: 0, vy: -0.6, l: 12, c: p.t % 4 ? '#ff8a2a' : '#ffd25a', s: 2, g: 0 });
    if (p.x < -60 || p.x > SW + 60 || p.t > 200) p.dead = 1;
  }
  for (let i = 0; i < P.length; i++)
    for (let j = i + 1; j < P.length; j++)
      if (P[i].o.i !== P[j].o.i && !P[i].dead && !P[j].dead && Math.abs(P[i].x - P[j].x) < 34) {
        P[i].dead = P[j].dead = 1;
        burst((P[i].x + P[j].x) / 2, GY - 60, '#fff', 16, 10);
        sfx('block');
      }
  for (const p of P) if (p.dead) p.o.proj = 0;
  G.proj = P.filter((p) => !p.dead);
}
export function burst(x, y, c, n, sp) {
  for (let i = 0; i < n; i++)
    G.fx.push({
      x,
      y,
      vx: (Math.random() - 0.5) * sp,
      vy: (Math.random() - 0.65) * sp,
      l: 16 + Math.random() * 16,
      c,
      s: Math.random() < 0.3 ? 2 : 1,
    });
}
export function star(x, y, c, big) {
  G.fx.push({ star: 1, x, y, l: big ? 14 : 10, L: big ? 14 : 10, c, big });
}
export function ring(x, y, c, r) {
  G.fx.push({ ring: 1, x, y, l: 9, L: 9, c, r });
}
export function slashes(x, y, dir, c, n) {
  for (let i = 0; i < n; i++) {
    const a = (dir > 0 ? 0 : Math.PI) + (Math.random() - 0.5) * 2.4;
    G.fx.push({ sl: 1, x, y, a, len: 16 + Math.random() * 26, l: 7, L: 7, c });
  }
}
export function dust(x, n, sp) {
  const col = stg().dust;
  for (let i = 0; i < n; i++) {
    const s = i % 2 ? 1 : -1;
    G.fx.push({
      x: x + s * (4 + Math.random() * 16),
      y: GY - 2,
      vx: s * (0.5 + Math.random()) * sp * 0.5,
      vy: -Math.random() * sp * 0.35,
      l: 14 + Math.random() * 12,
      c: col,
      s: Math.random() < 0.5 ? 2 : 1,
      g: 0.06,
    });
  }
}
export function stepFx() {
  for (const p of G.fx) {
    p.l--;
    if (!p.star && !p.ring && !p.sl && !p.bolt) {
      p.x += p.vx;
      p.y += p.vy;
      p.vy += p.g ?? 0.35;
      p.vx *= 0.96;
    }
  }
  G.fx = G.fx.filter((p) => p.l > 0);
}
