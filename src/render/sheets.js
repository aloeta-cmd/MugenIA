/* Choque de Leyendas · render/sheets (generado a partir del index.html monolítico v1.4.0) */
import { _ } from '../audio/music.js';
import { CH, EXTRA } from '../content/roster.js';
import { hex } from '../engine/constants.js';

import { mats } from './human.js';
import { mk } from './sprites.js';

export const FB = {
  walk: ['run', 'idle'],
  run: ['walk', 'idle'],
  crouch: ['idle'],
  cblock: ['block', 'crouch'],
  block: ['hit', 'idle'],
  jump: ['idle'],
  fall: ['jump'],
  jpunch: ['punch', 'jump'],
  jkick: ['kick', 'jump'],
  cpunch: ['punch', 'crouch'],
  sweep: ['kick', 'crouch'],
  launch: ['punch'],
  special: ['punch'],
  super: ['special', 'punch'],
  hit: ['idle'],
  knock: ['hit'],
  down: ['knock', 'hit'],
  ko: ['down', 'knock', 'hit'],
  getup: ['crouch', 'idle'],
  win: ['idle'],
  intro: ['idle'],
  uppercut: ['launch', 'punch'],
  overhead: ['jkick', 'kick'],
  throw: ['punch'],
  dash: ['run', 'walk'],
  backdash: ['hit', 'idle'],
};
export const ATK = {
  P: 'punch',
  K: 'kick',
  cP: 'cpunch',
  cK: 'sweep',
  jP: 'jpunch',
  jK: 'jkick',
  L: 'launch',
  S: 'special',
  X: 'super',
  DP: 'uppercut',
  OH: 'overhead',
  T: 'throw',
};
export function findAnim(c, name, d) {
  d = d || 0;
  if (c.anims[name]) return c.anims[name];
  if (d > 5) return c.anims.idle;
  for (const k of FB[name] || ['idle']) {
    const a = findAnim(c, k, d + 1);
    if (a) return a;
  }
  return c.anims.idle;
}
export function animT(a, t) {
  const n = a.frames.length,
    i = Math.floor((t * a.fps) / 60);
  return a.loop ? ((i % n) + n) % n : Math.min(n - 1, Math.max(0, i));
}
export function animFor(f) {
  const c = f.c,
    s = f.st;
  if (s === 'attack') {
    const a = findAnim(c, ATK[f.mv.id] || 'punch'),
      n = a.frames.length,
      m = f.mv,
      t = f.t,
      h = Math.min(n - 1, a.hit != null ? a.hit : Math.floor(n / 2));
    let fi;
    if (t <= m.s) fi = Math.floor((t / Math.max(1, m.s + 1)) * h);
    else if (t <= m.s + m.a) fi = h;
    else fi = Math.min(n - 1, h + 1 + Math.floor(((t - m.s - m.a) / Math.max(1, m.r)) * (n - h - 1)));
    return [a, fi];
  }
  const back = f.face > 0 ? f.inp.l : f.inp.r;
  if (s === 'walk') {
    const a = findAnim(c, 'walk');
    let fi = animT(a, f.t);
    if (f.wd < 0) fi = a.frames.length - 1 - fi;
    return [a, fi];
  }
  if (s === 'crouch') {
    const a = findAnim(c, back ? 'cblock' : 'crouch');
    return [a, animT({ ...a, loop: false }, f.t)];
  }
  if (s === 'jump') {
    const fa = c.anims.fall;
    if (fa && f.vy < 0) return [fa, animT(fa, f.t)];
    const a = findAnim(c, 'jump'),
      n = a.frames.length;
    if (fa) return [a, animT({ ...a, loop: a.loop }, f.t)];
    return [a, f.vy > 3 ? 0 : f.vy > -3 ? Math.floor((n - 1) / 2) : n - 1];
  }
  if (s === 'bstun') {
    const a = findAnim(c, f.bLow ? 'cblock' : 'block');
    return [a, a.frames.length - 1];
  }
  if (s === 'dash') {
    const a = findAnim(c, f.dsh > 0 ? 'dash' : 'backdash');
    return [a, animT(a, f.t)];
  }
  if (s === 'throw') {
    const a = findAnim(c, 'throw');
    return [a, animT({ ...a, loop: false }, f.t)];
  }
  if (s === 'thrown') {
    const a = findAnim(c, 'hit');
    return [a, 0];
  }
  const nm = { hit: 'hit', knock: 'knock', down: 'down', ko: 'ko', getup: 'getup', win: 'win' }[s] || 'idle';
  const a = findAnim(c, nm);
  return [a, animT(a, f.t)];
}
export let TMP = null;
export function drawSheet(g, c, a, fi, x, y, face, scale, fl) {
  if (!a.ok) return;
  const col = a.frames[fi] ?? a.frames[0] ?? 0,
    W = g.canvas.width,
    H = g.canvas.height;
  const put = (gg, dx, dy) => {
    gg.save();
    gg.imageSmoothingEnabled = false;
    gg.translate(x + (dx || 0), y + (dy || 0));
    gg.scale(face * (c.faces === 'left' ? -1 : 1) * scale, scale);
    gg.drawImage(a.img, col * a.fw, a.row * a.fh, a.fw, a.fh, -a.ax, -a.ay, a.fw, a.fh);
    gg.restore();
  };
  put(g);
  const wash = (op, color, al) => {
    g.save();
    g.globalCompositeOperation = op;
    g.globalAlpha = al;
    g.fillStyle = color;
    g.fillRect(0, 0, W, H);
    g.restore();
  };
  if (c.tint || c.alt) {
    if (c.tint) wash('multiply', c.tint, c.tintA ?? 1);
    if (c.alt) wash('color', c.alt, c.altA ?? 0.6);
    g.save();
    g.globalCompositeOperation = 'destination-in';
    put(g);
    g.restore();
  }
  if (c.outline) {
    if (!TMP || TMP.width < W || TMP.height < H)
      TMP = mk(Math.max(W, TMP ? TMP.width : 0), Math.max(H, TMP ? TMP.height : 0));
    const t = TMP.getContext('2d');
    t.setTransform(1, 0, 0, 1, 0, 0);
    t.globalCompositeOperation = 'source-over';
    t.clearRect(0, 0, TMP.width, TMP.height);
    for (const [dx, dy] of [
      [-1, 0],
      [1, 0],
      [0, -1],
      [0, 1],
    ])
      put(t, dx, dy);
    t.globalCompositeOperation = 'source-in';
    t.fillStyle = c.outline;
    t.fillRect(0, 0, W, H);
    t.globalCompositeOperation = 'source-over';
    g.save();
    g.globalCompositeOperation = 'destination-over';
    g.drawImage(TMP, 0, 0, W, H, 0, 0, W, H);
    g.restore();
  }
  if (fl) {
    g.save();
    g.globalCompositeOperation = 'source-atop';
    g.fillStyle = 'rgba(255,255,255,.85)';
    g.fillRect(0, 0, W, H);
    g.restore();
  }
}
export function analyze(a) {
  try {
    const cv = mk(a.fw, a.fh),
      g = cv.getContext('2d', { willReadFrequently: true });
    let x0 = 1e9,
      y0 = 1e9,
      x1 = -1,
      y1 = -1,
      fx = 0,
      fn = 0;
    for (const col of a.frames.slice(0, 4)) {
      g.clearRect(0, 0, a.fw, a.fh);
      g.drawImage(a.img, col * a.fw, a.row * a.fh, a.fw, a.fh, 0, 0, a.fw, a.fh);
      const d = g.getImageData(0, 0, a.fw, a.fh).data;
      for (let y = 0; y < a.fh; y++)
        for (let x = 0; x < a.fw; x++)
          if (d[(y * a.fw + x) * 4 + 3] > 40) {
            if (x < x0) x0 = x;
            if (x > x1) x1 = x;
            if (y < y0) y0 = y;
            if (y > y1) y1 = y;
          }
    }
    if (x1 < 0) return null;
    g.clearRect(0, 0, a.fw, a.fh);
    g.drawImage(a.img, a.frames[0] * a.fw, a.row * a.fh, a.fw, a.fh, 0, 0, a.fw, a.fh);
    const d = g.getImageData(0, Math.max(0, y1 - 5), a.fw, Math.min(6, y1 + 1)).data;
    for (let i = 0; i < d.length; i += 4)
      if (d[i + 3] > 40) {
        fx += (i / 4) % a.fw;
        fn++;
      }
    return { x0, y0, x1, y1, w: x1 - x0 + 1, h: y1 - y0 + 1, fx: fn ? Math.round(fx / fn) : Math.round((x0 + x1) / 2) };
  } catch (e) {
    return null;
  }
}
export function addPack(P, base, urls) {
  const imgs = {},
    getImg = (src) => {
      if (!imgs[src]) {
        const im = new Image();
        im.src = urls && urls[src] ? urls[src] : (base || '') + src;
        imgs[src] = im;
        im.addEventListener('error', () =>
          console.error('No se pudo cargar la imagen ' + src + ' de ' + (P.name || '?')),
        );
      }
      return imgs[src];
    };
  const fr = P.frame || [64, 64],
    anims = {};
  for (const k in P.anims || {}) {
    const A = P.anims[k],
      fs = A.frame || fr,
      auto = fs === 'auto',
      st = A.start || 0,
      an = A.anchor || (Array.isArray(P.anchor) ? P.anchor : null);
    const nF = A.frames == null && auto ? 'auto' : A.frames;
    anims[k] = {
      name: k,
      img: getImg(A.image || P.image),
      fw: auto ? 0 : fs[0],
      fh: auto ? 0 : fs[1],
      autoF: auto,
      rows: A.rows || 1,
      row: A.row || 0,
      st,
      nF,
      rev: !!A.reverse,
      frames: [st],
      fps: A.fps || 10,
      loop: A.loop !== undefined ? !!A.loop : k === 'idle' || k === 'walk' || k === 'run',
      hit: A.hit,
      ax: an ? an[0] : null,
      ay: an ? an[1] : null,
      fixedA: !!an,
      ok: 0,
    };
  }
  if (!anims.idle) throw new Error('El personaje "' + (P.name || '?') + '" no tiene la animación "idle".');
  const st = P.stats || {},
    co = P.colors || {},
    glow = co.glow || '#ffcf4a';
  const c = {
    sheet: 1,
    name: String(P.name || 'SIN NOMBRE').toUpperCase(),
    tag: P.tag || '',
    anims,
    scale: typeof P.scale === 'number' ? P.scale : 1,
    faces: P.faces || 'right',
    hp: st.hp || 1000,
    spd: st.speed || 1,
    pow: st.power || 1,
    sp: ['lash', 'dash', 'spit', 'spike'].includes(st.special) ? st.special : 'dash',
    spN: P.specialName || 'Especial',
    suN: P.superName || 'Súper',
    glow,
    vein: co.accent || glow,
    body: co.body || '#3a3a4a',
    mid: co.light || '#8a8aa0',
    dk: co.dark || '#20202a',
    dk2: co.darker || '#101018',
    ol: '#000000',
    teeth: '#ffffff',
    eye: '#ffffff',
    hi: '#ffffff',
    sz: 1,
    bulk: 1,
    credit: P.credit || '',
    license: P.license || '',
    tint: co.tint || null,
    tintA: co.tintAmount,
    outline: co.outline || null,
    altColor: co.alt || null,
    shw: P.shadow || 30,
  };
  /* completa tamaño/número de fotogramas cuando la imagen termina de cargar */
  const fix = (a) => {
    const im = a.img;
    if (a.ok || !im.naturalWidth) return;
    if (a.autoF) {
      a.fh = Math.floor(im.naturalHeight / a.rows);
      a.fw = a.fh;
    }
    let fr2 = Array.isArray(a.nF)
      ? a.nF.map((i) => i + a.st)
      : Array.from(
          { length: a.nF === 'auto' ? Math.max(1, Math.floor(im.naturalWidth / a.fw) - a.st) : a.nF || 1 },
          (_, i) => i + a.st,
        );
    if (a.rev) fr2.reverse();
    a.frames = fr2;
    if (a.ax == null) {
      a.ax = a.fw / 2;
      a.ay = a.fh;
    }
    a.ok = 1;
  };
  const finish = () => {
    if (c.ready || !Object.values(anims).every((a) => a.ok)) return;
    c.ready = 1;
    const id = anims.idle,
      want = P.anchor === 'auto' || P.scale === 'auto' || P.trim;
    if (!want) return;
    const b = analyze(id);
    if (!b) {
      console.warn(
        c.name + ': recorte automático no disponible aquí (archivo local); usa "anchor" y "scale" con números.',
      );
      if (P.scale === 'auto') c.scale = (P.height || 112) / (id.fh * 0.6);
      return;
    }
    for (const a of Object.values(anims)) {
      if (a.fixedA) continue;
      const bb = a.fw === id.fw && a.fh === id.fh && a.img === id.img ? b : analyze(a) || b;
      a.ax = b === bb ? b.fx : bb.fx;
      a.ay = bb.y1 + 1;
    }
    if (P.scale === 'auto') c.scale = (P.height || 112) / b.h;
    if (!P.shadow) c.shw = Math.max(14, Math.round(b.w * c.scale * 0.42));
  };
  for (const a of Object.values(anims)) {
    if (a.img.complete && a.img.naturalWidth) fix(a);
    else
      a.img.addEventListener('load', () => {
        fix(a);
        finish();
      });
  }
  finish();
  CH.push(c);
  return c;
}
export function hueRot(h, deg) {
  let [r, g, b] = hex(h).map((v) => v / 255);
  const mx = Math.max(r, g, b),
    mn = Math.min(r, g, b),
    l = (mx + mn) / 2;
  let H = 0,
    S = 0;
  if (mx !== mn) {
    const d = mx - mn;
    S = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn);
    H = (mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4) / 6;
  }
  H = (((H + deg / 360) % 1) + 1) % 1;
  const q = l < 0.5 ? l * (1 + S) : l + S - l * S,
    p = 2 * l - q,
    f = (t) => {
      t = ((t % 1) + 1) % 1;
      return t < 1 / 6 ? p + (q - p) * 6 * t : t < 0.5 ? q : t < 2 / 3 ? p + (q - p) * (2 / 3 - t) * 6 : p;
    };
  return (
    '#' +
    [f(H + 1 / 3), f(H), f(H - 1 / 3)]
      .map((v) =>
        Math.round(v * 255)
          .toString(16)
          .padStart(2, '0'),
      )
      .join('')
  );
}
export const ALTS = new Map();
export function altOf(c) {
  if (ALTS.has(c)) return ALTS.get(c);
  const a = Object.assign(Object.create(Object.getPrototypeOf(c)), c);
  a.isAlt = 1;
  for (const k of ['dk2', 'dk', 'body', 'mid', 'hi', 'vein', 'glow']) if (c[k]) a[k] = hueRot(c[k], 150);
  if (c.sheet) {
    a.alt = c.altColor || a.glow;
    Object.defineProperty(a, 'scale', { get: () => c.scale });
    Object.defineProperty(a, 'shw', { get: () => c.shw });
  } else if (c.hum) {
    const col = {};
    const keep = new Set(['skin', 'face', 'steel', 'gold', 'tabi', 'under', 'kilt', 'strap', 'pants', 'pumpkin']);
    for (const k in c.look.col) col[k] = keep.has(k) ? c.look.col[k] : hueRot(c.look.col[k], k === 'hair' ? 40 : 150);
    a.look = { ...c.look, col };
    a.M = mats(a.look);
    a.pal = [a.ol, ...Object.values(a.M).flat(), ...EXTRA, a.glow, a.vein].map(hex);
    a.qc = new Map();
  } else {
    a.pal = [a.ol, a.dk2, a.dk, a.body, a.mid, a.hi, a.vein, a.eye, a.teeth, '#22000a', '#c9294f', a.glow].map(hex);
    a.qc = new Map();
  }
  ALTS.set(c, a);
  return a;
}

export function init() {
  for (const P of window.SPRITE_PACKS || []) {
    try {
      addPack(P, P.base);
    } catch (e) {
      console.error(e);
    }
  }
}
