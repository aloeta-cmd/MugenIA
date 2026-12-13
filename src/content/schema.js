/* Esquemas del contenido y un validador mínimo (sin dependencias).
   Cada regla: tipo ('string' | 'number' | 'boolean' | 'array' | 'object' | 'color'),
   required, enum, min/max, items (para arrays) y props (para objetos). */
const color = { type: 'color', required: true };
const text = { type: 'string', required: true };

export const PROJECTILE_KINDS = ['bats', 'arrow', 'bolt', 'pumpkin', 'spit', 'axe', 'rocks', 'sand', 'ice'];
export const SPECIAL_TYPES = ['lash', 'dash', 'spit', 'grab', 'spike'];
export const SUPER_FX = ['staff', 'slash', 'bats', 'volt', 'quake', 'arrows', 'sand', 'storm', 'fire', 'holy', 'flood'];
export const INTROS = ['drop', 'pose', 'fade', 'volt', 'bolt', 'fire'];

export const characterSchema = {
  id: { type: 'string', required: true, pattern: /^[a-z0-9-]+$/ },
  order: { type: 'number', required: true, min: 0 },
  name: text,
  short: { type: 'string' },
  tag: text,
  sp: { type: 'string', required: true, enum: SPECIAL_TYPES },
  pj: {
    type: 'object',
    props: {
      k: { type: 'string', enum: PROJECTILE_KINDS },
      vx: { type: 'number' },
      vy: { type: 'number' },
      g: { type: 'number' },
      dmg: { type: 'number' },
      y: { type: 'number' },
    },
  },
  spN: text,
  suN: text,
  fx: { type: 'string', required: true, enum: SUPER_FX },
  intro: { type: 'string', required: true, enum: INTROS },
  spd: { type: 'number', required: true, min: 0.5, max: 1.6 },
  pow: { type: 'number', required: true, min: 0.5, max: 1.6 },
  hp: { type: 'number', required: true, min: 600, max: 1600 },
  bulk: { type: 'number', required: true, min: 0.6, max: 1.5 },
  sz: { type: 'number', required: true, min: 0.8, max: 1.3 },
  glow: color,
  vein: color,
  idleMod: { type: 'object' },
  look: {
    type: 'object',
    required: true,
    props: {
      col: { type: 'object', required: true, values: color },
      torso: text,
      tstyle: text,
      thigh: text,
      shin: text,
      foot: text,
      upper: text,
      fore: text,
      hand: text,
      hair: text,
    },
  },
  quotes: { type: 'array', required: true, min: 1, items: text },
  story: {
    type: 'object',
    required: true,
    props: { rv: text, in: text, rl: text, end: text },
  },
};

export const stageSchema = {
  id: { type: 'string', required: true, pattern: /^[a-z0-9-]+$/ },
  order: { type: 'number', required: true, min: 0 },
  name: text,
  music: text,
  module: text,
  home: { type: 'array', required: true, items: { type: 'string' } },
  dust: color,
  rain: { type: 'boolean' },
  mote: {
    type: 'object',
    props: { c: { type: 'array', items: color }, vx: { type: 'number' }, vy: { type: 'number' } },
  },
};

export const trackSchema = {
  id: text,
  bpm: { type: 'number', required: true, min: 40, max: 220 },
  root: { type: 'number', required: true },
  sc: text,
  prog: { type: 'array', required: true, items: { type: 'number' } },
  bass: { type: 'array', required: true },
  mel: { type: 'array', required: true },
  dr: text,
  hat: text,
};

const isColor = (v) => typeof v === 'string' && /^#[0-9a-fA-F]{6}$/.test(v);

/* Devuelve una lista de errores legibles (vacía si todo es válido). */
export function validate(obj, schema, where = '') {
  const errs = [];
  const check = (v, rule, p) => {
    if (v === undefined || v === null) {
      if (rule.required) errs.push(`${p}: falta`);
      return;
    }
    const t = rule.type;
    if (t === 'color' && !isColor(v)) errs.push(`${p}: color no válido (${v})`);
    else if (t === 'array' && !Array.isArray(v)) errs.push(`${p}: debe ser lista`);
    else if (t === 'object' && (typeof v !== 'object' || Array.isArray(v))) errs.push(`${p}: debe ser objeto`);
    else if (['string', 'number', 'boolean'].includes(t) && typeof v !== t) errs.push(`${p}: debe ser ${t}`);
    if (rule.enum && !rule.enum.includes(v)) errs.push(`${p}: «${v}» no es uno de ${rule.enum.join(', ')}`);
    if (rule.pattern && typeof v === 'string' && !rule.pattern.test(v)) errs.push(`${p}: formato no válido`);
    if (typeof v === 'number') {
      if (rule.min !== undefined && v < rule.min) errs.push(`${p}: menor que ${rule.min}`);
      if (rule.max !== undefined && v > rule.max) errs.push(`${p}: mayor que ${rule.max}`);
    }
    if (Array.isArray(v)) {
      if (rule.min !== undefined && v.length < rule.min) errs.push(`${p}: necesita al menos ${rule.min}`);
      if (rule.items) v.forEach((x, i) => check(x, rule.items, `${p}[${i}]`));
    }
    if (t === 'object' && v && typeof v === 'object') {
      if (rule.props) for (const k in rule.props) check(v[k], rule.props[k], `${p}.${k}`);
      if (rule.values) for (const k in v) check(v[k], rule.values, `${p}.${k}`);
    }
  };
  for (const k in schema) check(obj[k], schema[k], where ? `${where}.${k}` : k);
  return errs;
}
