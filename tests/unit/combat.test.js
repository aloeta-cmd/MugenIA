import { describe, it, expect, beforeEach } from 'vitest';
import { duel, activeFrame, MV, G } from './setup.js';
import { chk, hit, throwHit } from '../../src/engine/combat.js';

describe('cajas de golpe (chk)', () => {
  it('conecta cuando el rival está dentro del alcance en un fotograma activo', () => {
    const { a, d } = duel(80);
    activeFrame(a, 'P');
    const hp = d.hp;
    chk(a, d);
    expect(a.mv.hit).toBe(true);
    expect(d.hp).toBeLessThan(hp);
  });

  it('falla fuera de alcance', () => {
    const { a, d } = duel(MV.P.x1 + 31 + 5);
    activeFrame(a, 'P');
    const hp = d.hp;
    chk(a, d);
    expect(a.mv.hit).toBe(false);
    expect(d.hp).toBe(hp);
  });

  it('no golpea durante el arranque ni después de los fotogramas activos', () => {
    const { a, d } = duel(80);
    a.start('K');
    a.t = MV.K.s;
    chk(a, d);
    expect(a.mv.hit).toBe(false);
    a.t = MV.K.s + MV.K.a + 1;
    chk(a, d);
    expect(a.mv.hit).toBe(false);
  });

  it('un golpe solo conecta una vez', () => {
    const { a, d } = duel(80);
    activeFrame(a, 'P');
    chk(a, d);
    const hp = d.hp;
    a.t++;
    chk(a, d);
    expect(d.hp).toBe(hp);
  });

  it('agacharse esquiva el puñetazo alto de pie', () => {
    const { a, d } = duel(80);
    d.set('crouch');
    activeFrame(a, 'P');
    chk(a, d);
    expect(a.mv.hit).toBe(false);
  });

  it('el barrido bajo alcanza a un rival agachado', () => {
    const { a, d } = duel(80);
    d.set('crouch');
    activeFrame(a, 'cK');
    chk(a, d);
    expect(a.mv.hit).toBe(true);
  });

  it('la caja depende de hacia dónde mira el atacante', () => {
    const { a, d } = duel(80);
    a.face = -1;
    activeFrame(a, 'P');
    chk(a, d);
    expect(a.mv.hit).toBe(false);
  });
});

describe('daño', () => {
  let a, d;
  beforeEach(() => ({ a, d } = duel(80)));

  it('aplica daño base × poder del atacante', () => {
    const hp = d.hp;
    hit(a, d, { ...MV.K, id: 'K' }, a.x, 120);
    expect(hp - d.hp).toBeCloseTo(MV.K.dmg * a.c.pow, 5);
  });

  it('bloquear (alejarse) reduce el daño al 8 % y nunca mata', () => {
    d.inp = { r: true };
    const hp = d.hp;
    hit(a, d, { ...MV.K, id: 'K' }, a.x, 120);
    expect(d.st).toBe('bstun');
    expect(hp - d.hp).toBeCloseTo(MV.K.dmg * a.c.pow * 0.08, 5);
    d.hp = 2;
    d.set('idle');
    hit(a, d, { ...MV.X, id: 'X' }, a.x, 120);
    expect(d.hp).toBeGreaterThanOrEqual(1);
  });

  it('un golpe bajo no se bloquea de pie', () => {
    d.inp = { r: true };
    hit(a, d, { ...MV.cK, id: 'cK' }, a.x, 30);
    expect(d.st).not.toBe('bstun');
  });

  it('un golpe alto no se bloquea agachado', () => {
    d.inp = { r: true, d: true };
    d.set('crouch');
    hit(a, d, { ...MV.OH, id: 'OH' }, a.x, 150);
    expect(d.st).not.toBe('bstun');
  });

  it('la invulnerabilidad evita el golpe', () => {
    d.inv = 5;
    expect(hit(a, d, { ...MV.P, id: 'P' }, a.x, 120)).toBe(false);
  });

  it('el daño nunca supera la vida restante y deja KO', () => {
    d.hp = 10;
    hit(a, d, { ...MV.K, id: 'K' }, a.x, 120);
    expect(d.hp).toBe(0);
    expect(d.st).toBe('knock');
  });

  it('en entrenamiento la vida no baja de 1 y se registran estadísticas', () => {
    G.sub = 'train';
    G.tr = { dmg: 0, last: 0, hits: 0, max: 0 };
    d.hp = 10;
    hit(a, d, { ...MV.K, id: 'K' }, a.x, 120);
    expect(d.hp).toBe(1);
    expect(G.tr.hits).toBe(1);
  });

  it('el agarre resta 110 × poder y el de comando 160 × poder', () => {
    const hp = d.hp;
    throwHit(a, d, 1);
    expect(hp - d.hp).toBeCloseTo(110 * a.c.pow, 5);
    const r = duel(80);
    r.a.cmd = 1;
    const hp2 = r.d.hp;
    throwHit(r.a, r.d, 1);
    expect(hp2 - r.d.hp).toBeCloseTo(160 * r.a.c.pow, 5);
  });

  it('golpear llena el medidor de ambos equipos', () => {
    hit(a, d, { ...MV.P, id: 'P' }, a.x, 120);
    expect(a.meter).toBe(9);
    expect(d.meter).toBe(6);
  });
});

