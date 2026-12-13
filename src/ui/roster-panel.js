/* Choque de Leyendas · ui/roster-panel (generado a partir del index.html monolítico v1.4.0) */
import { CH } from '../content/roster.js';
import { K } from '../engine/constants.js';
import { idlePose } from '../render/scene.js';
import { addPack } from '../render/sheets.js';
import { SL, sprite } from '../render/sprites.js';

export function init() {
  const ros = document.getElementById('ros');
  const esc = (v) =>
    String(v).replace(/[&<>"']/g, (m) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[m]);
  function roster() {
    ros.innerHTML = CH.map(
      (c, i) =>
        `<div class="ch" style="--c:${esc(c.glow)}"><canvas width="56" height="84" data-i="${i}"></canvas><div><h3>${esc(c.name)}</h3><p>${esc(c.tag)}</p><p>Especial: <strong>${esc(c.spN)}</strong><br>Súper: <strong>${esc(c.suN)}</strong>${c.sheet ? `<br><small>Hoja de sprites${c.license ? ' · ' + esc(c.license) : ''}${c.credit ? ' · ' + esc(c.credit) : ''}</small>` : ''}</p></div></div>`,
    ).join('');
    const paint = () =>
      ros.querySelectorAll('canvas').forEach((k) => {
        const i = +k.dataset.i,
          c = CH[i],
          g = k.getContext('2d');
        g.clearRect(0, 0, 56, 84);
        delete SL['ros' + i];
        const sp = sprite('ros' + i, c, idlePose(0, i, c), 0, K * (c.sheet ? 0.62 : 0.58), 1, false, 999, 'r');
        g.drawImage(sp[0], 26 - sp[1], 80 - sp[2]);
      });
    paint();
    setTimeout(paint, 600);
    setTimeout(paint, 2000);
  }
  roster();
  document.getElementById('bCopy').addEventListener('click', (e) => {
    const b = e.currentTarget;
    try {
      navigator.clipboard.writeText(document.getElementById('ex').textContent).then(
        () => {
          b.textContent = 'Copiado';
        },
        () => {
          b.textContent = 'No se pudo copiar';
        },
      );
    } catch (err) {
      b.textContent = 'No se pudo copiar';
    }
  });
  const fin = document.getElementById('fin'),
    fmsg = document.getElementById('fmsg');
  document.getElementById('bLoad').addEventListener('click', () => fin.click());
  fin.addEventListener('change', async () => {
    const files = [...fin.files],
      urls = {};
    for (const f of files) if (/\.(png|gif|webp|jpe?g)$/i.test(f.name)) urls[f.name] = URL.createObjectURL(f);
    const js = files.filter((f) => /\.json$/i.test(f.name));
    if (!js.length) {
      fmsg.textContent = 'Falta el archivo .json del personaje.';
      return;
    }
    const ok = [];
    for (const f of js) {
      try {
        const P = JSON.parse(await f.text());
        const miss = new Set();
        for (const k in P.anims || {}) {
          const im = P.anims[k].image || P.image;
          if (im && !urls[im]) miss.add(im);
        }
        if (miss.size) throw new Error('faltan imágenes: ' + [...miss].join(', '));
        ok.push(addPack(P, '', urls).name);
      } catch (e) {
        fmsg.textContent = 'No se pudo cargar ' + f.name + ': ' + e.message;
        return;
      }
    }
    fmsg.textContent = 'Añadido: ' + ok.join(', ') + '. Ya aparece en la selección de personajes.';
    roster();
    fin.value = '';
  });
}
