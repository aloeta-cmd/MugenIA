/* Choque de Leyendas · ui/end (generado a partir del index.html monolítico v1.4.0) */
import { t } from '../i18n/index.js';
import { CH } from '../content/roster.js';
import { GYS, K, LH, LW } from '../engine/constants.js';
import { DIFF } from '../engine/game.js';
import { APP_VERSION, SET } from '../engine/moves.js';
import { BASE, PS } from '../engine/poses.js';
import { FT, G } from '../engine/state.js';
import { drawStory } from '../modes/story.js';
import { drawHitboxes, drawTrainHud } from '../modes/training.js';
import { ctx } from '../render/canvas.js';
import { drawFighters, drawFx, drawProj, drawSwipes, grad, idlePose, shadow, tx } from '../render/scene.js';
import { blit, sprite } from '../render/sprites.js';
import { drawStage, drawWeather } from '../stages/index.js';

import { hud } from './hud.js';
import { drawPause } from './pause.js';
import { frameBox, panel, portrait, short } from './portrait.js';
import { drawSelect } from './select.js';
import { drawVs } from './vs.js';

export function drawEnd() {
  const t = G.endT,
    w = G.win;
  ctx.fillStyle = `rgba(5,2,10,${Math.min(0.88, t / 30)})`;
  ctx.fillRect(0, 0, LW, LH);
  if (t < 10) return;
  if (w < 0) {
    tx('EMPATE', LW / 2, 80, 24, grad(80, 24, '#fff', '#cdbfe0'));
    if (t > 40 && G.T % 50 < 36) tx('F / ENTER', LW / 2, 130, 8, '#fff');
    return;
  }
  const f = G.f[w],
    c = f.c,
    L = w === 0,
    e = Math.min(1, (t - 10) / 14),
    off = (1 - e) * (L ? -200 : 200),
    px = L ? 0 : LW - 170;
  ctx.save();
  ctx.translate(off, 0);
  panel(px, 0, 170, LH, c, t, L ? 1 : -1);
  ctx.drawImage(portrait(c, L ? 1 : -1, 170, 216, 2.5, 48, 'win'), px, 0);
  ctx.restore();
  const p1won = w === 0,
    t1 = G.mode === 0 ? (p1won ? '¡VICTORIA!' : 'DERROTA') : (w === 0 ? '1P' : '2P') + ' GANA',
    tc = G.mode === 0 && !p1won ? '#ff3b4f' : c.glow;
  const bx = L ? 178 : 10,
    bw = LW - 188;
  tx(t1, bx + bw / 2, 26, 24, grad(26, 24, '#fff', tc));
  ctx.fillStyle = 'rgba(0,0,0,.75)';
  ctx.fillRect(bx, 82, bw, 68);
  frameBox(bx, 82, bw, 68, c.glow);
  tx(short(c), bx + 6, 88, 8, c.glow, 'left');
  const q = G.quote || '',
    n = Math.min(q.length, Math.max(0, Math.floor((t - 24) * 1.2))),
    words = q.slice(0, n).split(' ');
  let line = '',
    ly = 102;
  for (const wd of words) {
    if ((line + ' ' + wd).trim().length > Math.floor((bw - 12) / 8)) {
      tx(line.trim(), bx + 6, ly, 8, '#fff', 'left');
      ly += 11;
      line = '';
    }
    line += ' ' + wd;
  }
  tx(line.trim(), bx + 6, ly, 8, '#fff', 'left');
  if (t > 40 && G.T % 50 < 36)
    tx(
      G.mode === 0
        ? p1won
          ? G.sub === 'story'
            ? 'F/ENTER: CONTINUAR'
            : 'F/ENTER: SIGUIENTE EQUIPO'
          : 'F/ENTER: REINTENTAR'
        : 'F/ENTER: ELEGIR DE NUEVO',
      bx + bw / 2,
      LH - 20,
      8,
      '#ffcf4a',
    );
}
export function drawChamp() {
  const t = G.endT;
  ctx.fillStyle = 'rgba(5,2,10,.8)';
  ctx.fillRect(0, 0, LW, LH);
  G.pk[0].forEach((ci, i) => {
    const c = CH[ci],
      x = [LW / 2 - 64, -6, LW - 122][i],
      w = 128;
    ctx.save();
    ctx.beginPath();
    ctx.rect(x, 40, w, LH - 40);
    ctx.clip();
    panel(x, 40, w, LH - 40, c, t, 1);
    ctx.drawImage(portrait(c, i === 2 ? -1 : 1, w, LH - 40, 2.1, 40, 'win'), x, 40);
    ctx.restore();
  });
  tx('¡CAMPEONES!', LW / 2, 8, 24, grad(8, 24, '#fff2a8', '#ff9a1e'));
  tx('TU EQUIPO SE GANÓ SU LUGAR EN LA LEYENDA', LW / 2, 30, 8, '#e8dcc0');
  if (t > 40 && G.T % 50 < 36) tx('F / ENTER', LW / 2, LH - 12, 8, '#fff');
}
export function banner() {
  const B = G.ban;
  if (!B) return;
  const s = B.big ? 32 : B.t.length > 10 ? 16 : 24,
    y = Math.round(LH / 2 - s / 2 - 12);
  tx(B.t, LW / 2, y, s, grad(y, s, '#ffffff', B.c));
}
export function cutin() {
  const f = G.fby;
  if (!f) return;
  const t = 56 - G.freeze,
    sl = Math.min(1, t / 8);
  ctx.fillStyle = 'rgba(0,0,0,.6)';
  ctx.fillRect(0, -60, LW, LH + 120);
  const y0 = 58,
    h = 78;
  ctx.fillStyle = f.c.dk2;
  ctx.fillRect(0, y0, LW, h);
  ctx.fillStyle = f.c.glow;
  ctx.fillRect(0, y0, LW, 2);
  ctx.fillRect(0, y0 + h - 2, LW, 2);
  for (let i = 0; i < 22; i++) {
    const yy = y0 + 4 + ((i * 37) % (h - 8)),
      xx = ((i * 97 + t * 18 * (i % 2 ? 1 : 1.6)) % (LW + 80)) - 40;
    ctx.fillStyle = i % 3 ? f.c.body : f.c.vein;
    ctx.fillRect(f.face > 0 ? xx : LW - xx, yy, 30 + (i % 4) * 10, 1);
  }
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, y0 + 2, LW, h - 4);
  ctx.clip();
  const sp = sprite(
    'cut',
    f.c,
    { ...BASE, ...PS.super, ext: 0, mo: 1, tw: 2, an: 'super' },
    t,
    K * 2.4,
    1,
    false,
    2,
    'cut',
    420,
  );
  blit(sp, -150 + sl * 200, y0 + h + 250);
  ctx.restore();
  tx(
    f.c.suN.toUpperCase(),
    LW - 12 - (1 - sl) * 200,
    y0 + h / 2 - 8,
    16,
    grad(y0 + h / 2 - 8, 16, '#ffffff', f.c.glow),
    'right',
  );
  tx('HIPER COMBO', LW - 12 - (1 - sl) * 200, y0 + h / 2 + 12, 8, '#ffcf4a', 'right');
}
export function overlay(a) {
  ctx.fillStyle = `rgba(5,2,10,${a})`;
  ctx.fillRect(0, 0, LW, LH);
}
export function render() {
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.imageSmoothingEnabled = false;
  ctx.fillStyle = '#05020b';
  ctx.fillRect(0, 0, LW, LH);
  const sh = SET.calm ? G.shake * 0.25 : G.shake,
    sv = SET.calm ? 0 : G.shakeV || 0,
    alt = FT & 2 ? 1 : -1;
  const ox = sh ? Math.round(alt * sh * 0.6 + (Math.random() - 0.5) * sh * 0.3) : 0,
    oy = Math.round((sv ? -alt * sv * 0.6 : 0) + (sh ? (Math.random() - 0.5) * sh * 0.25 : 0));
  ctx.save();
  ctx.translate(ox, oy + Math.round(G.camY * K));
  drawStage(G.cam, G.scr === 'fight' ? G.pt : G.T);
  if (G.scr === 'fight' || G.scr === 'end' || G.scr === 'champ') {
    drawProj();
    drawFighters();
    drawHitboxes();
    drawSwipes();
    drawFx();
    drawWeather();
    if (G.freeze > 0) cutin();
    ctx.restore();
    if (G.flash > 0 && !SET.calm) {
      ctx.fillStyle = 'rgba(255,250,235,' + Math.min(0.45, G.flash * 0.11) + ')';
      ctx.fillRect(0, 0, LW, LH);
    }
    hud();
    drawTrainHud();
    banner();
    if (G.pause) drawPause();
    if (G.scr === 'end') drawEnd();
    if (G.scr === 'champ') drawChamp();
    return;
  }
  drawWeather();
  ctx.restore();
  if (G.scr === 'title') {
    overlay(0.25);
    ctx.save();
    ctx.globalAlpha = 0.5;
    ctx.font = '6px monospace';
    ctx.textAlign = 'right';
    ctx.textBaseline = 'top';
    ctx.fillStyle = '#cdbfe0';
    ctx.fillText(APP_VERSION, LW - 3, 2);
    ctx.restore();
    CH.slice(0, 5).forEach((c, i, A) => {
      const x = Math.round((LW * (i + 1)) / (A.length + 1)),
        f = i < A.length / 2 ? 1 : -1;
      shadow(x, 0);
      blit(sprite('t' + i, c, idlePose(G.T, i, c), G.T + i * 25, K * 0.92, f, false, 4, 'i'), x, GYS);
    });
    ctx.fillStyle = 'rgba(5,2,10,.6)';
    ctx.fillRect(0, 14, LW, 62);
    tx('CHOQUE DE', LW / 2, 18, 24, grad(18, 24, '#ffffff', '#ffcf3a'));
    tx('LEYENDAS', LW / 2, 46, 24, grad(46, 24, '#ffd27a', '#ff6a2a'));
    [
      t('menu.story'),
      t('menu.arcade'),
      t('menu.versus'),
      t('menu.training'),
      t('menu.cpu', { level: DIFF[G.diff].n }),
    ].forEach((s, i) => {
      const sel = G.menu === i,
        y = 80 + i * 16;
      ctx.fillStyle = sel ? '#6b2fc0' : 'rgba(10,5,16,.8)';
      ctx.fillRect(LW / 2 - 96, y, 192, 13);
      if (sel) {
        ctx.fillStyle = '#b67bff';
        ctx.fillRect(LW / 2 - 96, y, 192, 1);
      }
      tx(s, LW / 2, y + 3, 8, sel ? '#fff' : '#9d8fb3');
    });
    if (G.T % 60 < 40) tx('W/S ELIGE   F O ENTER EMPIEZA', LW / 2, LH - 12, 8, '#ffcf4a');
  } else if (G.scr === 'sel') drawSelect();
  else if (G.scr === 'story') drawStory();
  else if (G.scr === 'vs') drawVs();
}
