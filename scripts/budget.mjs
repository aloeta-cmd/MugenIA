/* Comprueba los presupuestos de tamaño del build (dist/) frente a budgets.json. */
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';

const B = JSON.parse(fs.readFileSync('budgets.json', 'utf8'));
const dir = 'dist/assets';
if (!fs.existsSync(dir)) {
  console.error('Falta dist/: ejecuta antes npm run build');
  process.exit(1);
}
const kb = (f) => zlib.gzipSync(fs.readFileSync(path.join(dir, f))).length / 1024;
const files = fs.readdirSync(dir).filter((f) => /\.(js|css)$/.test(f));
const html = fs.readFileSync('dist/index.html', 'utf8');
const entry = files.filter((f) => f.endsWith('.js') && html.includes(f));
const stages = files.filter((f) => /^(lab|dock|temple|castle|olympus|desert)-.*\.js$/.test(f));
const css = files.filter((f) => f.endsWith('.css'));
const rows = [];
const check = (name, value, max) => rows.push({ name, value: +value.toFixed(2), max, ok: value <= max });
check(
  'JS de entrada',
  entry.reduce((s, f) => s + kb(f), 0),
  B.entryJsGzipKB,
);
for (const f of stages) check('escenario ' + f.split('-')[0], kb(f), B.stageChunkGzipKB);
check(
  'CSS',
  css.reduce((s, f) => s + kb(f), 0),
  B.cssGzipKB,
);
check(
  'total JS+CSS',
  files.reduce((s, f) => s + kb(f), 0),
  B.totalGzipKB,
);
for (const r of rows)
  console.log(`${r.ok ? '✔' : '✖'} ${r.name.padEnd(22)} ${String(r.value).padStart(7)} kB / ${r.max} kB`);
if (!stages.length) {
  console.error('✖ no se encontraron trozos de escenario: ¿se rompió la carga diferida?');
  process.exit(1);
}
if (rows.some((r) => !r.ok)) process.exit(1);
