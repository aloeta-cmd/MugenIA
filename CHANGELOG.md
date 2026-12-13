# Cambios

Formato basado en [Keep a Changelog](https://keepachangelog.com/es-ES/1.1.0/). Versionado semántico.

## [2.0.0] — 2026-12-13 · Escalable

El juego es el mismo para quien lo juega. Por dentro pasa de un único `index.html` de ~200 KB a un proyecto modular.

### Cambiado
- El código pasa a ser un proyecto **Vite** con módulos ES, separados en motor, render, escenarios, audio, entrada, modos y UI. La documentación está en `docs/ARQUITECTURA.md`.
- **Contenido como datos con esquema**:
  - 11 personajes (con su historia), 7 escenarios, 9 temas musicales, la tabla de golpes y las escalas viven en `src/content/**.json`;
  - el contenido se valida al cargar y en CI.
- **Carga diferida.** Los escenarios, salvo la azotea del título, son trozos separados de 1,5–2,2 kB comprimidos. Se descargan cuando hacen falta y luego se precargan en segundo plano.
- El service worker se genera al compilar y precachea todos los archivos con hash. `version.json` también se genera al compilar.
- `deploy.yml` instala dependencias, pasa lint y pruebas, compila con Vite (base `/MugenIA/`), comprueba los presupuestos de tamaño y publica `dist/`.
- Los recursos estáticos (iconos, manifiesto, paquetes de sprites) se mueven a `public/`.

### Añadido
- **Pruebas unitarias** con Vitest (54):
  - cajas de golpe y fotogramas activos;
  - daño, bloqueo alto/bajo, invulnerabilidad, KO y agarres;
  - escalado de combos, lanzadores, límite de combo aéreo y medidor del hiper;
  - validación de todo el contenido.
- **Prueba de humo e2e** con Playwright: del título a una pelea arcade, sin errores de consola, midiendo tiempo de carga y FPS.
- **Presupuestos de rendimiento** en `budgets.json`:
  - JS de entrada ≤ 75 kB gzip;
  - cada escenario ≤ 4 kB;
  - total ≤ 110 kB;
  - carga < 5 s;
  - ≥ 30 FPS.
- **CI en cada PR** (`.github/workflows/ci.yml`): lint, formato, pruebas, build, presupuestos y e2e.
- **ESLint** (con `no-undef` para detectar imports rotos) y **Prettier**.
- **i18n preparado**: `src/i18n` con `t()`, español como base e inglés para menú, pausa y accesibilidad. Se elige con `?lang=en`.
- `docs/ARQUITECTURA.md`: explica cómo añadir personajes, escenarios, música, golpes e idiomas sin tocar el motor.

## [1.4.0]
- App instalable sin conexión (PWA), controles táctiles completos, mando, accesibilidad (anuncios, modo sin destellos, vibración).

## [1.3.0]
- Física de telas y cabello, expresiones faciales, Juana de Arco y Gilgamesh.

## [1.2.0]
- Modo historia, entrenamiento con cajas de golpe y lista de movimientos en la pausa.

## [1.1.0]
- Cuatro escenarios temáticos (templo, castillo, Olimpo, Giza) con música propia.
