/* Carga del contenido del juego desde archivos de datos (src/content/**.json).
   Añadir un personaje, escenario o tema musical = añadir un JSON; el motor no cambia. */
import { validate, characterSchema, stageSchema, trackSchema } from './schema.js';
import movesData from './moves.json';
import scalesData from './scales.json';

const byOrder = (a, b) => a.order - b.order || a.id.localeCompare(b.id);
const values = (mods) => Object.values(mods).map((m) => m.default || m);

function checked(list, schema, kind) {
  for (const item of list) {
    const errs = validate(item, schema, `${kind} ${item.id || '?'}`);
    if (errs.length) console.warn(`[contenido] ${kind} ${item.id}:\n  ` + errs.join('\n  '));
  }
  return list;
}

export const characterData = checked(
  values(import.meta.glob('./characters/*.json', { eager: true })).sort(byOrder),
  characterSchema,
  'personaje',
);
export const stageData = checked(
  values(import.meta.glob('./stages/*.json', { eager: true })).sort(byOrder),
  stageSchema,
  'escenario',
);
export const trackData = Object.fromEntries(
  checked(values(import.meta.glob('./music/*.json', { eager: true })), trackSchema, 'música').map((t) => [t.id, t]),
);
export const moveData = movesData;
export const scaleData = scalesData;
