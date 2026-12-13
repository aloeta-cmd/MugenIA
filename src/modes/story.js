/* Choque de Leyendas · modes/story (generado a partir del index.html monolítico v1.4.0) */
import { MUS } from '../audio/music.js';
import { say, sfx } from '../audio/sfx.js';
import { CH, STORY } from '../content/roster.js';
import { stepFx } from '../engine/combat.js';
import { LH, LW } from '../engine/constants.js';
import { shuffle, toVs } from '../engine/game.js';
import { G } from '../engine/state.js';
import { ctx } from '../render/canvas.js';
import { grad, tx } from '../render/scene.js';
import { STAGES } from '../stages/index.js';
import { frameBox, portrait, short } from '../ui/portrait.js';

export const chIdx = (n) => CH.findIndex((c) => c.name === n);
export const homeOf = (c) => {
  const h = STAGES.findIndex((S) => S.home && S.home.includes(c.name));
  return h >= 0 ? h : 0;
};
export function storyStart(ci) {
  const c = CH[ci],
    S = STORY[c.name] || {},
    rv = chIdx(S.rv);
  const pool = shuffle([...CH.keys()].filter((i) => i !== ci && i !== rv)).slice(0, 4);
  G.ladder = [...pool.map((i) => [i]), [rv >= 0 ? rv : pool[0]]];
  G.li = 0;
  G.so = 0;
  G.st = { k: 'intro', t: 0, ci };
  G.stage = homeOf(c);
  G.scr = 'story';
  MUS.want = 'menu';
  say(STORY[c.name] ? short(c).toLowerCase() : '', 0.6);
}
export function stepStory(P) {
  const s = G.st;
  s.t++;
  stepFx();
  const txt = storyText();
  const shown = Math.floor((s.t - 20) * 1.3);
  if (P[0].pr.p || P[1].pr.p) {
    if (shown < txt.length) s.t = Math.ceil(txt.length / 1.3) + 21;
    else {
      sfx('pick');
      if (s.k === 'intro' || s.k === 'rival') toVs();
      else {
        G.scr = 'title';
        G.sub = 'arcade';
      }
    }
  }
}
export function storyText() {
  const s = G.st,
    c = CH[s.ci],
    S = STORY[c.name] || { in: '', rl: '', end: '' };
  return s.k === 'intro' ? S.in : s.k === 'rival' ? S.rl : S.end;
}
export function typeBox(q, n, x, y, w, col) {
  const words = q.slice(0, Math.max(0, n)).split(' ');
  let line = '',
    ly = y;
  const mx = Math.floor((w - 12) / 8);
  for (const wd of words) {
    if ((line + ' ' + wd).trim().length > mx) {
      tx(line.trim(), x + 6, ly, 8, col, 'left');
      ly += 11;
      line = '';
    }
    line += ' ' + wd;
  }
  tx(line.trim(), x + 6, ly, 8, col, 'left');
}
export function drawStory() {
  const s = G.st,
    t = s.t,
    c = CH[s.ci],
    S = STORY[c.name] || {},
    rv = CH[chIdx(S.rv)] || c,
    q = storyText(),
    n = Math.floor((t - 20) * 1.3);
  ctx.fillStyle = `rgba(5,2,10,${s.k === 'ending' ? 0.25 : 0.45})`;
  ctx.fillRect(0, 0, LW, LH);
  if (s.k === 'ending') {
    ctx.save();
    ctx.translate(LW * 0.3, LH * 0.45);
    ctx.rotate(t * 0.004);
    for (let k = 0; k < 14; k++) {
      ctx.rotate(Math.PI / 7);
      ctx.fillStyle = k % 2 ? 'rgba(255,220,140,.12)' : 'rgba(255,240,200,.06)';
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(300, -30);
      ctx.lineTo(300, 30);
      ctx.fill();
    }
    ctx.restore();
    for (let k = 0; k < 24; k++) {
      const X = (k * 47 + t * 0.3 * (1 + (k % 3))) % LW,
        Y = LH - ((t * 0.5 + k * 31) % LH);
      ctx.fillStyle = k % 2 ? '#ffe8a0' : '#ffffff';
      ctx.fillRect(X | 0, Y | 0, 1, 1 + (k % 2));
    }
  }
  const e = Math.min(1, t / 18),
    off = (1 - e) * -160;
  if (s.k === 'rival') {
    ctx.drawImage(portrait(c, 1, 150, LH, 2.4, 52, ''), off - 10, 0);
    ctx.save();
    ctx.translate(-off, 0);
    ctx.drawImage(portrait(rv, -1, 150, LH, 2.4, 52, ''), LW - 140, 0);
    ctx.restore();
    tx('RIVAL FINAL', LW / 2, 10, 16, grad(10, 16, '#fff', '#ff3b4f'));
    tx(short(rv), LW / 2, 30, 8, rv.glow);
  } else {
    ctx.drawImage(portrait(c, 1, 180, LH, 2.6, 50, ''), off - 10, 0);
    tx(s.k === 'intro' ? 'HISTORIA' : 'FINAL', LW - 12, 10, 16, grad(10, 16, '#fff', c.glow), 'right');
    tx(c.name + ' · ' + c.tag, LW - 12, 30, 8, '#e8dcc0', 'right');
  }
  const bx = s.k === 'rival' ? 70 : 146,
    bw = s.k === 'rival' ? LW - 140 : LW - 154,
    bh = s.k === 'rival' ? 78 : 100,
    by = LH - 8 - bh;
  ctx.fillStyle = 'rgba(0,0,0,.8)';
  ctx.fillRect(bx, by, bw, bh);
  frameBox(bx, by, bw, bh, s.k === 'rival' ? rv.glow : c.glow);
  if (s.k === 'rival') tx(short(rv), bx + 6, by + 5, 8, rv.glow, 'left');
  typeBox(q, n, bx, by + (s.k === 'rival' ? 18 : 8), bw, '#fff');
  if (n >= q.length && G.T % 50 < 36)
    tx(s.k === 'ending' ? 'FIN  ·  F/ENTER' : 'F/ENTER', bx + bw - 6, by + bh - 12, 8, '#ffcf4a', 'right');
  ctx.fillStyle = '#000';
  ctx.fillRect(0, 0, LW, 4);
  ctx.fillRect(0, LH - 4, LW, 4);
}
