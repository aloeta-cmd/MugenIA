# Choque de Leyendas

Juego de lucha 2D por equipos (3 vs 3) con leyendas de dominio público: Wukong, Drácula, Hércules, Juana de Arco, Gilgamesh y más. Funciona en el navegador, se instala como app y se juega sin conexión con teclado, mando o pantalla táctil.

**Jugar:** https://aloeta-cmd.github.io/MugenIA/

## Desarrollo

Requiere Node 20 o superior.

```sh
npm install
npm run dev        # http://localhost:5391
npm test           # pruebas unitarias
npm run lint       # ESLint + Prettier
npm run build      # compila en dist/
npm run budget     # presupuestos de tamaño
npm run e2e        # prueba de humo con Playwright (CHROME_CHANNEL=chrome para usar tu Chrome)
```

Para saber cómo está organizado el código y cómo añadir personajes, escenarios, música o idiomas sin tocar el motor, lee [docs/ARQUITECTURA.md](docs/ARQUITECTURA.md). Los cambios de cada versión están en [CHANGELOG.md](CHANGELOG.md).

## Derechos

- Los personajes se basan en sus fuentes originales de dominio público.
- Todo el arte es procedural y se genera en código.
- Los paquetes de sprites opcionales deben ser CC0, CC-BY o propios.
