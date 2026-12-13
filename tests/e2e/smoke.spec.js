import { test, expect } from '@playwright/test';
import fs from 'node:fs';

const budgets = JSON.parse(fs.readFileSync(new URL('../../budgets.json', import.meta.url), 'utf8'));

/* Prueba de humo: el juego carga sin errores, se navega del título a una pelea
   y se miden presupuestos de rendimiento (FPS y tiempo de carga). */
test('del título a la pelea sin errores', async ({ page }, info) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => {
    if (m.type() === 'error' && !/fonts\.(googleapis|gstatic)/.test(m.text())) errors.push(m.text());
  });
  const t0 = Date.now();
  await page.goto('./?test');
  await page.waitForFunction(() => window.__cdl && window.__cdl.G.scr === 'title');
  const loadMs = Date.now() - t0;
  await expect(page.locator('#ver')).toContainText('Versión');

  const G = () => page.evaluate(() => window.__cdl.G.scr);
  const press = async (code) => {
    await page.keyboard.down(code);
    await page.waitForTimeout(70);
    await page.keyboard.up(code);
    await page.waitForTimeout(70);
  };
  // Arcade: bajar una fila y aceptar
  await press('KeyS');
  await press('KeyF');
  expect(await G()).toBe('sel');
  for (const k of ['KeyF', 'KeyD', 'KeyF', 'KeyD', 'KeyF']) await press(k);
  await page.waitForFunction(() => window.__cdl.G.scr === 'vs');
  await press('KeyF');
  await page.waitForFunction(() => window.__cdl.G.scr === 'fight', null, { timeout: 10_000 });
  await page.waitForFunction(() => window.__cdl.G.ph === 'fight', null, { timeout: 10_000 });

  // FPS durante la pelea
  const fps = await page.evaluate(
    () =>
      new Promise((res) => {
        let n = 0;
        const t = performance.now();
        const f = () => {
          n++;
          if (performance.now() - t < 2000) requestAnimationFrame(f);
          else res((n * 1000) / (performance.now() - t));
        };
        requestAnimationFrame(f);
      }),
  );
  await press('KeyF');
  await page.screenshot({ path: info.outputPath('pelea.png') });
  info.annotations.push({ type: 'rendimiento', description: `carga ${loadMs} ms · ${fps.toFixed(1)} FPS` });
  console.log(`rendimiento: carga ${loadMs} ms, ${fps.toFixed(1)} FPS`);
  expect(errors).toEqual([]);
  expect(loadMs).toBeLessThan(budgets.loadMs);
  expect(fps).toBeGreaterThan(budgets.minFps);
});
