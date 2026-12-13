/* Choque de Leyendas · render/human (generado a partir del index.html monolítico v1.4.0) */
import { D, hex } from '../engine/constants.js';
import { ctx } from './canvas.js';
import { CLX, CLY, EX, PX, capsule, cel, setDraw, torsoPath } from './cel.js';
import { skel } from './skeleton.js';

export function shade(h, k) {
  const [r, g, b] = hex(h);
  const f = (v) => Math.max(0, Math.min(255, Math.round(k < 0 ? v * (1 + k) : v + (255 - v) * k)));
  return '#' + [f(r), f(g), f(b)].map((v) => v.toString(16).padStart(2, '0')).join('');
}
export function mats(L) {
  const m = {};
  for (const k in L.col) {
    const b = L.col[k];
    m[k] = [b, shade(b, -0.32), shade(b, 0.28), shade(b, -0.58)];
  }
  return m;
}
export const lerp2 = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
export const nrm = (a, b) => {
  const dx = b[0] - a[0],
    dy = b[1] - a[1],
    l = Math.hypot(dx, dy) || 1;
  return [dx / l, dy / l];
};
export function limbPath(a, b, d, r1, r2, r3) {
  return () => {
    const n1 = nrm(a, b),
      n2 = nrm(b, d),
      N1 = [-n1[1], n1[0]],
      N2 = [-n2[1], n2[0]],
      Nb = nrm([0, 0], [N1[0] + N2[0], N1[1] + N2[1]]),
      mid = (p, q, N, r) => [(p[0] + q[0]) / 2 + N[0] * r, (p[1] + q[1]) / 2 + N[1] * r];
    const an1 = Math.atan2(N1[1], N1[0]),
      an2 = Math.atan2(N2[1], N2[0]);
    ctx.moveTo(a[0] + N1[0] * r1, a[1] + N1[1] * r1);
    ctx.quadraticCurveTo(...mid(a, b, N1, (r1 + r2) * 0.6), b[0] + Nb[0] * r2, b[1] + Nb[1] * r2);
    ctx.quadraticCurveTo(...mid(b, d, N2, (r2 + r3) * 0.6), d[0] + N2[0] * r3, d[1] + N2[1] * r3);
    ctx.arc(d[0], d[1], r3, an2, an2 - Math.PI, true);
    ctx.quadraticCurveTo(...mid(b, d, N2, -(r2 + r3) * 0.56), b[0] - Nb[0] * r2, b[1] - Nb[1] * r2);
    ctx.quadraticCurveTo(...mid(a, b, N1, -(r1 + r2) * 0.56), a[0] - N1[0] * r1, a[1] - N1[1] * r1);
    ctx.arc(a[0], a[1], r1, an1 + Math.PI, an1, true);
    ctx.closePath();
  };
}
export function limb3(c, a, b, d, r1, r2, r3, mu, ml, back) {
  const pa = limbPath(a, b, d, r1, r2, r3),
    M2 = mu;
  cel(pa, back ? M2[1] : M2[0], back ? M2[3] : M2[1], back ? M2[0] : M2[2], 2.4, c.ol);
  if (ml !== mu) {
    cel(
      capsule(lerp2(b, d, 0.05), d, r2 * 0.98, r3),
      back ? ml[1] : ml[0],
      back ? ml[3] : ml[1],
      back ? ml[0] : ml[2],
      2.2,
      c.ol,
    );
  }
}
export function lily(x, y, col) {
  ctx.fillStyle = col;
  ctx.beginPath();
  ctx.moveTo(x, y - 6);
  ctx.quadraticCurveTo(x + 2.4, y - 2, x, y + 2);
  ctx.quadraticCurveTo(x - 2.4, y - 2, x, y - 6);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(x - 1, y);
  ctx.quadraticCurveTo(x - 6, y - 4, x - 4, y + 3);
  ctx.lineTo(x - 1, y + 1);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(x + 1, y);
  ctx.quadraticCurveTo(x + 6, y - 4, x + 4, y + 3);
  ctx.lineTo(x + 1, y + 1);
  ctx.fill();
  ctx.fillRect(x - 3, y + 1, 6, 1.4);
  ctx.fillRect(x - 0.8, y + 2, 1.6, 3);
}
export function sleeve(c, e, h, m, t, back, len) {
  const d = [0, 1],
    w = Math.sin(t * 0.1) * 2 - CLX * 0.45;
  const pts = [
    [e[0] - 4, e[1] - 2],
    [h[0] + 2, h[1] - 2],
    [h[0] - 2 + w, h[1] + len - CLY * 0.35],
    [e[0] - 8 + w, e[1] + len * 0.8 - CLY * 0.3],
  ];
  cel(poly(pts), back ? m[1] : m[0], back ? m[3] : m[1], back ? m[0] : m[2], 2, c.ol);
  void d;
}
export function limb(c, a, b, r1, r2, m, back) {
  cel(capsule(a, b, r1, r2), back ? m[1] : m[0], back ? m[3] : m[1], back ? m[0] : m[2], 2.2, c.ol);
}
export function poly(pts) {
  return () => {
    ctx.moveTo(...pts[0]);
    for (let i = 1; i < pts.length; i++) ctx.lineTo(...pts[i]);
    ctx.closePath();
  };
}
export function stroke2(c, pts, w, col) {
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  for (const pass of [0, 1]) {
    ctx.lineWidth = pass ? w : w + PX * 2.4;
    ctx.strokeStyle = pass ? col : c.ol;
    ctx.beginPath();
    ctx.moveTo(...pts[0]);
    for (let i = 1; i < pts.length; i++) ctx.lineTo(...pts[i]);
    ctx.stroke();
  }
}
export function boot(c, k, f, m, back, big) {
  const an = Math.atan2(f[1] - k[1], f[0] - k[0]) - Math.PI / 2;
  cel(
    () => ctx.ellipse(f[0] + 6, f[1] - 3, big ? 14 : 12, big ? 7 : 5.5, an, 0, 7),
    back ? m[1] : m[0],
    back ? m[3] : m[1],
    back ? m[0] : m[2],
    2,
    c.ol,
  );
}
export function hand3(c, h, m, back, claw, e) {
  const b = c.bulk,
    dd = e ? nrm(e, h) : [1, 0];
  cel(
    () => {
      ctx.ellipse(h[0] + dd[0] * 2, h[1] + dd[1] * 2, 7 * b, 5.6 * b, Math.atan2(dd[1], dd[0]), 0, 7);
    },
    back ? m[1] : m[0],
    back ? m[3] : m[1],
    back ? m[0] : m[2],
    2,
    c.ol,
  );
  cel(
    () => ctx.ellipse(h[0] - dd[1] * 5 * b, h[1] + dd[0] * 5 * b, 2.6 * b, 2.2 * b, 0, 0, 7),
    back ? m[1] : m[0],
    back ? m[3] : m[1],
    back ? m[0] : m[2],
    1.4,
    c.ol,
  );
  if (claw) {
    ctx.strokeStyle = '#e8e0d0';
    ctx.lineWidth = PX * 1.2;
    for (let i = -1; i <= 1; i++) {
      ctx.beginPath();
      ctx.moveTo(h[0] + 4, h[1] + i * 3);
      ctx.lineTo(h[0] + 11, h[1] + i * 4 + 2);
      ctx.stroke();
    }
  }
}
export function skirt(c, S, m, len, flare, M, L) {
  const b = c.bulk,
    P = torsoPath(S, b),
    pt = (hp, k, f2) => (len <= 1 ? lerp2(hp, k, len) : lerp2(k, f2, len - 1));
  const fb = pt(S.fhp, S.fk, S.ff),
    bb = pt(S.bhp, S.bk, S.bf),
    lo = Math.max(fb[1], bb[1]);
  const pts = [
    P(16, -17 * b),
    [bb[0] - flare * b - CLX * 0.5, lo - CLY * 0.4],
    [(fb[0] + bb[0]) / 2 - CLX * 0.35, lo + 3 - CLY * 0.3],
    [fb[0] + flare * b - CLX * 0.25, lo - CLY * 0.4],
    P(16, 18 * b),
  ];
  cel(poly(pts), m[0], m[1], m[2], 2.6, c.ol);
  ctx.save();
  ctx.beginPath();
  poly(pts)();
  ctx.clip();
  if (L.stripes) {
    ctx.strokeStyle = '#1a0f08';
    ctx.lineWidth = 2.4;
    for (let i = -3; i < 5; i++) {
      ctx.beginPath();
      ctx.moveTo(fb[0] + i * 9 - 30, lo - 40);
      ctx.lineTo(fb[0] + i * 9 - 22, lo + 4);
      ctx.stroke();
    }
  }
  if (L.rag) {
    ctx.fillStyle = c.ol;
    for (let i = 0; i < 6; i++) {
      const x = bb[0] + ((fb[0] - bb[0]) * i) / 5;
      ctx.beginPath();
      ctx.moveTo(x - 3, lo + 4);
      ctx.lineTo(x, lo - 6 - (i % 2) * 4);
      ctx.lineTo(x + 3, lo + 4);
      ctx.fill();
    }
  }
  if (L.pleats) {
    ctx.strokeStyle = m[3];
    ctx.lineWidth = PX;
    for (let i = 1; i < 5; i++) {
      const a = lerp2(P(16, -17 * b), P(16, 18 * b), i / 5),
        z = lerp2([bb[0], lo], [fb[0], lo], i / 5);
      ctx.beginPath();
      ctx.moveTo(...a);
      ctx.lineTo(...z);
      ctx.stroke();
    }
  }
  if (L.strips) {
    ctx.strokeStyle = M[L.belt][1];
    ctx.lineWidth = PX * 1.4;
    for (let i = 1; i < 6; i++) {
      const a = lerp2(P(16, -17 * b), P(16, 18 * b), i / 6),
        z = lerp2([bb[0], lo], [fb[0], lo], i / 6);
      ctx.beginPath();
      ctx.moveTo(...a);
      ctx.lineTo(...z);
      ctx.stroke();
    }
  }
  ctx.restore();
  if (L.lily) {
    lily((fb[0] + bb[0]) / 2 - CLX * 0.3, lo - 12, M.gold[0]);
  }
  if (L.tufts) {
    ctx.save();
    ctx.beginPath();
    poly(pts)();
    ctx.clip();
    ctx.strokeStyle = m[1];
    ctx.lineWidth = PX * 1.3;
    for (let yy = lo - 6; yy > lo - 80; yy -= 6)
      for (let xx = bb[0] - flare - 6; xx < fb[0] + flare + 6; xx += 5) {
        ctx.beginPath();
        ctx.arc(xx + (((yy / 6) | 0) % 2) * 2.5, yy, 2.6, 0, Math.PI);
        ctx.stroke();
      }
    ctx.restore();
  }
  if (L.hem) {
    ctx.strokeStyle = M[L.hem][0];
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(bb[0] - flare * b + 2, lo - 1);
    ctx.lineTo(fb[0] + flare * b - 2, lo - 1);
    ctx.stroke();
  }
}
export function cape(c, S, m, t, low, tatter) {
  const a = [S.bs[0] - 4, S.bs[1] - 2],
    n = [S.nk[0] + 4, S.nk[1] + 6],
    w = Math.sin(t * 0.09) * 5,
    w2 = Math.sin(t * 0.09 + 1.3) * 7;
  const pts = [
    n,
    a,
    [S.hip[0] - 26 + w2 - CLX * 0.6, -(low || 18) - 6 - CLY * 0.5],
    [S.hip[0] - 44 + w2 * 1.2 - CLX * 1.1, -(low || 18) + 4 - CLY],
    [S.hip[0] - 14 + w - CLX * 0.7, -(low || 18) + 8 - CLY * 0.7],
    [S.hip[0] + 4, S.hip[1] + 10],
  ];
  cel(poly(pts), m[1], m[3], m[0], 3, c.ol);
  if (tatter) {
    ctx.fillStyle = c.ol;
    for (let i = 0; i < 4; i++) {
      const q = lerp2(pts[3], pts[4], i / 4 + 0.12);
      ctx.beginPath();
      ctx.moveTo(q[0] - 3, q[1] + 2);
      ctx.lineTo(q[0], q[1] - 8);
      ctx.lineTo(q[0] + 3, q[1] + 2);
      ctx.fill();
    }
  }
}
export function tail(c, S, m, t) {
  let x = S.hip[0] - 10,
    y = S.hip[1] + 4,
    a = Math.PI * 0.95;
  const pts = [[x, y]];
  for (let k = 0; k < 9; k++) {
    a += -0.28 + Math.sin(t * 0.08 + k * 0.6) * 0.16 - CLX * 0.008 - CLY * 0.006;
    x += Math.cos(a) * 7;
    y += Math.sin(a) * 7;
    pts.push([x, y]);
  }
  ctx.lineCap = 'round';
  for (const pass of [0, 1])
    for (let k = 0; k < 9; k++) {
      const w = Math.max(2, 5.5 - k * 0.4);
      ctx.lineWidth = pass ? w : w + PX * 2.4;
      ctx.strokeStyle = pass ? (k % 3 ? m[0] : m[1]) : c.ol;
      ctx.beginPath();
      ctx.moveTo(...pts[k]);
      ctx.lineTo(...pts[k + 1]);
      ctx.stroke();
    }
}
export function quiver(c, S, M) {
  const P = torsoPath(S, c.bulk),
    a = P(64, -16),
    b = P(22, -22),
    d = nrm(b, a);
  const pts = [
    [a[0] - d[1] * 5, a[1] + d[0] * 5],
    [a[0] + d[1] * 5, a[1] - d[0] * 5],
    [b[0] + d[1] * 5, b[1] - d[0] * 5],
    [b[0] - d[1] * 5, b[1] + d[0] * 5],
  ];
  for (let i = 0; i < 3; i++) {
    const s = [a[0] + d[0] * (10 + i * 2) + i * 3 - 3, a[1] + d[1] * (10 + i * 2)];
    ctx.strokeStyle = c.ol;
    ctx.lineWidth = PX * 2.5;
    ctx.beginPath();
    ctx.moveTo(...a);
    ctx.lineTo(...s);
    ctx.stroke();
    ctx.fillStyle = i % 2 ? '#f2efe6' : '#c0392b';
    ctx.beginPath();
    ctx.moveTo(s[0] - 3, s[1]);
    ctx.lineTo(s[0] + 3, s[1]);
    ctx.lineTo(s[0], s[1] - 7);
    ctx.fill();
  }
  cel(poly(pts), M.leather[0], M.leather[1], M.leather[2], 2, c.ol);
}
export function torso3(c, S, L, M) {
  const b = c.bulk,
    P = torsoPath(S, b),
    m = M[L.torso];
  const shape = () => {
    ctx.moveTo(...P(0, -14 * b));
    ctx.quadraticCurveTo(...P(22, -16 * b), ...P(42, -17 * b));
    ctx.lineTo(...P(60, -18 * b));
    ctx.quadraticCurveTo(...P(71, -6 * b), ...P(69, 3));
    ctx.quadraticCurveTo(...P(68, 15 * b), ...P(59, 19 * b));
    ctx.quadraticCurveTo(...P(47, 25 * b), ...P(36, 20 * b));
    ctx.quadraticCurveTo(...P(18, 15 * b), ...P(0, 14 * b));
    ctx.closePath();
  };
  cel(shape, m[0], m[1], m[2], 3.2, c.ol);
  ctx.save();
  ctx.beginPath();
  shape();
  ctx.clip();
  const st = L.tstyle,
    ln = (pts, col, w) => {
      ctx.strokeStyle = col;
      ctx.lineWidth = w;
      ctx.beginPath();
      ctx.moveTo(...pts[0]);
      for (const q of pts.slice(1)) ctx.lineTo(...q);
      ctx.stroke();
    };
  const tr = L.trim ? M[L.trim] : null;
  if (st === 'robe' || st === 'jacket') {
    ln([P(70, -6 * b), P(36, 13 * b)], tr[0], 4);
    ln([P(70, 10 * b), P(36, 13 * b)], tr[1], 3);
    if (st === 'robe') {
      ln([P(56, -18 * b), P(30, 10 * b)], m[1], PX);
    }
  }
  if (st === 'bare' || st === 'collar' || st === 'pelt') {
    ln([P(52, 2 * b), P(50, 12 * b), P(44, 21 * b)], m[1], PX * 1.3);
    ln([P(32, 4 * b), P(32, 15 * b)], m[1], PX);
    ln([P(24, 4 * b), P(24, 14 * b)], m[1], PX);
    ln([P(57, -10 * b), P(48, -4 * b)], m[2], PX);
  }
  if (st === 'pelt') {
    const pm = M[L.pelt];
    cel(
      poly([P(70, -14 * b), P(66, -4 * b), P(46, 14 * b), P(40, 10 * b), P(62, -16 * b)]),
      pm[0],
      pm[1],
      pm[2],
      2,
      c.ol,
    );
    cel(() => ctx.ellipse(...P(43, 13 * b), 5, 4, 0, 0, 7), pm[1], pm[3], pm[0], 1.5, c.ol);
  }
  if (st === 'collar') {
    for (let k = 0; k < 4; k++) {
      const mm = M[k % 2 ? 'lapis' : 'gold'];
      ctx.fillStyle = mm[0];
      ctx.beginPath();
      poly([P(70 - k * 4, -20 * b), P(70 - k * 4, 24 * b), P(66 - k * 4, 24 * b), P(66 - k * 4, -20 * b)])();
      ctx.fill();
    }
    ctx.fillStyle = M.gold[2];
    for (let k = 0; k < 5; k++) {
      ctx.beginPath();
      ctx.arc(...P(56, -10 * b + k * 6 * b), 1.2, 0, 7);
      ctx.fill();
    }
  }
  if (st === 'coat') {
    ln([P(70, 6 * b), P(20, 16 * b)], m[3], PX * 1.4);
    for (let k = 0; k < 3; k++) {
      ctx.fillStyle = tr ? tr[2] : m[2];
      ctx.beginPath();
      ctx.arc(...P(52 - k * 12, 15 * b), 1.6, 0, 7);
      ctx.fill();
    }
    ln([P(70, -4 * b), P(56, 8 * b)], m[2], PX);
  }
  if (st === 'hessian') {
    const f = M.facing;
    cel(poly([P(70, 2 * b), P(68, 14 * b), P(40, 18 * b), P(40, 10 * b)]), f[0], f[1], f[2], 1.5, c.ol);
    ln([P(66, -16 * b), P(26, 18 * b)], M.strap[0], 3.4);
    ln([P(66, 14 * b), P(30, -16 * b)], M.strap[1], 3.4);
    for (let k = 0; k < 3; k++) {
      ctx.fillStyle = M.gold[0];
      ctx.beginPath();
      ctx.arc(...P(54 - k * 10, 12 * b), 1.5, 0, 7);
      ctx.fill();
    }
  }
  if (st === 'mail') {
    ctx.fillStyle = M.mail[1];
    for (let al = 4; al < 44; al += 4)
      for (let sd = -18; sd < 22; sd += 4) {
        ctx.fillRect(...P(al, (sd + (al % 8 ? 2 : 0)) * b), 1.2, 1.2);
      }
    ln([P(70, -4 * b), P(52, 8 * b), P(70, 14 * b)], m[2], PX * 1.4);
  }
  if (st === 'tunic') {
    ln([P(70, -2 * b), P(58, 8 * b), P(70, 14 * b)], m[3], PX * 1.6);
    ln([P(58, 8 * b), P(44, 8 * b)], m[3], PX);
  }
  if (st === 'tabard') {
    ln([P(72, -17 * b), P(72, 17 * b)], M.steel[0], 7);
    ln([P(70, -17 * b), P(70, 17 * b)], M.steel[2], PX * 1.2);
    ln([P(66, -18 * b), P(46, -22 * b)], M.steel[1], 6);
    lily(...P(46, 0), M.gold[0]);
    lily(...P(28, -9 * b), M.gold[0]);
    lily(...P(28, 9 * b), M.gold[0]);
  }
  if (st === 'sash') {
    ln([P(52, 2 * b), P(50, 12 * b), P(44, 21 * b)], m[1], PX * 1.3);
    ln([P(32, 4 * b), P(32, 15 * b)], m[1], PX);
    const sw = M[L.sash];
    cel(poly([P(72, -20 * b), P(72, -6 * b), P(14, 24 * b), P(10, 12 * b)]), sw[0], sw[1], sw[2], 2, c.ol);
    ctx.strokeStyle = sw[1];
    ctx.lineWidth = PX * 1.2;
    for (let k = 0; k < 7; k++) {
      const q = lerp2(P(70, -13 * b), P(12, 18 * b), k / 7);
      ctx.beginPath();
      ctx.arc(q[0], q[1] + 2, 2.4, 0, Math.PI);
      ctx.stroke();
    }
  }
  if (st === 'rags') {
    ln([P(70, 4 * b), P(18, 14 * b)], m[3], PX * 1.4);
    ctx.fillStyle = M.shirt[0];
    ctx.beginPath();
    poly([P(70, 0), P(66, 12 * b), P(40, 16 * b), P(46, 4 * b)])();
    ctx.fill();
    ln([P(48, -10 * b), P(40, -6 * b), P(34, -10 * b)], m[2], PX);
    ln([P(28, 10 * b), P(24, 4 * b)], m[3], PX);
    ctx.fillStyle = M.patch[0];
    ctx.fillRect(...P(30, -12 * b), 6, 5);
  }
  if (L.belt) {
    const bm = M[L.belt],
      w = L.beltW || 7;
    ctx.fillStyle = bm[0];
    ctx.beginPath();
    poly([P(8 + w, -20 * b), P(8 + w, 22 * b), P(8, 22 * b), P(8, -20 * b)])();
    ctx.fill();
    ctx.fillStyle = bm[1];
    ctx.beginPath();
    poly([P(9, -20 * b), P(9, 22 * b), P(8, 22 * b), P(8, -20 * b)])();
    ctx.fill();
    if (L.buckle) {
      ctx.fillStyle = bm[2];
      ctx.fillRect(...P(8 + w * 0.8, 12 * b), 5, 5);
    }
  }
  ctx.restore();
  ctx.beginPath();
  shape();
  ctx.strokeStyle = c.ol;
  ctx.lineWidth = PX * 1.3;
  ctx.stroke();
}
export function weapon(c, kind, e, h, p, t, back, M) {
  const d = nrm(e, h),
    n = [-d[1], d[0]],
    at = (k, s) => [h[0] + d[0] * k + n[0] * (s || 0), h[1] + d[1] * k + n[1] * (s || 0)];
  if (kind === 'staff') {
    const L2 = 46 + (p.ext || 0);
    stroke2(c, [at(-72), at(L2)], 6, M.iron[0]);
    ctx.strokeStyle = M.iron[2];
    ctx.lineWidth = PX;
    ctx.beginPath();
    ctx.moveTo(...at(-70, -1.5));
    ctx.lineTo(...at(L2 - 2, -1.5));
    ctx.stroke();
    for (const [a, b] of [
      [-72, -60],
      [L2 - 12, L2],
    ])
      stroke2(c, [at(a), at(b)], 7.5, M.gold[0]);
    if ((p.ext || 0) > 40) {
      ctx.fillStyle = M.gold[2];
      for (let i = 0; i < 4; i++) {
        const q = at(L2 * (0.3 + i * 0.2), Math.sin(t * 0.6 + i) * 6);
        ctx.fillRect(q[0] - 1, q[1] - 1, 2, 2);
      }
    }
  } else if (kind === 'katana' || kind === 'waki' || kind === 'saber') {
    const ln = kind === 'katana' ? 64 : kind === 'waki' ? 42 : 56,
      rd = kind === 'saber' ? 0.55 : 0.35;
    const dd = [d[0] * Math.cos(-rd) - d[1] * Math.sin(-rd), d[0] * Math.sin(-rd) + d[1] * Math.cos(-rd)],
      nn = [-dd[1], dd[0]],
      q = (k, s) => [h[0] + dd[0] * k + nn[0] * (s || 0), h[1] + dd[1] * k + nn[1] * (s || 0)];
    stroke2(c, [q(-14), q(2)], 4.5, kind === 'saber' ? '#3a2a1a' : M.tsuka[0]);
    stroke2(c, [q(3, -6), q(3, 6)], 3.5, M.gold[0]);
    const cur = kind === 'saber' ? 7 : 3;
    ctx.fillStyle = c.ol;
    ctx.beginPath();
    ctx.moveTo(...q(5, -3.6));
    ctx.quadraticCurveTo(...q(ln * 0.6, -3.6 - cur), ...q(ln + 2, -cur * 1.4));
    ctx.quadraticCurveTo(...q(ln * 0.6, 3.4 - cur), ...q(5, 3.4));
    ctx.fill();
    ctx.fillStyle = M.steel[0];
    ctx.beginPath();
    ctx.moveTo(...q(6, -2.2));
    ctx.quadraticCurveTo(...q(ln * 0.6, -2.2 - cur), ...q(ln, -cur * 1.4));
    ctx.quadraticCurveTo(...q(ln * 0.6, 2 - cur), ...q(6, 2));
    ctx.fill();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = PX;
    ctx.beginPath();
    ctx.moveTo(...q(8, -1.6));
    ctx.quadraticCurveTo(...q(ln * 0.6, -1.6 - cur), ...q(ln - 2, -cur * 1.4));
    ctx.stroke();
  } else if (kind === 'hammer') {
    stroke2(c, [at(-8), at(20)], 5, M.wood[0]);
    const hc = at(26),
      A = [hc[0] - d[0] * 8 - n[0] * 15, hc[1] - d[1] * 8 - n[1] * 15],
      B = [hc[0] - d[0] * 8 + n[0] * 15, hc[1] - d[1] * 8 + n[1] * 15],
      C = [hc[0] + d[0] * 9 + n[0] * 15, hc[1] + d[1] * 9 + n[1] * 15],
      Dd = [hc[0] + d[0] * 9 - n[0] * 15, hc[1] + d[1] * 9 - n[1] * 15];
    cel(poly([A, B, C, Dd]), M.hammer[0], M.hammer[1], M.hammer[2], 3, c.ol);
    ctx.strokeStyle = c.glow;
    ctx.lineWidth = PX * 1.2;
    ctx.beginPath();
    ctx.moveTo(...lerp2(A, Dd, 0.5));
    ctx.lineTo(...lerp2(lerp2(A, Dd, 0.5), lerp2(B, C, 0.5), 0.5));
    ctx.lineTo(...lerp2(B, C, 0.5));
    ctx.stroke();
  } else if (kind === 'club') {
    const pts = [at(-10, -3), at(56, -8), at(62, 0), at(56, 8), at(-10, 3)];
    cel(poly(pts), M.wood[0], M.wood[1], M.wood[2], 2.5, c.ol);
    ctx.fillStyle = M.wood[3];
    for (const k of [14, 30, 46]) {
      const q = at(k, (k % 3) - 1);
      ctx.fillRect(q[0] - 1, q[1] - 1, 3, 2);
    }
  } else if (kind === 'bow') {
    const draw = p.bowDraw || 0,
      a = at(0, -44),
      b = at(0, 44),
      m2 = at(14, 0),
      s = at(-draw * 22, 0);
    ctx.lineCap = 'round';
    for (const pass of [0, 1]) {
      ctx.lineWidth = pass ? 4 : 4 + PX * 2.4;
      ctx.strokeStyle = pass ? M.wood[0] : c.ol;
      ctx.beginPath();
      ctx.moveTo(...a);
      ctx.quadraticCurveTo(...m2, ...b);
      ctx.stroke();
    }
    ctx.strokeStyle = '#e8e2d0';
    ctx.lineWidth = PX;
    ctx.beginPath();
    ctx.moveTo(...a);
    ctx.lineTo(...s);
    ctx.lineTo(...b);
    ctx.stroke();
    if (draw > 0.2) {
      stroke2(c, [s, at(30, 0)], 1.6, '#d9c39a');
      ctx.fillStyle = '#c9d3de';
      ctx.beginPath();
      ctx.moveTo(...at(36, 0));
      ctx.lineTo(...at(29, -3));
      ctx.lineTo(...at(29, 3));
      ctx.fill();
    }
  } else if (kind === 'scepter') {
    stroke2(c, [at(-60), at(42)], 4.5, M.gold[1]);
    const top = at(42),
      tp = at(50, -8);
    stroke2(c, [top, at(48, -2), tp], 4.5, M.gold[0]);
    const bt = at(-60);
    stroke2(c, [bt, at(-68, -5)], 3.5, M.gold[0]);
    stroke2(c, [bt, at(-68, 5)], 3.5, M.gold[0]);
    ctx.fillStyle = M.lapis[0];
    for (const k of [-30, 0, 24]) {
      const q = at(k);
      ctx.fillRect(q[0] - 1.5, q[1] - 1.5, 3, 3);
    }
  } else if (kind === 'banner') {
    stroke2(c, [at(-58), at(74)], 4.5, M.wood[0]);
    ctx.fillStyle = c.ol;
    ctx.beginPath();
    ctx.moveTo(...at(74, -4));
    ctx.lineTo(...at(88, 0));
    ctx.lineTo(...at(74, 4));
    ctx.fill();
    ctx.fillStyle = M.steel[0];
    ctx.beginPath();
    ctx.moveTo(...at(75, -2.6));
    ctx.lineTo(...at(86, 0));
    ctx.lineTo(...at(75, 2.6));
    ctx.fill();
    const sg = n[0] > 0 ? -1 : 1,
      wv = (k) => Math.sin(t * 0.2 + k * 2) * 4,
      o = (a, s2, k) => {
        const q = at(a, s2 * sg);
        return [q[0] - CLX * k * 0.8, q[1] + wv(k) * k - CLY * k * 0.5];
      },
      F2 = [at(70, 0), o(70, -42, 1), o(54, -46, 1.1), o(40, -40, 0.9), at(40, 0)];
    cel(poly(F2), M.flag[0], M.flag[1], M.flag[2], 2.4, c.ol);
    lily(...lerp2(lerp2(F2[0], F2[1], 0.5), lerp2(F2[4], F2[3], 0.5), 0.5), M.gold[0]);
    stroke2(c, [at(-58), at(-64)], 5, M.gold[0]);
  } else if (kind === 'axe') {
    stroke2(c, [at(-14), at(46)], 4.5, M.wood[0]);
    stroke2(c, [at(-16), at(-12)], 5, M.gold[0]);
    const pts = [at(34, -3), at(26, -18), at(42, -27), at(58, -16), at(48, -3)];
    cel(poly(pts), M.bronze[0], M.bronze[1], M.bronze[2], 2.6, c.ol);
    ctx.strokeStyle = '#fff0c0';
    ctx.lineWidth = PX * 1.2;
    ctx.beginPath();
    ctx.moveTo(...at(28, -17));
    ctx.quadraticCurveTo(...at(42, -28), ...at(56, -16));
    ctx.stroke();
    stroke2(c, [at(46, 0), at(52, 4)], 4, M.bronze[1]);
  } else if (kind === 'pumpkin') {
    const q = at(6, 0),
      r = 11;
    cel(() => ctx.ellipse(q[0], q[1], r, r * 0.86, 0, 0, 7), M.pumpkin[0], M.pumpkin[1], M.pumpkin[2], 3, c.ol);
    ctx.strokeStyle = M.pumpkin[1];
    ctx.lineWidth = PX;
    for (const k of [-0.45, 0.45]) {
      ctx.beginPath();
      ctx.ellipse(q[0], q[1], r * Math.abs(k) * 1.4, r * 0.86, 0, 0, 7);
      ctx.stroke();
    }
    const fl = 0.7 + 0.3 * Math.sin(t * 0.5);
    ctx.fillStyle = `rgba(255,230,90,${fl})`;
    ctx.beginPath();
    ctx.moveTo(q[0] + 2, q[1] - 4);
    ctx.lineTo(q[0] + 6, q[1] - 1);
    ctx.lineTo(q[0] + 1, q[1] - 1);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(q[0] - 5, q[1] - 4);
    ctx.lineTo(q[0] - 1, q[1] - 1);
    ctx.lineTo(q[0] - 6, q[1] - 1);
    ctx.fill();
    ctx.fillRect(q[0] - 5, q[1] + 3, 10, 2);
    ctx.fillStyle = '#3a5a1a';
    ctx.fillRect(q[0] - 1, q[1] - r - 3, 3, 4);
  }
}
export function head3(c, S, p, t, L, M) {
  ctx.save();
  ctx.translate(...S.head);
  ctx.rotate((p.lean + p.hd + p.rot) * D);
  const sk = M[L.headSkin || 'skin'],
    hr = L.col.hair ? M.hair : null,
    mo0 = p.mo || 0,
    mo = EX === 'hurt' ? Math.max(mo0, 0.7) : mo0;
  const eyes = (x, y, col, pup) => {
    if (EX === 'hurt' || EX === 'ko') {
      ctx.fillStyle = '#141018';
      ctx.fillRect(x, y + 1, 5, 1.4);
      ctx.fillRect(x + 3, y - 0.5, 2, 1.2);
      ctx.fillRect(x + 3, y + 2.4, 2, 1.2);
      return;
    }
    if (EX === 'blink') {
      ctx.fillStyle = '#141018';
      ctx.fillRect(x, y + 1.6, 5, 1.2);
      return;
    }
    if (EX === 'smile') {
      ctx.fillStyle = '#141018';
      ctx.fillRect(x, y + 1.4, 1.5, 1.2);
      ctx.fillRect(x + 1.5, y + 0.4, 2, 1.2);
      ctx.fillRect(x + 3.5, y + 1.4, 1.5, 1.2);
      return;
    }
    ctx.fillStyle = col || '#f4f0e6';
    ctx.fillRect(x, y, 5, 3);
    ctx.fillStyle = pup || '#141018';
    ctx.fillRect(x + 3, y + (EX === 'fierce' ? 1 : 0), 2, EX === 'fierce' ? 2 : 3);
  };
  const brow = (col, x, y) => {
    const dy = EX === 'fierce' ? 3 : EX === 'hurt' ? -2.5 : EX === 'smile' ? -1 : 0;
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + 8, y - 1.5 + dy);
    ctx.lineTo(x + 8, y + 1 + dy);
    ctx.lineTo(x, y + 2);
    ctx.fill();
  };
  const nose = () => {
    ctx.fillStyle = sk[0];
    ctx.strokeStyle = c.ol;
    ctx.lineWidth = PX;
    ctx.beginPath();
    ctx.moveTo(13, -2);
    ctx.lineTo(18, 5);
    ctx.lineTo(13, 6);
    ctx.fill();
    ctx.stroke();
  };
  const mouth = (col) => {
    ctx.fillStyle = col || '#3a1414';
    const mo = EX === 'hurt' ? Math.max(mo0, 0.7) : EX === 'fierce' ? Math.max(mo0, 0.4) : mo0;
    if (EX === 'smile' && mo < 0.35) {
      ctx.strokeStyle = col || '#3a1414';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(7, 9);
      ctx.quadraticCurveTo(11, 13, 15, 9);
      ctx.stroke();
      return;
    }
    if (mo > 0.35) {
      ctx.beginPath();
      ctx.ellipse(11, 11, 3.5, 2 + mo * 3, 0, 0, 7);
      ctx.fill();
    } else ctx.fillRect(8, 10, 7, 1.6);
  };
  if (L.hair === 'none') {
    /* sin cabeza: cuello alto y llamas */ const g = M.coat;
    cel(
      () => {
        ctx.moveTo(-12, 14);
        ctx.lineTo(-11, 2);
        ctx.lineTo(12, 2);
        ctx.lineTo(13, 14);
        ctx.closePath();
      },
      g[0],
      g[1],
      g[2],
      2,
      c.ol,
    );
    ctx.fillStyle = '#2a0806';
    ctx.beginPath();
    ctx.ellipse(0, 3, 10, 3, 0, 0, 7);
    ctx.fill();
    for (let i = 0; i < 7; i++) {
      const ph = t * 0.35 + i * 1.7,
        hh = 10 + 6 * Math.sin(ph) + (i % 3) * 4,
        x = -8 + i * 2.6;
      ctx.fillStyle = i % 2 ? '#ff8a2a' : '#ffd25a';
      ctx.globalAlpha = 0.85;
      ctx.beginPath();
      ctx.moveTo(x - 3, 3);
      ctx.quadraticCurveTo(
        x + Math.sin(ph) * 3 - CLX * 0.2,
        -hh * 0.5,
        x + Math.sin(ph * 1.3) * 2 - CLX * 0.45,
        -hh - CLY * 0.2,
      );
      ctx.quadraticCurveTo(x + 2, -hh * 0.4, x + 3, 3);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    ctx.restore();
    return;
  }
  if (L.hair === 'jackal') {
    const j = M.jackal,
      g = M.gold,
      lp = M.lapis;
    cel(
      poly([
        [-6, -4],
        [-16, 28],
        [-4, 30],
        [4, 8],
      ]),
      lp[0],
      lp[1],
      lp[2],
      2,
      c.ol,
    );
    ctx.save();
    ctx.beginPath();
    poly([
      [-6, -4],
      [-16, 28],
      [-4, 30],
      [4, 8],
    ])();
    ctx.clip();
    ctx.fillStyle = g[0];
    for (let y = -4; y < 32; y += 6) ctx.fillRect(-20, y, 30, 3);
    ctx.restore();
    cel(
      poly([
        [-6, -10],
        [-6, -38],
        [4, -14],
      ]),
      j[1],
      j[3],
      j[0],
      2,
      c.ol,
    );
    cel(
      poly([
        [-1, -10],
        [3, -40],
        [9, -12],
      ]),
      j[0],
      j[1],
      j[2],
      2,
      c.ol,
    );
    ctx.fillStyle = '#5a2a2a';
    ctx.beginPath();
    poly([
      [1, -14],
      [3, -34],
      [6, -14],
    ])();
    ctx.fill();
    cel(
      () => {
        ctx.ellipse(0, 0, 12, 13, 0, 0, 7);
      },
      j[0],
      j[1],
      j[2],
      2.5,
      c.ol,
    );
    cel(
      poly([
        [4, -6],
        [30, 2],
        [30, 7],
        [22, 10],
        [4, 11],
      ]),
      j[0],
      j[1],
      j[2],
      2,
      c.ol,
    );
    ctx.fillStyle = '#000';
    ctx.fillRect(28, 2, 3, 3);
    ctx.fillStyle = g[0];
    ctx.beginPath();
    ctx.moveTo(2, -3);
    ctx.lineTo(13, -4);
    ctx.lineTo(8, 0);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.fillRect(8, -3, 2, 2);
    ctx.strokeStyle = g[0];
    ctx.lineWidth = PX * 1.4;
    ctx.beginPath();
    ctx.moveTo(2, -2);
    ctx.lineTo(-6, 0);
    ctx.stroke();
    if (mo > 0.35) {
      ctx.fillStyle = '#2a0808';
      ctx.beginPath();
      poly([
        [10, 8],
        [28, 7],
        [22, 12 + mo * 4],
      ])();
      ctx.fill();
    }
    ctx.restore();
    return;
  }
  /* capa trasera del cabello */
  const hx = -CLX * 0.55,
    hy = -CLY * 0.45;
  if (L.hair === 'long_black') {
    cel(
      poly([
        [-14, -10],
        [-22 + hx * 0.5, 10 + hy * 0.5],
        [-26 + hx, 34 + hy],
        [-14 + hx * 0.8, 30 + hy],
        [-6 + hx * 0.6, 36 + hy],
        [-4, 14],
      ]),
      hr[0],
      hr[1],
      hr[2],
      2,
      c.ol,
    );
  }
  if (L.hair === 'tied') {
    stroke2(
      c,
      [
        [-12, -6],
        [-24 + hx * 0.3, 2 + hy * 0.3],
        [-28 + hx * 0.8, 16 + hy * 0.8],
        [-24 + hx * 1.2, 30 + hy * 1.1],
      ],
      5,
      hr[0],
    );
  }
  if (L.hair === 'hood') {
    const g = M.green;
    cel(
      poly([
        [-16, -8],
        [-30 + hx * 0.5, 6 + hy * 0.5],
        [-40 + hx, 14 + hy],
        [-24 + hx * 0.6, 18 + hy * 0.6],
        [-14, 24],
        [-4, 22],
      ]),
      g[1],
      g[3],
      g[0],
      2,
      c.ol,
    );
  }
  if (L.hair === 'uruk') {
    const H0 = hr[0];
    cel(
      poly([
        [-14, -10],
        [-24 + hx * 0.4, 6 + hy * 0.4],
        [-24 + hx * 0.8, 26 + hy * 0.8],
        [-10 + hx * 0.6, 30 + hy * 0.7],
        [-4, 14],
      ]),
      H0,
      hr[1],
      hr[2],
      2,
      c.ol,
    );
    ctx.fillStyle = hr[2];
    for (let yy = 2; yy < 28; yy += 6)
      for (let xx = -21; xx < -8; xx += 5) ctx.fillRect(xx + hx * (yy / 30), yy + hy * (yy / 30), 2, 2);
  }
  if (L.hair === 'lion') {
    const mn = M.mane;
    for (let i = 0; i < 7; i++) {
      const a = -2.6 + i * 0.32;
      cel(
        poly([
          [-2 + Math.cos(a) * 14, -4 + Math.sin(a) * 14],
          [-2 + Math.cos(a + 0.15) * 30, -4 + Math.sin(a + 0.15) * 28],
          [-2 + Math.cos(a + 0.3) * 14, -4 + Math.sin(a + 0.3) * 14],
        ]),
        mn[0],
        mn[1],
        mn[2],
        1.5,
        c.ol,
      );
    }
  }
  if (L.hair === 'red_wild') {
    for (let i = 0; i < 6; i++) {
      const a = -2.8 + i * 0.34;
      cel(
        poly([
          [Math.cos(a) * 12, -2 + Math.sin(a) * 14],
          [Math.cos(a + 0.2) * 26 + Math.sin(t * 0.1 + i) * 1.5, -2 + Math.sin(a + 0.2) * 24],
          [Math.cos(a + 0.36) * 12, -2 + Math.sin(a + 0.36) * 14],
        ]),
        hr[0],
        hr[1],
        hr[2],
        1.5,
        c.ol,
      );
    }
  }
  /* cabeza */
  cel(() => ctx.ellipse(2, 0, 14, 17, 0, 0, 7), sk[0], sk[1], sk[2], 2.6, c.ol);
  if (L.hair === 'monkey') {
    const f = M.fur,
      fc = M.face;
    cel(() => ctx.ellipse(2, 0, 14, 17, 0, 0, 7), f[0], f[1], f[2], 2.6, c.ol);
    for (let i = 0; i < 5; i++) {
      const a = -2.6 + i * 0.4;
      cel(
        poly([
          [2 + Math.cos(a) * 12, Math.sin(a) * 15],
          [2 + Math.cos(a + 0.18) * 21, Math.sin(a + 0.18) * 22],
          [2 + Math.cos(a + 0.36) * 12, Math.sin(a + 0.36) * 15],
        ]),
        f[0],
        f[1],
        f[2],
        1.5,
        c.ol,
      );
    }
    cel(
      () => {
        ctx.moveTo(3, -8);
        ctx.quadraticCurveTo(10, -12, 17, -6);
        ctx.quadraticCurveTo(21, 4, 15, 13);
        ctx.quadraticCurveTo(8, 17, 3, 11);
        ctx.quadraticCurveTo(0, 2, 3, -8);
        ctx.closePath();
      },
      fc[0],
      fc[1],
      fc[2],
      1.8,
      c.ol,
    );
    cel(() => ctx.ellipse(-3, 1, 4, 5, 0, 0, 7), fc[1], fc[3], fc[0], 1.5, c.ol);
    eyes(8, -4, '#fff8d0', '#3a1a08');
    ctx.fillStyle = f[1];
    ctx.fillRect(6, -7, 10, 2);
    ctx.fillStyle = '#3a1414';
    ctx.fillRect(15, 3, 2, 2);
    mouth('#3a1414');
    stroke2(
      c,
      [
        [-12, -9],
        [2, -13],
        [16, -9],
      ],
      3,
      M.gold[0],
    );
    ctx.fillStyle = M.gold[2];
    ctx.fillRect(3, -14, 3, 2);
    ctx.restore();
    return;
  }
  ctx.fillStyle = sk[1];
  ctx.beginPath();
  ctx.ellipse(-3, 1, 3.2, 4.5, 0, 0, 7);
  ctx.fill();
  if (L.ear === 'point') {
    cel(
      poly([
        [-4, -2],
        [-9, -12],
        [0, -4],
      ]),
      sk[0],
      sk[1],
      sk[2],
      1.4,
      c.ol,
    );
  }
  eyes(7, -4, L.eyeW, L.eyeP);
  nose();
  mouth(L.lip);
  /* cabello y barba delanteros */
  const H = hr && hr[0],
    HD = hr && hr[1];
  if (L.hair === 'tied' || L.hair === 'long_black') {
    cel(
      () => {
        ctx.moveTo(14, -8);
        ctx.quadraticCurveTo(10, -21, -4, -19);
        ctx.quadraticCurveTo(-17, -15, -16, 4);
        ctx.lineTo(-9, 9);
        ctx.quadraticCurveTo(-8, -6, 4, -10);
        ctx.quadraticCurveTo(10, -11, 14, -8);
        ctx.closePath();
      },
      H,
      HD,
      hr[2],
      1.8,
      c.ol,
    );
    brow(H, 6, -8);
  }
  if (L.hair === 'white_back') {
    cel(
      () => {
        ctx.moveTo(9, -14);
        ctx.quadraticCurveTo(0, -20, -10, -15);
        ctx.quadraticCurveTo(-17, -6, -14, 8);
        ctx.lineTo(-9, 7);
        ctx.quadraticCurveTo(-8, -8, 9, -14);
        ctx.closePath();
      },
      H,
      HD,
      hr[2],
      1.6,
      c.ol,
    );
    brow(H, 6, -8);
  }
  if (L.hair === 'red_wild') {
    cel(
      () => {
        ctx.moveTo(15, -7);
        ctx.quadraticCurveTo(10, -22, -5, -19);
        ctx.quadraticCurveTo(-17, -14, -15, 6);
        ctx.lineTo(-8, 8);
        ctx.quadraticCurveTo(-8, -6, 4, -11);
        ctx.quadraticCurveTo(10, -12, 15, -7);
        ctx.closePath();
      },
      H,
      HD,
      hr[2],
      1.8,
      c.ol,
    );
    brow(HD, 6, -8);
  }
  if (L.hair === 'hood') {
    const g = M.green;
    cel(
      () => {
        ctx.moveTo(16, -6);
        ctx.quadraticCurveTo(14, -24, -2, -24);
        ctx.quadraticCurveTo(-18, -22, -18, 0);
        ctx.quadraticCurveTo(-16, 16, -6, 20);
        ctx.lineTo(-2, 14);
        ctx.quadraticCurveTo(-8, 0, -2, -12);
        ctx.quadraticCurveTo(8, -16, 16, -6);
        ctx.closePath();
      },
      g[0],
      g[1],
      g[2],
      2,
      c.ol,
    );
    ctx.fillStyle = H;
    ctx.fillRect(4, -12, 9, 3);
    brow(HD, 6, -8);
  }
  if (L.hair === 'lion') {
    const pl = M.pelt;
    cel(
      () => {
        ctx.moveTo(18, -8);
        ctx.quadraticCurveTo(14, -26, -4, -24);
        ctx.quadraticCurveTo(-20, -20, -18, 2);
        ctx.lineTo(-10, 6);
        ctx.quadraticCurveTo(-8, -10, 6, -12);
        ctx.quadraticCurveTo(14, -12, 18, -8);
        ctx.closePath();
      },
      pl[0],
      pl[1],
      pl[2],
      2,
      c.ol,
    );
    cel(
      () => {
        ctx.moveTo(4, -14);
        ctx.quadraticCurveTo(14, -26, 26, -16);
        ctx.lineTo(22, -10);
        ctx.quadraticCurveTo(14, -12, 4, -10);
        ctx.closePath();
      },
      pl[0],
      pl[1],
      pl[2],
      1.6,
      c.ol,
    );
    ctx.fillStyle = '#fff8e8';
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.moveTo(10 + i * 5, -11);
      ctx.lineTo(13 + i * 5, -11);
      ctx.lineTo(11.5 + i * 5, -7);
      ctx.fill();
    }
    ctx.fillStyle = '#1a0a04';
    ctx.fillRect(10, -19, 3, 2);
    ctx.fillRect(24, -15, 2, 2);
    cel(() => ctx.ellipse(-6, -22, 4, 4, 0, 0, 7), pl[1], pl[3], pl[0], 1.2, c.ol);
    brow(HD, 6, -8);
  }
  if (L.hair === 'bob') {
    cel(
      () => {
        ctx.moveTo(15, -5);
        ctx.quadraticCurveTo(13, -22, -3, -21);
        ctx.quadraticCurveTo(-18, -18, -17, 0);
        ctx.lineTo(-16, 10 + hy * 0.3);
        ctx.lineTo(-6, 10 + hy * 0.3);
        ctx.lineTo(-6, -2);
        ctx.quadraticCurveTo(3, -10, 15, -5);
        ctx.closePath();
      },
      H,
      HD,
      hr[2],
      1.8,
      c.ol,
    );
    ctx.fillStyle = HD;
    ctx.fillRect(2, -12, 11, 1.4);
    brow(HD, 6, -8);
  }
  if (L.hair === 'uruk') {
    cel(
      () => {
        ctx.moveTo(15, -6);
        ctx.quadraticCurveTo(11, -22, -4, -20);
        ctx.quadraticCurveTo(-17, -16, -15, 4);
        ctx.lineTo(-8, 6);
        ctx.quadraticCurveTo(-7, -7, 4, -10);
        ctx.quadraticCurveTo(10, -11, 15, -6);
        ctx.closePath();
      },
      H,
      HD,
      hr[2],
      1.8,
      c.ol,
    );
    ctx.fillStyle = hr[2];
    for (let i = 0; i < 5; i++) ctx.fillRect(-10 + i * 5, -17 + Math.abs(i - 2), 2, 2);
    stroke2(
      c,
      [
        [-15, -8],
        [0, -13],
        [15, -8],
      ],
      2.6,
      M.gold[0],
    );
    ctx.fillStyle = M.lapis[0];
    ctx.fillRect(6, -13, 3, 3);
    brow(HD, 6, -8);
  }
  if (L.beard === 'assyrian') {
    cel(
      poly([
        [-2, 5],
        [17, 6],
        [19, 18],
        [17, 36],
        [3, 36],
        [-3, 20],
      ]),
      H,
      HD,
      hr[2],
      1.8,
      c.ol,
    );
    ctx.fillStyle = hr[2];
    for (let yy = 12; yy < 34; yy += 5)
      for (let xx = 0; xx < 16; xx += 4) ctx.fillRect(xx + (((yy / 5) | 0) % 2) * 2, yy, 2, 2);
    ctx.fillStyle = HD;
    ctx.fillRect(1, 34, 16, 2);
    stroke2(
      c,
      [
        [6, 8],
        [13, 8],
        [18, 11],
      ],
      2.2,
      H,
    );
    if (mo > 0.35) {
      ctx.fillStyle = '#3a1414';
      ctx.beginPath();
      ctx.ellipse(11, 11, 3, 1 + mo * 3, 0, 0, 7);
      ctx.fill();
    }
  }
  if (L.beard === 'stubble') {
    ctx.fillStyle = shade(L.col.skin, -0.25);
    ctx.beginPath();
    ctx.moveTo(2, 7);
    ctx.quadraticCurveTo(10, 8, 16, 7);
    ctx.quadraticCurveTo(15, 15, 6, 17);
    ctx.quadraticCurveTo(0, 14, 2, 7);
    ctx.fill();
    mouth(L.lip);
  }
  if (L.beard === 'full' || L.beard === 'curly') {
    cel(
      () => {
        ctx.moveTo(-3, 4);
        ctx.quadraticCurveTo(0, 20, 8, 28);
        ctx.quadraticCurveTo(16, 22, 18, 8);
        ctx.quadraticCurveTo(12, 12, 6, 8);
        ctx.closePath();
      },
      H,
      HD,
      hr[2],
      1.8,
      c.ol,
    );
    if (L.beard === 'curly') {
      ctx.fillStyle = HD;
      for (let i = 0; i < 5; i++) ctx.fillRect(1 + i * 3, 12 + (i % 2) * 4, 2, 2);
    } else {
      ctx.strokeStyle = HD;
      ctx.lineWidth = PX;
      for (let i = 0; i < 3; i++) {
        ctx.beginPath();
        ctx.moveTo(4 + i * 4, 12);
        ctx.lineTo(5 + i * 3, 24);
        ctx.stroke();
      }
    }
    if (mo > 0.35) {
      ctx.fillStyle = '#3a1414';
      ctx.beginPath();
      ctx.ellipse(11, 11, 3, 1 + mo * 3, 0, 0, 7);
      ctx.fill();
    }
  }
  if (L.beard === 'goatee') {
    ctx.fillStyle = H;
    ctx.beginPath();
    ctx.moveTo(5, 11);
    ctx.quadraticCurveTo(10, 14, 15, 11);
    ctx.lineTo(11, 20);
    ctx.lineTo(8, 19);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(7, 8.5);
    ctx.quadraticCurveTo(11, 7, 15, 8.5);
    ctx.lineTo(14, 10);
    ctx.quadraticCurveTo(11, 9, 8, 10);
    ctx.closePath();
    ctx.fill();
  }
  if (L.beard === 'mustache') {
    stroke2(
      c,
      [
        [10, 7],
        [6, 14],
        [5, 22],
      ],
      2.4,
      H,
    );
    stroke2(
      c,
      [
        [14, 7],
        [17, 14],
        [18, 22],
      ],
      2.4,
      H,
    );
  }
  ctx.restore();
}
export function drawHuman(c, x, gy, face, p, t, sc) {
  const L = c.look,
    M = c.M,
    S = skel(p),
    b = c.bulk,
    z = c.sz * sc;
  setDraw(1 / z, p.sw || 0, p.swy || 0, p.ex || '');
  ctx.save();
  ctx.translate(x, gy);
  ctx.scale(face * z, z);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  const lw = L.legW || 1;
  if (L.cape) cape(c, S, M[L.cape], t, L.capeLow, L.tatter);
  if (L.tail) tail(c, S, M[L.tail], t);
  if (L.quiver) quiver(c, S, M);
  limb3(c, S.bhp, S.bk, S.bf, 13 * b * lw, 9.5 * b * lw, 6.2 * b, M[L.thigh], M[L.shin], 1);
  boot(c, S.bk, S.bf, M[L.foot], 1, L.bigFoot);
  limb3(c, S.bs, S.be, S.bh, 9 * b, 6.8 * b, 5.2 * b, M[L.upper], M[L.fore], 1);
  if (L.band) stroke2(c, [lerp2(S.bs, S.be, 0.55), lerp2(S.bs, S.be, 0.7)], 7 * b, M[L.band][1]);
  if (L.sleeve) sleeve(c, S.be, S.bh, M[L.sleeve], t, 1, L.sleeve2 || 16);
  if (L.wb) weapon(c, L.wb, S.be, S.bh, p, t, 1, M);
  hand3(c, S.bh, M[L.hand], 1, L.claw, S.be);
  if (L.skirt && !L.skirtFront) skirt(c, S, M[L.skirt], L.skirtLen, L.flare || 10, M, L);
  torso3(c, S, L, M);
  if (L.skirt && L.skirtFront) skirt(c, S, M[L.skirt], L.skirtLen, L.flare || 10, M, L);
  head3(c, S, p, t, L, M);
  limb3(c, S.fhp, S.fk, S.ff, 13.5 * b * lw, 10 * b * lw, 6.6 * b, M[L.thigh], M[L.shin], 0);
  boot(c, S.fk, S.ff, M[L.foot], 0, L.bigFoot);
  if (L.skirt && L.skirtOver) skirt(c, S, M[L.skirt], L.skirtLen, L.flare || 10, M, L);
  limb3(c, S.fs, S.fe, S.fh, 10.5 * b, 7.6 * b, 5.8 * b, M[L.upper], M[L.fore], 0);
  if (L.band) stroke2(c, [lerp2(S.fs, S.fe, 0.55), lerp2(S.fs, S.fe, 0.72)], 7.5 * b, M[L.band][0]);
  if (L.sleeve) sleeve(c, S.fe, S.fh, M[L.sleeve], t, 0, L.sleeve2 || 16);
  if (L.wf) weapon(c, L.wf, S.fe, S.fh, p, t, 0, M);
  hand3(c, S.fh, M[L.hand], 0, L.claw, S.fe);
  if (c.volt || p.volt) {
    ctx.strokeStyle = '#bff4ff';
    ctx.lineWidth = PX * 1.4;
    for (const h of [S.fh, S.bh]) {
      let q = [...h];
      ctx.beginPath();
      ctx.moveTo(...q);
      for (let i = 0; i < 4; i++) {
        q = [q[0] + (Math.random() - 0.5) * 16, q[1] - Math.random() * 12];
        ctx.lineTo(...q);
      }
      ctx.stroke();
    }
  }
  ctx.restore();
}
