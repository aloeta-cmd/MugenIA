/* Choque de Leyendas · ui/a11y (generado a partir del index.html monolítico v1.4.0) */
import { t } from '../i18n/index.js';
import { CH } from '../content/roster.js';
import { DIFF, rivals } from '../engine/game.js';
import { G } from '../engine/state.js';
import { storyText } from '../modes/story.js';
import { stg } from '../stages/index.js';
import { pauseItems } from './pause.js';

export const A11 = { scr: '', menu: -1, sel: -1, ban: null, pause: 0, pm: -1, txt: '' };
export function announce(t) {
  if (!t || t === A11.txt) return;
  A11.txt = t;
  const el = document.getElementById('live');
  if (!el) return;
  el.textContent = '';
  setTimeout(() => {
    el.textContent = t;
  }, 40);
}
const MENU_KEYS = ['story', 'arcade', 'versus', 'training', 'cpu'];
export const menuText = (i) => t('a11y.menu.' + MENU_KEYS[i]);
export function a11yTick() {
  if (G.scr !== A11.scr) {
    A11.scr = G.scr;
    A11.menu = A11.sel = -1;
    document.body.classList.toggle('menu', G.scr !== 'fight');
    if (G.scr === 'title') announce('Menú principal. Arriba y abajo para elegir, F o Enter para aceptar.');
    else if (G.scr === 'sel')
      announce(
        G.sub === 'story'
          ? 'Elige tu leyenda.'
          : G.sub === 'train'
            ? 'Entrenamiento: elige tu equipo.'
            : 'Elige tu equipo de tres.',
      );
    else if (G.scr === 'story') announce(storyText());
    else if (G.scr === 'vs') {
      const r = rivals();
      announce('Contra ' + (r || []).map((i) => CH[i].name).join(', ') + '. Escenario: ' + stg().name);
    } else if (G.scr === 'end')
      announce(
        (G.win < 0
          ? 'Empate. '
          : G.mode === 0
            ? G.win === 0
              ? 'Victoria. '
              : 'Derrota. '
            : 'Gana el jugador ' + (G.win + 1) + '. ') + (G.quote || ''),
      );
    else if (G.scr === 'champ') announce('¡Campeones! Tu equipo se ganó su lugar en la leyenda.');
    return;
  }
  if (G.scr === 'title' && G.menu !== A11.menu) {
    A11.menu = G.menu;
    announce(menuText(G.menu) + (G.menu === 4 ? ': ' + DIFF[G.diff].n : ''));
  }
  if (G.scr === 'sel' && G.sel[0] !== A11.sel) {
    A11.sel = G.sel[0];
    const c = CH[G.sel[0]];
    announce(c.name + ', ' + c.tag + '. Especial: ' + c.spN + '. Hiper: ' + c.suN);
  }
  if (G.scr === 'fight') {
    if (G.ban && G.ban !== A11.ban) {
      A11.ban = G.ban;
      announce(G.ban.t);
    }
    if (G.pause && !A11.pause) {
      A11.pm = -1;
    }
    A11.pause = G.pause;
    if (G.pause && G.pm !== A11.pm) {
      A11.pm = G.pm;
      const it = pauseItems()[G.pm];
      if (it) announce('Pausa: ' + it.t);
    }
  }
}