describe('combos', () => {
  it('cada golpe del combo escala el daño un 10 % (mínimo 30 %)', () => {
    const { a, d } = duel(80);
    const base = MV.P.dmg * a.c.pow;
    const taken = [];
    for (let i = 0; i < 9; i++) {
      d.set('hit');
      const hp = d.hp;
      hit(a, d, { ...MV.P, id: 'P' }, a.x, 120);
      taken.push(hp - d.hp);
    }
    expect(taken[0]).toBeCloseTo(base, 5);
    expect(taken[1]).toBeCloseTo(base * 0.9, 5);
    expect(taken[4]).toBeCloseTo(base * 0.6, 5);
    expect(taken[8]).toBeCloseTo(base * 0.3, 5);
    expect(d.cc).toBe(9);
  });

  it('el contador de combo aparece a partir del segundo golpe', () => {
    const { a, d } = duel(80);
    hit(a, d, { ...MV.P, id: 'P' }, a.x, 120);
    expect(G.cmb).toBeNull();
    d.set('hit');
    hit(a, d, { ...MV.P, id: 'P' }, a.x, 120);
    expect(G.cmb).toMatchObject({ n: 2, side: 0 });
  });

  it('el lanzador eleva al rival y permite seguir en el aire', () => {
    const { a, d } = duel(80);
    hit(a, d, { ...MV.L, id: 'L' }, a.x, 120);
    expect(d.st).toBe('knock');
    expect(d.launched).toBe(1);
    expect(d.vy).toBeGreaterThan(0);
  });

  it('un rival derribado no puede recibir más golpes', () => {
    const { a, d } = duel(80);
    d.set('down');
    expect(hit(a, d, { ...MV.P, id: 'P' }, a.x, 120)).toBe(false);
  });

  it('el límite de combo en el aire corta la secuencia', () => {
    const { a, d } = duel(80);
    d.set('knock');
    d.cc = 4;
    expect(hit(a, d, { ...MV.P, id: 'P' }, a.x, 120)).toBe(false);
    d.launched = 1;
    expect(hit(a, d, { ...MV.P, id: 'P' }, a.x, 120)).toBe(true);
  });

  it('el hiper exige 100 de medidor y lo consume', () => {
    const { a } = duel(80);
    a.start('X');
    expect(a.mv).toBeNull();
    a.meter = 150;
    a.start('X');
    expect(a.mv.id).toBe('X');
    expect(a.meter).toBe(50);
  });
});
