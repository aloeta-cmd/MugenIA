import { describe, it, expect } from 'vitest';
import { characterData, stageData, trackData, moveData } from '../../src/content/index.js';
import { validate, characterSchema, stageSchema, trackSchema } from '../../src/content/schema.js';
import fs from 'node:fs';

describe('contenido', () => {
  it.each(characterData.map((c) => [c.id, c]))('personaje %s cumple el esquema', (_, c) => {
    expect(validate(c, characterSchema)).toEqual([]);
  });

  it.each(stageData.map((s) => [s.id, s]))('escenario %s cumple el esquema y tiene módulo', (_, s) => {
    expect(validate(s, stageSchema)).toEqual([]);
    expect(fs.existsSync(new URL(`../../src/stages/${s.module}.js`, import.meta.url))).toBe(true);
    expect(trackData[s.music], `música ${s.music}`).toBeTruthy();
  });

  it.each(Object.values(trackData).map((t) => [t.id, t]))('tema %s cumple el esquema', (_, t) => {
    expect(validate(t, trackSchema)).toEqual([]);
  });

  it('ids y orden únicos', () => {
    for (const list of [characterData, stageData]) {
      expect(new Set(list.map((x) => x.id)).size).toBe(list.length);
      expect(new Set(list.map((x) => x.order)).size).toBe(list.length);
    }
  });

  it('cada rival de historia y cada «home» de escenario es un personaje existente', () => {
    const names = new Set(characterData.map((c) => c.name));
    for (const c of characterData) expect(names.has(c.story.rv), `${c.id} → ${c.story.rv}`).toBe(true);
    for (const s of stageData) for (const h of s.home) expect(names.has(h), `${s.id} → ${h}`).toBe(true);
  });

  it('cada personaje usa un especial que existe en la tabla de golpes', () => {
    for (const c of characterData) expect(moveData[c.sp], c.id).toBeTruthy();
  });

  it('los golpes con daño tienen caja coherente', () => {
    for (const [id, m] of Object.entries(moveData)) {
      if (!m.dmg) continue;
      expect(m.x1, id).toBeGreaterThan(m.x0);
      expect(m.yT, id).toBeGreaterThan(m.yB);
      expect(['mid', 'low', 'high', 'air']).toContain(m.h);
    }
  });

  it('el validador detecta errores', () => {
    const bad = { ...characterData[0], glow: 'rojo', hp: 5, sp: 'nada' };
    delete bad.tag;
    const errs = validate(bad, characterSchema);
    expect(errs.join('\n')).toMatch(/glow/);
    expect(errs.join('\n')).toMatch(/hp/);
    expect(errs.join('\n')).toMatch(/sp/);
    expect(errs.join('\n')).toMatch(/tag: falta/);
  });
});
