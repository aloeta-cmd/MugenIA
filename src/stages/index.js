/* Choque de Leyendas · stages/index
   Los datos de cada escenario están en src/content/stages/*.json y su dibujo en
   src/stages/<module>.js. La azotea va en el paquete principal (pantalla de título);
   el resto se carga bajo demanda en trozos separados y se construye al llegar. */
import { LH, LW } from '../engine/constants.js';
import { FT, G } from '../engine/state.js';
import { ctx } from '../render/canvas.js';
import { stageData } from '../content/index.js';
import roof, { drawRain, stepRain } from './roof.js';

const lazy = import.meta.glob(['./*.js', '!./index.js', '!./util.js', '!./roof.js']);
const loaders = { roof: () => Promise.resolve({ default: roof }) };
for (const p in lazy) loaders[p.slice(2, -3)] = lazy[p];
/* mientras llega el código del escenario se pinta un fondo neutro con su color de polvo */
function placeholder(S) {
  return () => {
    const g = ctx.createLinearGradient(0, 0, 0, LH);
    g.addColorStop(0, '#0b0710');
    g.addColorStop(1, S.dust);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, LW, LH);
  };
}
export const STAGES = stageData.map((d) => {
  const S = {
    name: d.name,
    mus: d.music,
    home: d.home,
    dust: d.dust,
    module: d.module,
    ready: false,
    build() {},
    draw: null,
  };
  if (d.rain) S.rain = 1;
  if (d.mote) S.mote = d.mote;
  S.draw = placeholder(S);
  return S;
});
const pending = new Map();
/* carga y construye un escenario; devuelve una promesa que se cumple cuando está listo */
export function loadStage(i) {
  const S = STAGES[i];
  if (!S || typeof document === 'undefined') return Promise.resolve(S || null);
  if (S.ready) return Promise.resolve(S);
  if (!pending.has(i)) {
    const load = loaders[S.module];
    if (!load) {
      console.warn('[escenario] falta el módulo', S.module);
      return Promise.resolve(S);
    }
    pending.set(
      i,
      load()
        .then((m) => {
          const mod = m.default;
          mod.build();
          S.build = mod.build;
          S.draw = mod.draw;
          S.ready = true;
          return S;
        })
        .catch((e) => {
          pending.delete(i);
          console.warn('[escenario] no se pudo cargar', S.module, e);
          return S;
        }),
    );
  }
  return pending.get(i);
}
/* precarga en segundo plano todos los escenarios cuando el navegador esté libre */
export function preloadStages() {
  const idle = typeof requestIdleCallback === 'function' ? requestIdleCallback : (f) => setTimeout(f, 200);
  let i = 0;
  const next = () => {
    if (i >= STAGES.length) return;
    loadStage(i++).then(() => idle(next));
  };
  idle(next);
}
/* escenario actual; si aún no está cargado se pide (y se pinta el fondo provisional) */
export const stg = () => {
  const i = STAGES[G.stage | 0] ? G.stage | 0 : 0,
    S = STAGES[i];
  if (!S.ready) loadStage(i);
  return S;
};
export function drawStage(cam, t) {
  stg().draw(cam, t);
}
export const MOTES = Array.from({ length: 40 }, () => ({
  x: Math.random() * LW,
  y: Math.random() * LH,
  p: Math.random() * 7,
  k: Math.random(),
}));
export function stepWeather() {
  const S = stg();
  if (S.rain) return stepRain();
  const m = S.mote;
  for (const q of MOTES) {
    q.y += m.vy * (0.5 + q.k);
    q.x += m.vx * (0.5 + q.k) + Math.sin(FT * 0.03 + q.p) * 0.15;
    if (q.y < -4) {
      q.y = LH + 2;
      q.x = Math.random() * LW;
    }
    if (q.y > LH + 4) {
      q.y = -2;
      q.x = Math.random() * LW;
    }
    if (q.x < -4) q.x = LW + 2;
    if (q.x > LW + 4) q.x = -2;
  }
}
export function drawWeather() {
  const S = stg();
  if (S.rain) return drawRain();
  const m = S.mote;
  for (const q of MOTES) {
    ctx.globalAlpha = 0.3 + 0.4 * Math.abs(Math.sin(FT * 0.05 + q.p));
    ctx.fillStyle = m.c[q.k < 0.5 ? 0 : 1];
    const z = q.k > 0.85 ? 2 : 1;
    ctx.fillRect(Math.round(q.x), Math.round(q.y), z, z);
  }
  ctx.globalAlpha = 1;
}
