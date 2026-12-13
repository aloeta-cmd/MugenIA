import { defineConfig } from 'vite';
import fs from 'node:fs';
import path from 'node:path';

/* Versión visible y del service worker: la fija el despliegue con APP_VERSION. */
const VERSION = process.env.APP_VERSION || 'dev';

/* Genera sw.js (precaché de todos los archivos compilados) y version.json. */
function pwa() {
  let outDir = 'dist';
  return {
    name: 'cdl-pwa',
    apply: 'build',
    configResolved(c) {
      outDir = c.build.outDir;
    },
    writeBundle() {
      const files = [];
      const walk = (dir, rel = '') => {
        for (const f of fs.readdirSync(dir)) {
          const p = path.join(dir, f);
          const r = rel ? rel + '/' + f : f;
          if (fs.statSync(p).isDirectory()) walk(p, r);
          else if (!/\.map$/.test(f) && f !== 'sw.js' && f !== 'version.json') files.push('./' + r);
        }
      };
      walk(outDir);
      const shell = ['./', ...files.filter((f) => f !== './index.html'), './index.html'];
      const tpl = fs.readFileSync('pwa/sw.template.js', 'utf8');
      if (!tpl.includes('const SHELL=__SHELL__;') || !tpl.includes('__APP_VERSION__'))
        throw new Error('pwa/sw.template.js: faltan los marcadores de versión o de archivos');
      fs.writeFileSync(
        path.join(outDir, 'sw.js'),
        tpl.replaceAll('__APP_VERSION__', VERSION).replace('const SHELL=__SHELL__;', 'const SHELL=' + JSON.stringify(shell) + ';'),
      );
      const [version, commit, fecha] = VERSION.split(' · ');
      fs.writeFileSync(
        path.join(outDir, 'version.json'),
        JSON.stringify({ version, commit: commit || '', fecha: fecha || '' }, null, 2),
      );
    },
  };
}

export default defineConfig(({ command, isPreview }) => ({
  base: command === 'build' || isPreview ? process.env.BASE || '/MugenIA/' : '/',
  define: { __APP_VERSION__: JSON.stringify(VERSION) },
  build: { target: 'es2022', sourcemap: true, chunkSizeWarningLimit: 400 },
  plugins: [pwa()],
  server: { port: 5391, strictPort: true },
  preview: { port: 5391, strictPort: true },
  test: { environment: 'node', include: ['tests/unit/**/*.test.js'] },
}));
