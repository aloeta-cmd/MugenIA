/* Choque de Leyendas · loop (generado a partir del index.html monolítico v1.4.0) */
import { MUS } from './audio/music.js';
import { stepFight, stepMenus } from './engine/game.js';
import { G, tick } from './engine/state.js';
import { readPads } from './input/input.js';
import { loadStage, preloadStages, stg } from './stages/index.js';
import { a11yTick } from './ui/a11y.js';
import { render } from './ui/end.js';

export let acc = 0,
  lt0 = performance.now();
export function frame(now) {
  acc += Math.min(100, now - lt0);
  lt0 = now;
  let n = 0;
  if (G.scr === 'fight') {
    G.intense = G.timer <= 20 || G.tm.some((tm) => tm.figs.filter((f) => f.hp > 0).length === 1);
    if (G.ph !== 'ko') MUS.want = stg().mus;
  } else if (G.scr === 'title' || G.scr === 'sel' || G.scr === 'vs') MUS.want = 'menu';
  while (acc >= 1000 / 60 && n < 4) {
    tick();
    const P = readPads();
    if (G.scr === 'fight') stepFight(P);
    else stepMenus(P);
    acc -= 1000 / 60;
    n++;
  }
  try {
    render();
    a11yTick();
  } catch (e) {
    console.error(e);
  }
  requestAnimationFrame(frame);
}

export function init() {
  loadStage(0).then(preloadStages);
  if (document.fonts && document.fonts.load) document.fonts.load('8px "Press Start 2P"').catch(() => {});
  requestAnimationFrame(frame);
}
