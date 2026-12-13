/* Choque de Leyendas · engine/game (generado a partir del index.html monolítico v1.4.0) */
import { MUS } from '../audio/music.js';
import { say, sfx } from '../audio/sfx.js';
import { CH } from '../content/roster.js';
import { ai } from './ai.js';
import { burst, chk, introFx, ring, stepFx, stepProj } from './combat.js';
import { GY, SW, VW } from './constants.js';
import { lerpPose } from './pose-target.js';
import { FT, G } from './state.js';
import { bench, bringIn, mkTeam, stepTeams } from './teams.js';
import { EMPTY } from '../input/input.js';
import { homeOf, stepStory, storyStart } from '../modes/story.js';
import { dummyIn, stepTrain, trainStart } from '../modes/training.js';

import { altOf } from '../render/sheets.js';
import { STAGES, stepWeather, stg } from '../stages/index.js';
import { stepPause } from '../ui/pause.js';
import { short } from '../ui/portrait.js';

export const DIFF = [
  { n: 'FÁCIL', v: 0.1 },
  { n: 'NORMAL', v: 0.55 },
  { n: 'DIFÍCIL', v: 1.05 },
  { n: 'MAESTRO', v: 1.6 },
];
export function shuffle(a) {
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
export function toVs() {
  G.scr = 'vs';
  G.vsT = 0;
  if (G.mode === 0) {
    const ld = CH[rivals()[0]],
      h = STAGES.findIndex((S) => S.home && ld && S.home.includes(ld.name));
    G.stage = h >= 0 ? h : (G.so + G.li) % STAGES.length;
  } else G.stage = Math.floor(Math.random() * STAGES.length);
}
export function rivals() {
  return G.mode === 0 ? (G.sub === 'train' ? [G.dummy] : G.ladder[G.li]) : G.pk[1];
}
export function startMatch() {
  G.tm = [mkTeam(0, G.pk[0], false), mkTeam(1, rivals(), G.mode === 0)];
  G.f = [G.tm[0].figs[0], G.tm[1].figs[0]];
  /* espejo: si el rival usa el mismo personaje, se le da la paleta alternativa */
  for (const f of G.tm[1].figs) {
    const id = CH.indexOf(f.c);
    if (G.pk[0].includes(id)) f.c = altOf(f.c);
  }
  G.f[0].place(SW / 2 - 150, 1);
  G.f[1].place(SW / 2 + 150, -1);
  for (const f of G.f) {
    f.set('intro');
    if (f.c.intro === 'drop') {
      f.y = 300;
      f.vy = 0;
    }
  }
  G.lvl = DIFF[G.diff].v + (G.mode === 0 && G.sub !== 'train' ? G.li * (G.sub === 'story' ? 0.18 : 0.25) : 0);
  G.boss = G.sub === 'story' && G.li === G.ladder.length - 1;
  if (G.boss) G.lvl += 0.35;
  G.as = [];
  G.gh = [];
  G.proj = [];
  G.fx = [];
  G.timer = 99;
  G.tf = 0;
  G.ph = 'intro';
  G.pt = 0;
  G.hs = 0;
  G.freeze = 0;
  G.cmb = null;
  G.note = null;
  G.flash = 0;
  G.shakeV = 0;
  G.vic = null;
  G.ban = {
    t: G.boss ? 'RIVAL FINAL' : G.sub === 'story' ? 'RONDA ' + (G.li + 1) : 'EQUIPOS LISTOS',
    l: 70,
    c: G.boss ? '#ff3b4f' : '#fff',
  };
  G.pml = 0;
  G.cam = SW / 2 - VW / 2;
  G.camY = 0;
  G.scr = 'fight';
}
export function togglePause() {
  if (G.scr === 'fight') {
    G.pause = !G.pause;
    G.pm = 0;
  } else if (G.scr !== 'title') {
    G.scr = 'title';
  }
}
export function teamRatio(tm) {
  let a = 0,
    b = 0;
  for (const f of tm.figs) {
    a += Math.max(0, f.hp);
    b += f.c.hp;
  }
  return a / b;
}
export function stepFight(P) {
  if (G.pause) {
    stepPause(P);
    return;
  }
  G.pt++;
  stepWeather();
  if (G.flash > 0) G.flash--;
  if (G.shakeV > 0) G.shakeV *= 0.8;
  if (G.shakeV < 0.6) G.shakeV = 0;
  if (G.ban && --G.ban.l <= 0) G.ban = null;
  if (G.cmb && --G.cmb.t <= 0) G.cmb = null;
  if (G.note && --G.note.l <= 0) G.note = null;
  if (G.shake > 0) G.shake *= 0.85;
  if (G.shake < 0.6) G.shake = 0;
  /* las pulsaciones durante la pausa de impacto o el hiper también entran al búfer */
  if (G.ph === 'fight')
    for (let i = 0; i < 2; i++) {
      const f = G.f[i];
      if (f && !f.cpu) for (const b of 'pksx') if (P[i].pr[b]) f.buf[b] = 8;
    }
  if (G.freeze > 0) {
    G.freeze--;
    stepFx();
    return;
  }
  if (G.hs > 0) {
    G.hs--;
    stepFx();
    return;
  }
  if (G.ph === 'ko' && G.pt < 70 && G.pt % 3) return;
  const live = G.ph === 'fight';
  {
    const [a, b] = G.f;
    const ia = live ? P[0] : EMPTY,
      ib = live ? (b.cpu ? (G.sub === 'train' ? dummyIn(b, a) : ai(b, a)) : P[1]) : EMPTY;
    a.update(ia, b);
    b.update(ib, G.f[0]);
  }
  const [a, b] = G.f;
  a.phys();
  b.phys();
  const dx = b.x - a.x;
  if (Math.abs(dx) < 58 && Math.abs(a.y - b.y) < 140) {
    const push = (58 - Math.abs(dx)) / 2,
      sg = dx === 0 ? a.face : Math.sign(dx);
    a.x -= push * sg;
    b.x += push * sg;
  }
  const mid = (a.x + b.x) / 2;
  for (const f of G.f) {
    f.x = Math.max(mid - (VW / 2 - 34), Math.min(mid + (VW / 2 - 34), f.x));
    f.x = Math.max(32, Math.min(SW - 32, f.x));
  }
  /* rebote contra el borde del escenario */
  for (const f of G.f)
    if (f.st === 'knock' && !f.wb && f.hp > 0 && (f.x <= 33 || f.x >= SW - 33) && Math.abs(f.vx) > 4.5) {
      f.wb = 1;
      f.vx = -f.vx * 0.55;
      f.vy = Math.max(f.vy, 7);
      f.sq = -0.14;
      G.shake = Math.max(G.shake, 6);
      G.hs = Math.max(G.hs, 6);
      burst(f.x + (f.x < SW / 2 ? -20 : 20), GY - f.y - 80, stg().dust, 14, 8);
      ring(f.x + (f.x < SW / 2 ? -24 : 24), GY - f.y - 80, '#ffffff', 26);
      sfx('thud');
    }
  stepTeams();
  stepTrain();
  for (const f of [...G.f, ...G.as.map((s) => s.f)]) {
    const tr =
      f.st === 'dash' ||
      (f.st === 'attack' && f.mv && (f.mv.vx || f.mv.rise || f.mv.id === 'X' || f.mv.id === 'L')) ||
      (f.st === 'knock' && f.launched) ||
      (f.st === 'jump' && f.vy > 17);
    if (FT % 2 === 0) {
      if (tr) {
        f.tr.push({ x: f.x, y: f.y });
        if (f.tr.length > 4) f.tr.shift();
      } else if (f.tr.length) f.tr.shift();
    }
  }
  chk(a, b);
  chk(b, a);
  for (const s of G.as) {
    if (s.ph === 'out') continue;
    const o = G.f[1 - s.tm.side];
    chk(s.f, o);
    chk(o, s.f);
  }
  stepProj();
  stepFx();
  for (const f of G.f) lerpPose(f);
  for (const f of [...G.f, ...G.as.map((s) => s.f)]) {
    const q = f.cl || (f.cl = { x: 0, v: 0, y: 0, w: 0 }),
      air = f.y > 0.5,
      tx = Math.max(-16, Math.min(16, (f.vx || 0) * f.face * 2.4)) + Math.sin(FT * 0.045 + f.uid) * 1.6,
      ty = air ? Math.max(-10, Math.min(16, -(f.vy || 0) * 1.1)) : 0;
    q.v += (tx - q.x) * 0.09;
    q.v *= 0.8;
    q.x += q.v;
    q.w += (ty - q.y) * 0.1;
    q.w *= 0.78;
    q.y += q.w;
    f.pose.sw = q.x;
    f.pose.swy = q.y;
    const st = f.st;
    f.pose.ex =
      st === 'hit' || st === 'knock' || st === 'thrown' || st === 'bstun'
        ? 'hurt'
        : st === 'ko' || st === 'down'
          ? 'ko'
          : st === 'win'
            ? 'smile'
            : st === 'attack' || st === 'throw' || st === 'dash'
              ? 'fierce'
              : (FT + f.uid * 53) % 200 < 7
                ? 'blink'
                : '';
  }
  for (const tm of G.tm)
    for (const f of tm.figs) {
      if (f.hp < (f.hpL ?? f.hp)) f.hold = 40;
      f.hpL = f.hp;
      if (f.hold > 0) f.hold--;
      else if (f.hpS > f.hp && f.st !== 'hit') f.hpS = Math.max(f.hp, f.hpS - Math.max(2.5, (f.hpS - f.hp) * 0.06));
      if (f.hpS < f.hp) f.hpS = f.hp;
    }
  const tc = Math.max(0, Math.min(SW - VW, mid - VW / 2));
  G.cam += (tc - G.cam) * 0.12;
  const ty = Math.max(0, Math.max(a.y, b.y) - 150);
  G.camY += (ty - G.camY) * 0.15;
  if (G.ph === 'intro') {
    for (const f of G.f) if (f.st === 'intro' && f.t === 12) introFx(f);
    if (G.pt === 100) for (const f of G.f) if (f.st === 'intro') f.set('idle');
    if (G.pt === 70) {
      G.ban = { t: '¡PELEA!', l: 40, c: '#ffcf4a' };
      sfx('bell');
      say('¡Pelea!');
    }
    if (G.pt === 8) say(short(G.f[0].c).toLowerCase() + ' contra ' + short(G.f[1].c).toLowerCase(), 0.7);
    if (G.pt >= 100) G.ph = 'fight';
  } else if (G.ph === 'fight') {
    if (++G.tf % 60 === 0 && G.timer > 0) G.timer--;
    for (const tm of G.tm) {
      const p = G.f[tm.side];
      if (p.hp <= 0 && p.st === 'ko' && p.t > 45) {
        const n = bench(tm);
        if (n) bringIn(tm, n);
      }
    }
    const dead = G.tm.map((tm) => tm.figs.every((f) => f.hp <= 0));
    if (dead[0] || dead[1] || G.timer <= 0) {
      G.ph = 'ko';
      G.pt = 0;
      const ko = dead[0] || dead[1];
      G.ban = { t: ko ? 'K.O.' : '¡TIEMPO!', l: 110, c: '#ff3b4f', big: 1 };
      sfx('ko');
      say(ko ? '¡K O!' : '¡Tiempo!', 0.45);
      MUS.want = null;
      if (ko) {
        G.flash = 8;
        G.shake = 9;
        for (const f of G.f)
          if (f.hp <= 0) {
            burst(f.x, GY - f.y - 90, '#ffffff', 30, 16);
            burst(f.x, GY - f.y - 90, f.c.glow, 24, 12);
            ring(f.x, GY - f.y - 90, '#ffffff', 44);
            ring(f.x, GY - f.y - 90, f.c.glow, 30);
          }
      }
      const ra = teamRatio(G.tm[0]),
        rb = teamRatio(G.tm[1]);
      G.rw = Math.abs(ra - rb) < 1e-6 ? -1 : ra > rb ? 0 : 1;
    }
  } else if (G.ph === 'ko') {
    if (G.pt === 140 && G.rw >= 0) {
      const w = G.f[G.rw];
      if (w.hp > 0) w.set('win');
      G.ban = { t: (G.rw === 0 ? '1P' : G.mode === 0 ? 'CPU' : '2P') + ' GANA', l: 90, c: w.c.glow };
      MUS.want = 'win';
      say('¡Gana ' + short(w.c).toLowerCase() + '!');
    }
    if (G.pt === 230) {
      G.scr = 'end';
      G.win = G.rw;
      G.endT = 0;
      const wc = G.rw >= 0 ? G.f[G.rw].c : null,
        Q = wc && wc.quotes;
      G.quote = Q ? Q[Math.floor(Math.random() * Q.length)] : wc ? '¡Nadie detiene a ' + short(wc) + '!' : '';
    }
  }
}
export function stepMenus(P) {
  G.T++;
  stepWeather();
  if (G.scr === 'title' && G.T % 600 === 0) G.stage = (G.stage + 1) % STAGES.length;
  G.cam = (SW - VW) / 2 + Math.sin(G.T * 0.004) * ((SW - VW) / 2);
  G.camY = 0;
  if (G.scr === 'title') {
    const Q = P[0].pr,
      R2 = P[1].pr;
    if (Q.u || R2.u) {
      G.menu = (G.menu + 4) % 5;
      sfx('move');
    }
    if (Q.d || R2.d) {
      G.menu = (G.menu + 1) % 5;
      sfx('move');
    }
    if (G.menu === 4) {
      if (Q.l || R2.l) {
        G.diff = (G.diff + 3) % 4;
        sfx('move');
      }
      if (Q.r || R2.r || Q.p || R2.p) {
        G.diff = (G.diff + 1) % 4;
        sfx('pick');
      }
    } else if (P[0].pr.p || P[1].pr.p) {
      G.mode = [0, 0, 1, 0][G.menu];
      G.sub = ['story', 'arcade', 'versus', 'train'][G.menu];
      G.scr = 'sel';
      G.lock = [0, 0];
      G.pk = [[], []];
      sfx('pick');
    }
  } else if (G.scr === 'sel') {
    const n = G.mode === 0 ? 1 : 2;
    for (let i = 0; i < n; i++) {
      const p = P[i],
        pk = G.pk[i];
      if (!G.lock[i]) {
        const N = CH.length,
          cols = Math.min(5, Math.max(3, Math.ceil(Math.sqrt(N))));
        if (p.pr.l) {
          G.sel[i] = (G.sel[i] + N - 1) % N;
          sfx('move');
        }
        if (p.pr.r) {
          G.sel[i] = (G.sel[i] + 1) % N;
          sfx('move');
        }
        if (p.pr.u) {
          G.sel[i] = (G.sel[i] - cols + N * cols) % N;
          sfx('move');
        }
        if (p.pr.d) {
          G.sel[i] = (G.sel[i] + cols) % N;
          sfx('move');
        }
        if (p.pr.p) {
          if (!pk.includes(G.sel[i])) {
            pk.push(G.sel[i]);
            sfx('pick');
            if (pk.length === (G.sub === 'story' ? 1 : 3)) G.lock[i] = 1;
          } else sfx('block');
        } else if (p.pr.k) {
          if (pk.length) pk.pop();
          else if (i === 0) {
            G.scr = 'title';
            return;
          }
        }
      } else if (p.pr.k) {
        G.lock[i] = 0;
        pk.pop();
      }
    }
    if (G.mode === 0 && G.lock[0] && G.sub === 'story') {
      storyStart(G.pk[0][0]);
      return;
    }
    if (G.mode === 0 && G.lock[0] && G.sub === 'train') {
      trainStart();
      return;
    }
    if (G.mode === 0 && G.lock[0]) {
      G.ladder = [0, 1, 2].map(() => shuffle([...CH.keys()]).slice(0, 3));
      G.li = 0;
      G.so = Math.floor(Math.random() * STAGES.length);
      toVs();
    }
    if (G.mode === 1 && G.lock[0] && G.lock[1]) toVs();
  } else if (G.scr === 'story') stepStory(P);
  else if (G.scr === 'vs') {
    if (G.vsT === 15) sfx('vs');
    if (++G.vsT > 150 || ((P[0].pr.p || P[1].pr.p) && G.vsT > 30)) startMatch();
  } else if (G.scr === 'end' || G.scr === 'champ') {
    G.endT = (G.endT || 0) + 1;
    stepFx();
    if (G.endT > 40 && (P[0].pr.p || P[1].pr.p)) {
      if (G.scr === 'champ' || G.mode === 1) {
        G.scr = 'sel';
        G.lock = [0, 0];
        G.pk = [[], []];
      } else if (G.win === 0 && G.sub === 'story') {
        G.li++;
        if (G.li >= G.ladder.length) {
          G.st = { k: 'ending', t: 0, ci: G.pk[0][0] };
          G.stage = homeOf(CH[G.pk[0][0]]);
          G.scr = 'story';
          MUS.want = 'win';
        } else if (G.li === G.ladder.length - 1) {
          G.st = { k: 'rival', t: 0, ci: G.pk[0][0] };
          G.stage = homeOf(CH[G.ladder[G.li][0]]);
          G.scr = 'story';
        } else toVs();
      } else if (G.win === 0) {
        G.li++;
        if (G.li >= G.ladder.length) {
          G.scr = 'champ';
          G.endT = 0;
        } else toVs();
      } else toVs();
    }
  }
}

export function init() {
  Object.assign(G, {
    scr: 'title',
    menu: 0,
    mode: 0,
    sel: [0, 1],
    pk: [[], []],
    lock: [0, 0],
    f: [],
    tm: [],
    as: [],
    gh: [],
    proj: [],
    fx: [],
    timer: 99,
    tf: 0,
    ph: 'intro',
    pt: 0,
    hs: 0,
    freeze: 0,
    shake: 0,
    cam: SW / 2 - VW / 2,
    camY: 0,
    ban: null,
    cmb: null,
    note: null,
    lvl: 0.6,
    ladder: [],
    li: 0,
    vsT: 0,
    pause: 0,
    pm: 0,
    T: 0,
    win: -1,
    rw: -1,
    stage: 0,
    so: 0,
    flash: 0,
    shakeV: 0,
    vic: null,
    diff: 1,
  });
}
