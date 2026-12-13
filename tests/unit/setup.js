/* Prepara el motor sin navegador: estado inicial, plantilla de personajes y equipos. */
import { G } from '../../src/engine/state.js';
import { init as initGame } from '../../src/engine/game.js';
import { init as initTeams } from '../../src/engine/teams.js';
import { init as initRoster, CH } from '../../src/content/roster.js';
import { Fig } from '../../src/engine/fighter.js';
import { MV } from '../../src/engine/moves.js';

let ready = false;
export function boot() {
  if (!ready) {
    initRoster();
    initGame();
    initTeams();
    ready = true;
  }
  G.fx = [];
  G.proj = [];
  G.sub = 'arcade';
  G.tr = null;
  G.cmb = null;
  G.hs = 0;
  G.shake = 0;
  G.flash = 0;
  return G;
}

export const byName = (n) => CH.find((c) => c.name === n);

/* Dos luchadores frente a frente: a en x mirando a la derecha, d a `gap` unidades. */
export function duel(gap = 80, aName = 'WUKONG', dName = 'MUSASHI') {
  boot();
  const tA = { side: 0, meter: 0 };
  const tD = { side: 1, meter: 0 };
  const a = new Fig(byName(aName), 0, true, tA);
  const d = new Fig(byName(dName), 1, true, tD);
  a.place(500, 1);
  d.place(500 + gap, -1);
  G.f = [a, d];
  return { a, d, G };
}

/* Coloca al atacante en el primer fotograma activo de un golpe. */
export function activeFrame(a, id) {
  a.start(id);
  a.t = a.mv.s + 1;
  return a.mv;
}

export { G, CH, MV, Fig };
