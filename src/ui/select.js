/* Choque de Leyendas · ui/select (generado a partir del index.html monolítico v1.4.0) */
import { CH } from '../content/roster.js';
import { LH, LW } from '../engine/constants.js';
import { G } from '../engine/state.js';
import { ctx } from '../render/canvas.js';
import { grad, tx } from '../render/scene.js';
import { frameBox, icon, panel, portrait, short } from './portrait.js';

export function drawSelect() {
  const t = G.T;
  ctx.fillStyle = 'rgba(8,4,14,.78)';
  ctx.fillRect(0, 0, LW, LH);
  ctx.globalAlpha = 0.08;
  ctx.fillStyle = '#ffcf3a';
  for (let i = -2; i < 14; i++) {
    const x = ((i * 36 + t * 0.6) % (LW + 80)) - 40;
    ctx.beginPath();
    ctx.moveTo(x, LH);
    ctx.lineTo(x + 14, LH);
    ctx.lineTo(x + 70, 0);
    ctx.lineTo(x + 56, 0);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  tx(
    G.sub === 'story' ? 'ELIGE TU LEYENDA' : G.sub === 'train' ? 'ENTRENAMIENTO' : 'ELIGE TU EQUIPO',
    LW / 2,
    4,
    16,
    grad(4, 16, '#fff', '#ffcf3a'),
  );
  const NC = CH.length,
    cols = Math.min(5, Math.max(3, Math.ceil(Math.sqrt(NC)))),
    rows = Math.ceil(NC / cols),
    cs = Math.min(34, Math.floor((120 - (rows - 1) * 4) / rows)),
    gp = 4,
    gw = cols * cs + (cols - 1) * gp,
    gx = Math.round(LW / 2 - gw / 2),
    gy = 28;
  for (let i = 0; i < NC; i++) {
    const c = CH[i],
      x = gx + (i % cols) * (cs + gp),
      y = gy + Math.floor(i / cols) * (cs + gp);
    icon(c, x, y, cs, 1, false);
    const s0 = G.sel[0] === i,
      s1 = G.mode === 1 && G.sel[1] === i;
    if (s0 || s1) {
      const col = s0 && s1 ? '#ffcf4a' : s0 ? '#ff4d6d' : '#4dd2ff',
        bl = t % 20 < 10;
      ctx.strokeStyle = col;
      ctx.lineWidth = 2;
      ctx.strokeRect(x - 2, y - 2, cs + 4, cs + 4);
      if (bl) {
        ctx.fillStyle = col;
        ctx.fillRect(x - 3, y - 3, 5, 2);
        ctx.fillRect(x + cs - 2, y + cs + 1, 5, 2);
      }
      tx(s0 && s1 ? '12' : s0 ? '1P' : '2P', x + 1, y + 1, 8, col, 'left');
    }
    const o1 = G.pk[0].indexOf(i),
      o2 = G.pk[1].indexOf(i);
    if (o1 >= 0) tx(String(o1 + 1), x + cs - 2, y + cs - 10, 8, '#ff4d6d', 'right');
    if (o2 >= 0) tx(String(o2 + 1), x + cs - 2, y + cs - 20, 8, '#4dd2ff', 'right');
  }
  /* retratos */
  const side = (i, c, x, lock) => {
    const L = i === 0,
      w = 104,
      h = 128,
      y = 24;
    panel(x, y, w, h, c, t, L ? 1 : -1);
    ctx.save();
    ctx.beginPath();
    ctx.rect(x, y, w, h);
    ctx.clip();
    const pp = portrait(c, L ? 1 : -1, w, h, 2.3, 40, lock ? 'win' : '');
    ctx.drawImage(pp, x, y);
    ctx.restore();
    frameBox(x, y, w, h, c.glow);
    ctx.fillStyle = 'rgba(0,0,0,.7)';
    ctx.fillRect(x, y + h - 13, w, 13);
    tx(short(c), x + w / 2, y + h - 11, 8, c.glow);
    const pk = G.pk[i];
    for (let k = 0; k < (G.sub === 'story' && i === 0 ? 1 : 3); k++) {
      const ix = x + 4 + k * 34,
        iy = y + h + 6,
        sz = 28;
      if (pk[k] !== undefined) icon(CH[pk[k]], ix, iy, sz, L ? 1 : -1, false);
      else {
        ctx.fillStyle = '#1a1020';
        ctx.fillRect(ix, iy, sz, sz);
        frameBox(ix, iy, sz, sz, '#5a4a6a');
        tx('?', ix + sz / 2, iy + 10, 8, '#5a4a6a');
      }
    }
    if (lock) {
      tx('¡LISTO!', x + w / 2, y + 4, 8, '#ffcf4a');
    }
  };
  side(0, CH[G.sel[0]], 4, G.lock[0]);
  if (G.mode === 1) side(1, CH[G.sel[1]], LW - 108, G.lock[1]);
  else {
    const x = LW - 108,
      y = 24,
      w = 104,
      h = 128;
    ctx.fillStyle = '#120a18';
    ctx.fillRect(x, y, w, h);
    frameBox(x, y, w, h, '#5a4a6a');
    tx(G.sub === 'story' ? '5' : G.sub === 'train' ? '?' : 'CPU', x + w / 2, y + 50, 16, '#5a4a6a');
    tx(G.sub === 'story' ? 'RIVALES' : G.sub === 'train' ? 'MUÑECO' : '3 RIVALES', x + w / 2, y + 76, 8, '#5a4a6a');
    tx(
      G.sub === 'story' ? 'Y UN FINAL' : G.sub === 'train' ? 'EN LA PAUSA' : 'AL AZAR',
      x + w / 2,
      y + 88,
      8,
      '#5a4a6a',
    );
  }
  const c1 = CH[G.sel[0]],
    iy = gy + rows * (cs + gp) + 4;
  tx(c1.spN, LW / 2, iy, 8, '#fff');
  tx(c1.suN, LW / 2, iy + 11, 8, '#ffcf4a');
  const st = [
    ['VIDA', c1.hp / 1200],
    ['FUERZA', c1.pow / 1.3],
    ['VELOC', c1.spd / 1.2],
  ];
  st.forEach(([n, v], k) => {
    const yy = iy + 25 + k * 10,
      bx = LW / 2 - 18;
    tx(n, bx - 4, yy, 8, '#cdbfe0', 'right');
    ctx.fillStyle = '#000';
    ctx.fillRect(bx, yy + 1, 62, 6);
    ctx.fillStyle = '#2a1a30';
    ctx.fillRect(bx + 1, yy + 2, 60, 4);
    ctx.fillStyle = c1.glow;
    ctx.fillRect(bx + 1, yy + 2, Math.round(60 * Math.min(1, v)), 4);
  });
  if (t % 60 < 44)
    tx(
      G.mode === 0
        ? G.lock[0]
          ? '¡LISTO!'
          : 'WASD MUEVE  F AÑADE  G QUITA'
        : (G.lock[0] ? '1P LISTO' : '1P: WASD + F') + '   ' + (G.lock[1] ? '2P LISTO' : '2P: FLECHAS + I'),
      LW / 2,
      LH - 11,
      8,
      '#fff',
    );
}
