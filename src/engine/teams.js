/* Choque de Leyendas · engine/teams (generado a partir del index.html monolítico v1.4.0) */
import { say, sfx } from '../audio/sfx.js';
import { CH } from '../content/roster.js';
import { SW, VW } from './constants.js';
import { Fig } from './fighter.js';
import { lerpPose } from './pose-target.js';
import { G } from './state.js';
import { EMPTY } from '../input/input.js';

export function mkTeam(side, ids, cpu) {
  const tm = { side, meter: 0, cur: 0, asCd: 0, figs: [] };
  tm.figs = ids.map((id) => new Fig(CH[id], side, cpu, tm));
  return tm;
}
export function bench(tm) {
  if (!tm) return null;
  const n = tm.figs.length;
  for (let k = 1; k < n; k++) {
    const f = tm.figs[(tm.cur + k) % n];
    if (f.hp > 0 && !f.onField) return f;
  }
  return null;
}
export function ghost(f) {
  f.onField = true;
  f.mv = null;
  f.set('jump');
  f.vy = 13;
  f.vx = -f.face * 7;
  f.y = Math.max(f.y, 1);
  f.inv = 99;
  G.gh.push({ f, t: 0 });
}
export function bringIn(tm, n) {
  const o = G.f[1 - tm.side];
  n.place(tm.side === 0 ? G.cam + 70 : G.cam + VW - 70, tm.side === 0 ? 1 : -1);
  n.y = 240;
  n.set('jump');
  n.inv = 40;
  tm.cur = tm.figs.indexOf(n);
  G.f[tm.side] = n;
  G.note = { t: n.c.name + ' ENTRA', side: tm.side, l: 70, c: n.c.glow };
  void o;
}
export function stepTeams() {
  for (const g of G.gh) {
    g.t++;
    g.f.t++;
    g.f.phys();
    lerpPose(g.f);
  }
  G.gh = G.gh.filter((g) => {
    if (g.t > 40) {
      g.f.onField = false;
      g.f.place(g.f.x, g.f.face);
      return false;
    }
    return true;
  });
  for (const a of G.as) {
    const f = a.f,
      o = G.f[1 - a.tm.side];
    a.t++;
    if (a.ph === 'in') {
      f.t++;
      f.phys();
      if (!f.air) {
        f.face = o.x > f.x ? 1 : -1;
        f.start('S');
        a.ph = 'act';
      }
    } else if (a.ph === 'act') {
      f.update(EMPTY, o);
      f.phys();
      if (f.hp <= 0) {
        if (f.st === 'ko' && f.t > 30) a.done = 1;
      } else if (f.neutral()) {
        if (a.swap) {
          const old = G.f[a.tm.side];
          if (old.hp > 0) ghost(old);
          a.tm.cur = a.tm.figs.indexOf(f);
          G.f[a.tm.side] = f;
          f.onField = false;
          a.done = 1;
        } else {
          a.ph = 'out';
          a.t = 0;
          f.set('jump');
          f.vy = 14;
          f.vx = -f.face * 7;
          f.y = 1;
          f.inv = 99;
        }
      }
    } else {
      f.t++;
      f.phys();
      if (a.t > 32) a.done = 1;
    }
    f.x = Math.max(-40, Math.min(SW + 40, f.x));
    lerpPose(f);
  }
  G.as = G.as.filter((a) => {
    if (a.done) {
      if (!a.swap || a.f.hp <= 0) {
        a.f.onField = false;
        a.f.place(a.f.x, a.f.face);
      }
      return false;
    }
    return true;
  });
  for (const tm of G.tm) {
    if (tm.asCd > 0) tm.asCd--;
    for (const f of tm.figs)
      if (f !== G.f[tm.side] && !f.onField && f.hp > 0 && f.red > 0) {
        const r = Math.min(f.red, 0.5);
        f.hp += r;
        f.red -= r;
      }
  }
}

export function init() {
  G.tag = (tm) => {
    const o = G.f[tm.side],
      n = bench(tm);
    if (!n) return;
    ghost(o);
    n.place(o.x - o.face * 20, o.face);
    n.y = 230;
    n.vx = o.face * 2.5;
    n.set('jump');
    n.inv = 30;
    tm.cur = tm.figs.indexOf(n);
    G.f[tm.side] = n;
    G.note = { t: n.c.name + ' ENTRA', side: tm.side, l: 60, c: n.c.glow };
    sfx('swish');
  };
  G.assist = (tm) => {
    const p = G.f[tm.side],
      n = bench(tm);
    if (!n || tm.asCd > 0) return;
    n.place(Math.max(30, Math.min(SW - 30, p.x - p.face * 70)), p.face);
    n.y = 200;
    n.vx = p.face * 3;
    n.set('jump');
    n.onField = true;
    G.as.push({ f: n, tm, ph: 'in', t: 0, swap: 0 });
    tm.asCd = 300;
    G.note = { t: 'ASISTENCIA ' + n.c.name, side: tm.side, l: 50, c: n.c.glow };
    sfx('swish');
  };
  G.cross = (f) => {
    const tm = f.tm,
      n = bench(tm);
    if (!n || f.meter < 100) return;
    n.place(Math.max(30, Math.min(SW - 30, f.x - f.face * 60)), f.face);
    n.onField = true;
    n.start('X');
    G.as.push({ f: n, tm, ph: 'act', t: 0, swap: 1 });
    G.note = { t: 'HIPER EN EQUIPO', side: tm.side, l: 60, c: '#ffcf4a' };
    say('¡Híper en equipo!');
  };
}
