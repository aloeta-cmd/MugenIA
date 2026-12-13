/* Estado compartido del juego. G es el objeto de partida (pantalla, luchadores,
   equipos, efectos...). FT cuenta fotogramas lógicos (60 por segundo). */
export const G = {};
export let FT = 0;
export function tick() {
  FT++;
}
export function resetFrames(n = 0) {
  FT = n;
}
