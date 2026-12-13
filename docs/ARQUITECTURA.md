# Arquitectura de Choque de Leyendas

Este juego de lucha 2D funciona en el navegador. Se compila con **Vite** a un sitio estático que se publica en GitHub Pages y funciona sin conexión como PWA.

La idea central es que **el motor y el contenido están separados**. Para añadir un personaje, un escenario o un tema musical se crean archivos de datos; el motor no se toca. La única excepción es el dibujo de un escenario nuevo, que es código: un módulo con `build` y `draw`.

## Estructura

```
index.html               Página: lienzo, controles táctiles, panel de ayuda
src/
  main.js                Punto de entrada: monta el lienzo e inicializa módulos en orden
  loop.js                Bucle fijo a 60 Hz (lógica) + render por requestAnimationFrame
  engine/                Motor de juego (sin DOM)
    constants.js         Mundo lógico (W, GY, SW), pantalla de baja resolución (LW×LH)
    state.js             Estado compartido G y contador de fotogramas FT
    moves.js             Tabla de golpes MV (desde content/moves.json) y ajustes
    fighter.js           Clase Fig: física, estados, entradas, inicio de golpes
    combat.js            Cajas de golpe (chk), daño y bloqueo (hit), agarres, proyectiles
    teams.js             Equipos 3 vs 3: relevo, asistencia, cambio de hiper
    ai.js                CPU
    pose-target.js       Pose objetivo por estado e interpolación
    game.js              Flujo de pantallas: título, selección, VS, pelea, KO
    poses.js             Poses base del esqueleto
  render/                Dibujo
    canvas.js            Lienzo y contexto activo (swapCtx para lienzos auxiliares)
    skeleton.js, cel.js, human.js   Figuras procedurales con sombreado cel
    sprites.js           Caché de sprites y conversión a pixel-art con paleta
    sheets.js            Paquetes de sprites externos (sprites/packs.js, JSON + PNG)
    scene.js             Composición de la pelea, texto en píxeles
  stages/                Escenarios: un módulo de dibujo por escenario
    index.js             Registro de escenarios desde datos + carga diferida
    roof.js              Azotea (va en el paquete principal: es el fondo del título)
    lab.js, dock.js, temple.js, castle.js, olympus.js, desert.js   (trozos diferidos)
    util.js              Utilidades compartidas (cielo, crestas, nubes, baldosas)
  audio/                 Efectos (WebAudio), voz del anunciador y secuenciador musical
  input/                 Teclado, mando y táctil → entradas por jugador
  modes/                 Historia y entrenamiento
  ui/                    HUD, selección, VS, victoria, pausa, retratos, accesibilidad, controles
  i18n/                  Textos de interfaz por idioma (es.json base, en.json)
  content/               CONTENIDO (datos)
    index.js             Carga y valida todo el contenido
    schema.js            Esquemas y validador sin dependencias
    characters/*.json    Un archivo por personaje (incluye su historia)
    stages/*.json        Un archivo por escenario
    music/*.json         Un archivo por tema musical
    moves.json           Golpes comunes y especiales
    scales.json          Escalas musicales
  styles/main.css
public/                  Se copia tal cual: iconos, manifiesto, paquetes de sprites
pwa/sw.template.js       Service worker; la compilación inserta la versión y la lista de archivos
tests/unit/              Vitest: combate (cajas, daño, bloqueo, combos) y contenido
tests/e2e/               Playwright: prueba de humo del título a la pelea + FPS y carga
scripts/budget.mjs       Presupuestos de tamaño del build (budgets.json)
```

## Flujo de un fotograma

1. `loop.js/frame` acumula tiempo y ejecuta pasos lógicos de 1/60 s (máximo 4 por fotograma).
2. En cada paso: `tick()` incrementa `FT`, `readPads()` lee teclado, mando y táctil, y luego `stepFight(P)` o `stepMenus(P)`.
3. `stepFight` hace lo siguiente:
   - actualiza cada `Fig` (entradas → estado → física);
   - `chk(a, d)` compara la caja activa del golpe con la caja del rival;
   - `hit()` aplica daño, bloqueo, escalado de combo, aturdimiento, medidor y efectos.
4. `render()` dibuja la pantalla actual sobre el lienzo de 384×216 y `a11yTick()` anuncia los cambios a los lectores de pantalla.

La lógica (`engine/`) no lee el DOM. Por eso Vitest la ejecuta en Node: `tests/unit/setup.js` prepara el estado y crea luchadores con `new Fig(...)`.

### Reglas de combate cubiertas por pruebas

- Un golpe solo es activo entre `s` y `s + a` fotogramas y conecta una vez.
- La caja es `[x0, x1] × [yB, yT]` relativa al atacante, reflejada según `face`.
- Altura de la caja del rival: 165 de pie, 95 agachado y 80 derribado.
- Bloquear (mantener la dirección contraria al atacante) deja pasar un 8 % del daño (25 % el hiper) y nunca deja KO.
  - Un golpe `low` solo se bloquea agachado.
  - Un golpe `high` o `air` no se bloquea agachado.
- Daño = `dmg × pow × max(0.3, 1 − 0.1 × golpes previos del combo)`.
- En el aire se pueden encadenar hasta 4 golpes, o 10 si el rival fue lanzado.
- El hiper (`X`) cuesta 100 de medidor.

## Cómo añadir contenido sin tocar el motor

### Un personaje

