/* Choque de Leyendas · render/cel (generado a partir del index.html monolítico v1.4.0) */
import { D } from '../engine/constants.js';
import { ctx } from './canvas.js';
import { skel } from './skeleton.js';

export let PX = 1,
  CLX = 0,
  CLY = 0,
  EX = '';
/* el dibujo de figuras humanas fija escala de línea, inercia de telas y expresión */
export function setDraw(px, clx, cly, ex) {
  PX = px;
  CLX = clx;
  CLY = cly;
  EX = ex;
}
export const LT = [0.55, -0.83];
export function cel(build, base, dark, hi, sh, ol) {
  ctx.save();
  ctx.beginPath();
  build();
  ctx.clip();
  ctx.fillStyle = base;
  ctx.fillRect(-3000, -3000, 6000, 6000);
  ctx.beginPath();
  ctx.rect(-3000, -3000, 6000, 6000);
  ctx.save();
  ctx.translate(LT[0] * sh * PX, LT[1] * sh * PX);
  build();
  ctx.restore();
  ctx.fillStyle = dark;
  ctx.fill('evenodd');
  ctx.beginPath();
  ctx.rect(-3000, -3000, 6000, 6000);
  ctx.save();
  ctx.translate(-LT[0] * 1.2 * PX, -LT[1] * 1.2 * PX);
  build();
  ctx.restore();
  ctx.fillStyle = hi;
  ctx.fill('evenodd');
  ctx.restore();
  ctx.beginPath();
  build();
  ctx.strokeStyle = ol;
  ctx.lineWidth = PX * 1.3;
  ctx.stroke();
}
export function capsule(a, b, r1, r2) {
  return () => {
    const dx = b[0] - a[0],
      dy = b[1] - a[1],
      l = Math.hypot(dx, dy) || 1,
      nx = -dy / l,
      ny = dx / l,
      mx = (a[0] + b[0]) / 2,
      my = (a[1] + b[1]) / 2,
      bu = (r1 + r2) * 0.62,
      an = Math.atan2(ny, nx);
    ctx.moveTo(a[0] + nx * r1, a[1] + ny * r1);
    ctx.quadraticCurveTo(mx + nx * bu * 1.15, my + ny * bu * 1.15, b[0] + nx * r2, b[1] + ny * r2);
    ctx.arc(b[0], b[1], r2, an, an - Math.PI, true);
    ctx.quadraticCurveTo(mx - nx * bu, my - ny * bu, a[0] - nx * r1, a[1] - ny * r1);
    ctx.arc(a[0], a[1], r1, an + Math.PI, an, true);
    ctx.closePath();
  };
}
export function seg(c, a, b, r1, r2, back) {
  if (back) cel(capsule(a, b, r1, r2), c.dk, c.dk2, c.body, 2.2, c.ol);
  else {
    cel(capsule(a, b, r1, r2), c.body, c.dk, c.mid, 2.4, c.ol);
    const dx = b[0] - a[0],
      dy = b[1] - a[1],
      l = Math.hypot(dx, dy) || 1,
      nx = -dy / l,
      ny = dx / l,
      mx = (a[0] + b[0]) / 2,
      my = (a[1] + b[1]) / 2;
    ctx.strokeStyle = c.vein;
    ctx.lineWidth = PX;
    ctx.beginPath();
    ctx.moveTo(a[0] - nx * r1 * 0.2, a[1] - ny * r1 * 0.2);
    ctx.quadraticCurveTo(mx + nx * r1 * 0.4, my + ny * r1 * 0.4, b[0] - nx * r2 * 0.1, b[1] - ny * r2 * 0.1);
    ctx.stroke();
    const s = nx * LT[0] + ny * LT[1] > 0 ? 1 : -1;
    ctx.strokeStyle = c.hi;
    ctx.lineWidth = PX;
    ctx.beginPath();
    ctx.moveTo(mx + s * nx * r1 * 0.55 - dx * 0.15, my + s * ny * r1 * 0.55 - dy * 0.15);
    ctx.lineTo(mx + s * nx * r1 * 0.6 + dx * 0.05, my + s * ny * r1 * 0.6 + dy * 0.05);
    ctx.stroke();
  }
}
export function hand(c, e, h, back) {
  const b = c.bulk,
    dx = h[0] - e[0],
    dy = h[1] - e[1],
    l = Math.hypot(dx, dy) || 1,
    ux = dx / l,
    uy = dy / l;
  cel(
    () => ctx.arc(h[0], h[1], 7 * b, 0, 7),
    back ? c.dk : c.body,
    back ? c.dk2 : c.dk,
    back ? c.body : c.mid,
    2,
    c.ol,
  );
  ctx.strokeStyle = c.teeth;
  ctx.lineWidth = PX * 1.4;
  ctx.lineCap = 'round';
  for (let i = -1; i <= 1; i++) {
    const a = Math.atan2(uy, ux) + i * 0.45;
    ctx.beginPath();
    ctx.moveTo(h[0] + Math.cos(a) * 5, h[1] + Math.sin(a) * 5);
    ctx.lineTo(h[0] + Math.cos(a + 0.25) * 13 * b, h[1] + Math.sin(a + 0.25) * 13 * b);
    ctx.stroke();
  }
}
export function foot(c, k, f, back) {
  const an = Math.atan2(f[1] - k[1], f[0] - k[0]) - Math.PI / 2;
  cel(
    () => ctx.ellipse(f[0] + 7, f[1] - 2, 13, 6, an, 0, 7),
    back ? c.dk : c.body,
    back ? c.dk2 : c.dk,
    back ? c.body : c.mid,
    2,
    c.ol,
  );
}
export function tend(S, c, t, tw) {
  const b = c.bulk;
  const u = [S.sh[0] - S.hip[0], S.sh[1] - S.hip[1]],
    ul = Math.hypot(...u) || 1,
    n = [-u[1] / ul, u[0] / ul];
  const o = [S.hip[0] + u[0] * 0.82 - n[0] * 16 * b, S.hip[1] + u[1] * 0.82 - n[1] * 16 * b];
  ctx.lineCap = 'round';
  for (let i = 0; i < 4; i++) {
    let x = o[0],
      y = o[1],
      a = Math.atan2(-n[1], -n[0]) - 0.9 + i * 0.38;
    const pts = [[x, y]];
    for (let k = 0; k < 9; k++) {
      a += Math.sin(t * 0.06 + i * 1.7 + k * 0.6) * (0.16 + 0.12 * tw);
      const st = 5 + 4 * tw + i * 0.6;
      x += Math.cos(a) * st;
      y += Math.sin(a) * st;
      pts.push([x, y]);
    }
    for (const pass of [0, 1])
      for (let k = 0; k < 9; k++) {
        const w = Math.max(1.5, (7 - k * 0.72) * b);
        ctx.lineWidth = pass ? w : w + PX * 2.4;
        ctx.strokeStyle = pass ? (k % 3 === 1 ? c.body : c.dk) : c.ol;
        ctx.beginPath();
        ctx.moveTo(...pts[k]);
        ctx.lineTo(...pts[k + 1]);
        ctx.stroke();
      }
  }
}
export function torsoPath(S, b) {
  const h = S.hip,
    dx = S.sh[0] - h[0],
    dy = S.sh[1] - h[1],
    len = Math.hypot(dx, dy) || 1,
    u = [dx / len, dy / len],
    n = [-u[1], u[0]];
  const P = (al, sd) => [h[0] + (u[0] * al * len) / 62 + n[0] * sd, h[1] + (u[1] * al * len) / 62 + n[1] * sd];
  return P;
}
export function torso(S, c) {
  const b = c.bulk,
    P = torsoPath(S, b);
  cel(
    () => {
      ctx.moveTo(...P(0, -13 * b));
      ctx.quadraticCurveTo(...P(18, -17 * b), ...P(38, -20 * b));
      ctx.lineTo(...P(59, -22 * b));
      ctx.quadraticCurveTo(...P(68, -8 * b), ...P(66, 0));
      ctx.quadraticCurveTo(...P(66, 12 * b), ...P(58, 16 * b));
      ctx.quadraticCurveTo(...P(50, 31 * b), ...P(40, 25 * b));
      ctx.quadraticCurveTo(...P(18, 13 * b), ...P(0, 13 * b));
      ctx.closePath();
    },
    c.body,
    c.dk,
    c.mid,
    3.2,
    c.ol,
  );
  ctx.lineWidth = PX;
  ctx.strokeStyle = c.dk;
  ctx.beginPath();
  ctx.moveTo(...P(39, 22 * b));
  ctx.quadraticCurveTo(...P(34, 8 * b), ...P(42, -4 * b));
  ctx.moveTo(...P(27, 10 * b));
  ctx.lineTo(...P(27, 1));
  ctx.moveTo(...P(17, 9 * b));
  ctx.lineTo(...P(17, 1));
  ctx.stroke();
  ctx.strokeStyle = c.vein;
  ctx.beginPath();
  ctx.moveTo(...P(44, 2 * b));
  ctx.quadraticCurveTo(...P(52, 14 * b), ...P(58, 10 * b));
  ctx.moveTo(...P(44, 2 * b));
  ctx.quadraticCurveTo(...P(36, 18 * b), ...P(28, 20 * b));
  ctx.moveTo(...P(44, 2 * b));
  ctx.quadraticCurveTo(...P(50, -10 * b), ...P(60, -14 * b));
  ctx.moveTo(...P(44, 2 * b));
  ctx.quadraticCurveTo(...P(30, -6 * b), ...P(12, -10 * b));
  ctx.stroke();
  ctx.fillStyle = c.vein;
  ctx.beginPath();
  ctx.arc(...P(44, 2 * b), 2.6, 0, 7);
  ctx.fill();
  ctx.strokeStyle = c.hi;
  ctx.beginPath();
  ctx.moveTo(...P(50, 22 * b));
  ctx.lineTo(...P(44, 24 * b));
  ctx.stroke();
}
export function head(S, c, p) {
  ctx.save();
  ctx.translate(...S.head);
  ctx.rotate((p.lean + p.hd + p.rot) * D);
  cel(() => ctx.ellipse(9, 9, 13, 10, 0.3, 0, 7), c.body, c.dk, c.mid, 2, c.ol);
  cel(() => ctx.ellipse(2, 0, 18, 22, 0, 0, 7), c.body, c.dk, c.mid, 3, c.ol);
  ctx.fillStyle = c.body;
  ctx.beginPath();
  ctx.ellipse(9, 9, 12, 9, 0.3, 0, 7);
  ctx.fill();
  ctx.strokeStyle = c.hi;
  ctx.lineWidth = PX;
  ctx.beginPath();
  ctx.arc(4, -2, 15, -1.6, -0.9);
  ctx.stroke();
  const mo = p.mo,
    mh = 3 + mo * 13;
  ctx.fillStyle = '#22000a';
  ctx.beginPath();
  ctx.moveTo(-6, 7);
  ctx.quadraticCurveTo(8, 12, 22, 4);
  ctx.lineTo(22, 4 + mh * 0.7);
  ctx.quadraticCurveTo(8, 12 + mh, -6, 7 + mh * 0.4);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = c.teeth;
  for (let i = 0; i < 7; i++) {
    const x = -4 + i * 3.9,
      yy = 7.6 + Math.sin((i / 6) * Math.PI) * 3.6 - i * 0.35;
    ctx.beginPath();
    ctx.moveTo(x - 1.8, yy);
    ctx.lineTo(x + 1.8, yy);
    ctx.lineTo(x, yy + 3.4 + mo * 3.5);
    ctx.fill();
    const yl = yy + mh * 0.55 + mo * 3;
    ctx.beginPath();
    ctx.moveTo(x - 1.6, yl + 2);
    ctx.lineTo(x + 1.6, yl + 2);
    ctx.lineTo(x + 0.8, yl - 2 - mo * 3);
    ctx.fill();
  }
  if (mo > 0.5) {
    ctx.strokeStyle = '#c9294f';
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(14, 8 + mh * 0.5);
    ctx.bezierCurveTo(28, 12 + mh * 0.6, 36, 26, 27, 34 + mo * 4);
    ctx.stroke();
  }
  ctx.fillStyle = c.eye;
  ctx.beginPath();
  if (c.eyeT === 0) {
    ctx.moveTo(3, 0);
    ctx.quadraticCurveTo(10, -15, 21, -13);
    ctx.quadraticCurveTo(17, -2, 3, 0);
    ctx.moveTo(-2, 0);
    ctx.quadraticCurveTo(-7, -12, -13, -11);
    ctx.quadraticCurveTo(-10, -1, -2, 0);
  } else if (c.eyeT === 1) {
    ctx.moveTo(4, -2);
    ctx.lineTo(12, -9);
    ctx.lineTo(21, -11);
    ctx.lineTo(17, -4);
    ctx.lineTo(10, -3);
    ctx.closePath();
    ctx.moveTo(-1, -2);
    ctx.lineTo(-8, -8);
    ctx.lineTo(-13, -8);
    ctx.lineTo(-9, -3);
    ctx.closePath();
  } else if (c.eyeT === 2) {
    for (const [x, y, r] of [
      [15, -8, 4.2],
      [7, -11, 3.6],
      [17, -1, 2.6],
      [-2, -10, 2.8],
      [0, -3, 2],
    ]) {
      ctx.moveTo(x + r, y);
      ctx.arc(x, y, r, 0, 7);
    }
  } else {
    ctx.moveTo(-6, -4);
    ctx.quadraticCurveTo(8, -18, 21, -10);
    ctx.quadraticCurveTo(15, 1, -6, -1);
    ctx.closePath();
  }
  ctx.fill();
  ctx.strokeStyle = c.ol;
  ctx.lineWidth = PX;
  ctx.stroke();
  ctx.restore();
}
export function lash(S, c, p, t) {
  const dx = S.fh[0] - S.fe[0],
    dy = S.fh[1] - S.fe[1],
    l = Math.hypot(dx, dy) || 1,
    d = [dx / l, dy / l],
    n = [-d[1], d[0]],
    N = 16,
    pts = [];
  for (let k = 0; k <= N; k++) {
    const s = k / N,
      w = Math.sin(s * Math.PI * 2.5 - t * 0.5) * 9 * s * (1 - s * 0.4);
    pts.push([S.fh[0] + d[0] * s * p.ext + n[0] * w, S.fh[1] + d[1] * s * p.ext + n[1] * w]);
  }
  ctx.lineCap = 'round';
  for (const pass of [0, 1])
    for (let k = 0; k < N; k++) {
      const w = 12 * (1 - k / N) + 4 + p.maw * 8;
      ctx.lineWidth = pass ? w : w + PX * 2.6;
      ctx.strokeStyle = pass ? c.body : c.ol;
      ctx.beginPath();
      ctx.moveTo(...pts[k]);
      ctx.lineTo(...pts[k + 1]);
      ctx.stroke();
    }
  ctx.strokeStyle = c.mid;
  ctx.lineWidth = PX * 1.5;
  ctx.beginPath();
  ctx.moveTo(...pts[0]);
  for (const q of pts) ctx.lineTo(q[0] - n[0] * 3, q[1] - n[1] * 3);
  ctx.stroke();
  ctx.strokeStyle = c.vein;
  ctx.lineWidth = PX;
  ctx.beginPath();
  ctx.moveTo(...pts[0]);
  for (const q of pts) ctx.lineTo(q[0] + n[0] * 2, q[1] + n[1] * 2);
  ctx.stroke();
  const e = pts[N];
  ctx.save();
  ctx.translate(...e);
  ctx.rotate(Math.atan2(d[1], d[0]));
  if (p.maw > 0.05) {
    const m = p.maw,
      o = 0.45 + 0.35 * Math.sin(t * 0.4);
    ctx.fillStyle = '#22000a';
    ctx.beginPath();
    ctx.moveTo(-14, 0);
    ctx.lineTo(48 * m, -30 * m * o);
    ctx.lineTo(48 * m, 30 * m * o);
    ctx.fill();
    for (const sg of [-1, 1]) {
      cel(
        () => {
          ctx.moveTo(-20, 0);
          ctx.quadraticCurveTo(10 * m, sg * -46 * m, 56 * m, sg * -30 * m * o);
          ctx.quadraticCurveTo(22 * m, sg * -14 * m * o, -20, 0);
          ctx.closePath();
        },
        c.body,
        c.dk,
        c.mid,
        3,
        c.ol,
      );
      ctx.fillStyle = c.teeth;
      for (let i = 0; i < 6; i++) {
        const x = 6 * m + i * 8 * m,
          y = sg * -(30 * m * o) * (0.35 + i * 0.11);
        ctx.beginPath();
        ctx.moveTo(x - 3 * m, y);
        ctx.lineTo(x + 3 * m, y);
        ctx.lineTo(x, y + sg * 9 * m);
        ctx.fill();
      }
    }
    ctx.fillStyle = c.eye;
    ctx.beginPath();
    ctx.ellipse(10 * m, -22 * m * o - 6, 7 * m, 3 * m, -0.3, 0, 7);
    ctx.fill();
  } else {
    ctx.fillStyle = c.teeth;
    ctx.beginPath();
    ctx.moveTo(0, -5);
    ctx.lineTo(16, 0);
    ctx.lineTo(0, 5);
    ctx.fill();
  }
  ctx.restore();
}
export function drawFig(c, x, gy, face, p, t, sc) {
  const S = skel(p),
    b = c.bulk,
    z = c.sz * sc;
  PX = 1 / z;
  ctx.save();
  ctx.translate(x, gy);
  ctx.scale(face * z, z);
  ctx.lineJoin = 'round';
  tend(S, c, t, p.tw);
  seg(c, S.bhp, S.bk, 12 * b, 9 * b, 1);
  seg(c, S.bk, S.bf, 9 * b, 6 * b, 1);
  foot(c, S.bk, S.bf, 1);
  seg(c, S.bs, S.be, 9 * b, 7.5 * b, 1);
  seg(c, S.be, S.bh, 7.5 * b, 5.5 * b, 1);
  hand(c, S.be, S.bh, 1);
  torso(S, c);
  head(S, c, p);
  seg(c, S.fhp, S.fk, 13 * b, 9.5 * b);
  seg(c, S.fk, S.ff, 9.5 * b, 6.5 * b);
  foot(c, S.fk, S.ff);
  seg(c, S.fs, S.fe, 10 * b, 8 * b);
  seg(c, S.fe, S.fh, 8 * b, 6 * b);
  if (p.ext > 2) lash(S, c, p, t);
  hand(c, S.fe, S.fh);
  ctx.restore();
}
