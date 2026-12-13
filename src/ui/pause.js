/* Choque de Leyendas · ui/pause (generado a partir del index.html monolítico v1.4.0) */
import { t } from '../i18n/index.js';
import { sfx } from '../audio/sfx.js';
import { CH } from '../content/roster.js';
import { LH, LW, SW } from '../engine/constants.js';
import { G } from '../engine/state.js';
import { BEH, trainStart } from '../modes/training.js';
import { ctx } from '../render/canvas.js';
import { grad, tx } from '../render/scene.js';
import { overlay } from './end.js';
import { icon, short } from './portrait.js';

const yesNo = (v) => t(v ? 'common.yes' : 'common.no');
export function pauseItems() {
  const it = [
    { t: t('pause.continue'), a: 'go' },
    { t: t('pause.moves'), a: 'moves' },
  ];
  if (G.sub === 'train')
    it.push(
      { t: t('pause.dummy', { mode: BEH[G.tr.beh] }), a: 'beh' },
      { t: t('pause.rival', { name: short(CH[G.dummy]) }), a: 'dummy' },
      { t: t('pause.hitboxes', { on: yesNo(G.tr.hb) }), a: 'hb' },
      { t: t('pause.meter', { on: yesNo(G.tr.meter) }), a: 'meter' },
      { t: t('pause.reset'), a: 'reset' },
    );
  it.push({ t: t('pause.quit'), a: 'quit' });
  return it;
}
export function stepPause(P) {
  const Q = P[0].pr,
    R2 = P[1].pr;
  if (G.pml) {
    if (Q.p || Q.k || R2.p || R2.k) {
      G.pml = 0;
      sfx('move');
    }
    return;
  }
  const it = pauseItems(),
    n = it.length;
  if (Q.u || R2.u) {
    G.pm = (G.pm + n - 1) % n;
    sfx('move');
  }
  if (Q.d || R2.d) {
    G.pm = (G.pm + 1) % n;
    sfx('move');
  }
  G.pm = Math.min(G.pm, n - 1);
  const a = it[G.pm].a,
    dir = Q.l || R2.l ? -1 : Q.r || R2.r || Q.p || R2.p ? 1 : 0;
  if (!dir) return;
  if (a === 'beh') {
    G.tr.beh = (G.tr.beh + BEH.length + dir) % BEH.length;
    sfx('pick');
  } else if (a === 'dummy') {
    do G.dummy = (G.dummy + CH.length + dir) % CH.length;
    while (G.dummy === G.pk[0][0]);
    sfx('pick');
    const pm = G.pm;
    trainStart();
    G.ph = 'fight';
    G.pt = 100;
    for (const f of G.f) f.set('idle');
    G.pause = 1;
    G.pm = pm;
  } else if (a === 'hb') {
    G.tr.hb ^= 1;
    sfx('pick');
  } else if (a === 'meter') {
    G.tr.meter ^= 1;
    sfx('pick');
  } else if (!(Q.p || R2.p)) return;
  else if (a === 'go') G.pause = 0;
  else if (a === 'moves') {
    G.pml = 1;
    sfx('pick');
  } else if (a === 'reset') {
    G.f[0].place(SW / 2 - 150, 1);
    G.f[1].place(SW / 2 + 150, -1);
    G.proj = [];
    G.tr.dmg = G.tr.max = G.tr.hits = 0;
    G.pause = 0;
  } else if (a === 'quit') {
    G.pause = 0;
    G.scr = 'title';
  }
}
export function arrow(d, x, y) {
  const dx = ((d - 1) % 3) - 1,
    dy = -(Math.floor((d - 1) / 3) - 1),
    cx = x + 4,
    cy = y + 4,
    L = Math.hypot(dx, dy) || 1,
    ux = dx / L,
    uy = dy / L;
  ctx.strokeStyle = '#000';
  ctx.lineWidth = 3;
  for (const [c, w] of [
    ['#000', 3],
    ['#fff', 1.2],
  ]) {
    ctx.strokeStyle = c;
    ctx.lineWidth = w;
    ctx.beginPath();
    ctx.moveTo(cx - ux * 3.5, cy - uy * 3.5);
    ctx.lineTo(cx + ux * 3.5, cy + uy * 3.5);
    ctx.moveTo(cx + ux * 3.5, cy + uy * 3.5);
    ctx.lineTo(cx + ux * 1 - uy * 2.5, cy + uy * 1 + ux * 2.5);
    ctx.moveTo(cx + ux * 3.5, cy + uy * 3.5);
    ctx.lineTo(cx + ux * 1 + uy * 2.5, cy + uy * 1 - ux * 2.5);
    ctx.stroke();
  }
}
export function cmdStr(s, x, y) {
  const B = {
    P: ['F', '#ffcf4a'],
    K: ['G', '#4dd2ff'],
    S: ['H', '#ff7ad9'],
    X: ['R', '#ff4d4d'],
    A: ['E', '#9dff5e'],
    T: ['Q', '#9dff5e'],
  };
  let cx = x;
  for (const ch of s) {
    if (/[1-9]/.test(ch)) {
      arrow(+ch, cx, y);
      cx += 9;
    } else if (B[ch]) {
      tx(B[ch][0], cx + 1, y, 8, B[ch][1], 'left');
      cx += 10;
    } else {
      tx(ch, cx, y, 8, '#cdbfe0', 'left');
      cx += ch === ' ' ? 5 : 9;
    }
  }
}
export function drawMoves() {
  const f = G.f[0],
    c = f.c;
  overlay(0.85);
  tx('MOVIMIENTOS', LW / 2, 8, 16, grad(8, 16, '#fff', c.glow));
  icon(c, 20, 6, 30, 1, false);
  tx(short(c), 56, 8, 8, c.glow, 'left');
  tx('ESP: ' + c.spN + '  ·  HIPER: ' + c.suN, LW / 2, 28, 8, c.glow);
  const rows = [
    ['Puño / Patada', 'P / K'],
    ['Especial', '236+P   o   S'],
    ['Gancho ascendente', '623+P'],
    ['Patada en salto', '214+K'],
    ['Lanzador', '2+S'],
    ['Agarre', 'P+K'],
    ['Hiper', '236+K   o   X'],
    ['Hiper en equipo', 'X durante un hiper'],
    ['Asistencia / relevo', 'A / T'],
    ['Dash / paso atrás', '66 / 44'],
    ['Súper salto', '2 8'],
  ];
  rows.forEach(([n, cm], i) => {
    const y = 44 + i * 14;
    ctx.fillStyle = i % 2 ? 'rgba(255,255,255,.04)' : 'rgba(255,255,255,.08)';
    ctx.fillRect(20, y - 2, LW - 40, 13);
    tx(n, 26, y, 8, '#fff', 'left');
    cmdStr(cm, 212, y);
  });
  tx('Flechas según mires a la derecha · F/G: cerrar', LW / 2, LH - 12, 8, '#9d8fb3');
}
export function drawPause() {
  if (G.pml) return drawMoves();
  overlay(0.72);
  tx('PAUSA', LW / 2, G.sub === 'train' ? 14 : 50, 24, '#fff');
  const it = pauseItems(),
    y0 = G.sub === 'train' ? 48 : 96;
  it.forEach((o, i) => {
    const sel = G.pm === i,
      y = y0 + i * 16;
    if (sel) {
      ctx.fillStyle = 'rgba(107,47,192,.7)';
      ctx.fillRect(LW / 2 - 90, y - 3, 180, 14);
    }
    tx(
      (sel && /:/.test(o.t) ? '< ' : '') + o.t + (sel && /:/.test(o.t) ? ' >' : ''),
      LW / 2,
      y,
      8,
      sel ? '#fff' : '#9d8fb3',
    );
  });
}
