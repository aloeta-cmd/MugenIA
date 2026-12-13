/* Lienzo de baja resolución y contexto 2D activo. El dibujo de sprites cambia
   temporalmente el contexto a un lienzo auxiliar con swapCtx(). */
export let cv = null;
export let ctx = null;
export function initCanvas(el) {
  cv = el;
  ctx = el.getContext('2d');
  ctx.imageSmoothingEnabled = false;
}
export function swapCtx(next) {
  const prev = ctx;
  ctx = next;
  return prev;
}