1. Copia `src/content/characters/wukong.json` a `src/content/characters/<id>.json`.
2. Cambia los campos:
   - `id`: minúsculas y guiones, único.
   - `order`: posición en la parrilla de selección.
   - `name`, `tag`: nombre y subtítulo.
   - `sp`: especial (`lash`, `dash`, `spit`, `grab` o `spike`). Con `spit`, define el proyectil en `pj`.
   - `spN`, `suN`: nombres del especial y del hiper.
   - `fx`: efecto del hiper. `intro`: animación de entrada.
   - `spd`, `pow`, `hp`, `bulk`, `sz`: velocidad, fuerza, vida, corpulencia y tamaño. Hay rangos limitados en `schema.js`.
   - `glow`, `vein`: colores de energía.
   - `look`: apariencia procedural (paleta `col` y piezas: torso, pelo, arma…).
   - `quotes`: frases de victoria.
   - `story`: rival (`rv`), intro (`in`), texto ante el rival (`rl`) y final (`end`).
3. Ejecuta `npm test`. La prueba de contenido valida el esquema, que el rival exista y que el especial esté en `moves.json`.
4. Si quieres que tenga escenario propio, añade su `name` a `home` en un escenario.

**Derechos:** solo figuras de dominio público en su versión de fuente original. No se admite ningún parecido con versiones con copyright (cine, cómic o videojuegos), ni sprites extraídos de otros juegos.

### Un escenario

1. Crea `src/content/stages/<id>.json` con `id`, `order`, `name`, `music` (un id de `content/music`), `module`, `home` (nombres de personajes) y `dust` (color del polvo). Opcionalmente añade `rain: true` o `mote` (partículas `{c, vx, vy}`).
2. Crea `src/stages/<module>.js`:
   ```js
   export function buildMiEscenario() { /* pinta capas en lienzos auxiliares una vez */ }
   export function drawMiEscenario(cam, t) { /* dibuja con paralaje según cam */ }
   export default { build: buildMiEscenario, draw: drawMiEscenario };
   ```
3. `stages/index.js` lo encuentra con `import.meta.glob` y Vite lo compila como un **trozo aparte**:
   - se descarga la primera vez que se necesita;
   - mientras tanto se pinta un degradado con su `dust`;
   - después se precargan todos en segundo plano.

### Un tema musical

Crea `src/content/music/<id>.json` con:
- `bpm`, `root` (nota MIDI) y `sc` (una escala de `scales.json`);
- `prog` (grados por compás);
- `bass` y `mel`: pasos de semicorchea (`null` = silencio); la melodía puede tener 32 o más pasos y se repite;
- `once: 1` si el tema debe sonar una sola vez (como la fanfarria de victoria);
- `dr` y `hat`: patrones con `k` = bombo, `s` = caja, `h` = charles y `.` = silencio.

### Un golpe

Añade una entrada a `src/content/moves.json`:
- `s`, `a`, `r`: fotogramas de arranque, activos y recuperación;
- `dmg`, `x0`, `x1`, `yB`, `yT`: daño y caja de golpe;
- `h`: `mid`, `low`, `high` o `air`;
- `hs`, `bs`: aturdimiento al golpear y al bloquear;
- `kb`: empuje;
- `pose`.

Para que un personaje lo use como especial, pon su id en `sp`.

### Un idioma

Copia `src/i18n/es.json` a `src/i18n/<código>.json` y traduce los valores. Se detecta automáticamente:
- con `?lang=xx` en la URL;
- con `localStorage.cdl_lang`;
- o por el idioma del navegador.

Las claves que falten se muestran en español. En el código, los textos se piden con `t('clave', { parámetros })`.

### Sprites propios

Los paquetes de sprites (JSON + PNG, con licencia CC0/CC-BY o propios) se registran en `public/sprites/packs.js` o se cargan desde el panel «Cargar personaje». Consulta el formato en el panel de ayuda de la página.

## Calidad

| Orden | Qué hace |
|---|---|
| `npm run dev` | Servidor de desarrollo (puerto 5391) |
| `npm test` | Pruebas unitarias (combate + contenido) |
| `npm run lint` | ESLint (incluye `no-undef` para detectar imports rotos) + Prettier |
| `npm run build` | Compila en `dist/` con `sw.js` y `version.json` |
| `npm run budget` | Presupuestos de tamaño en gzip (`budgets.json`) |
| `npm run e2e` | Playwright: compila, sirve y juega del título a una pelea; mide carga y FPS |

- La CI (`.github/workflows/ci.yml`) ejecuta todo lo anterior en cada PR.
- El despliegue (`deploy.yml`) repite lint y pruebas y compila con `APP_VERSION="<tag> · <commit> · <fecha>"`.
- El plugin de `vite.config.js` escribe:
  - `dist/sw.js`, con la precaché de todos los archivos compilados y una caché por versión;
  - `dist/version.json`.

## Decisiones

- **Sin framework.** Es un juego de lienzo: cada módulo exporta funciones. El estado global vive en `G` (`engine/state.js`) y en algunos `let` exportados. ES modules no permite reasignar un import, así que cada `let` solo lo modifica su propio módulo, mediante funciones como `tick()`, `swapCtx()` o `setDraw()`.
- **Inicialización explícita.** Los módulos no tienen efectos al importarse. Lo que toca el DOM, el almacenamiento o los temporizadores está en `init()`, y `main.js` lo llama en orden. Gracias a eso Vitest importa el motor sin navegador.
- **Validación propia.** Los esquemas (`content/schema.js`) usan un validador de ~60 líneas en lugar de una dependencia. En desarrollo avisa por consola y en CI falla la prueba.
