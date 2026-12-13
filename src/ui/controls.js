/* Choque de Leyendas · ui/controls (generado a partir del index.html monolítico v1.4.0) */
import { SND, au, setSnd, sfx } from '../audio/sfx.js';
import { CH } from '../content/roster.js';
import { LH, LW } from '../engine/constants.js';
import { togglePause } from '../engine/game.js';
import { APP_VERSION, SET, buzz, saveSet } from '../engine/moves.js';
import { G } from '../engine/state.js';
import { keys, touch } from '../input/input.js';
import { cv } from '../render/canvas.js';
import { announce } from './a11y.js';
import { pauseItems } from './pause.js';

export function toast(t) {
  const el = document.getElementById('toast');
  el.textContent = t;
  el.classList.add('on');
  clearTimeout(toast.h);
  toast.h = setTimeout(() => el.classList.remove('on'), 2600);
}

export function init() {
  const tc = document.getElementById('tc'),
    dp = document.getElementById('dp'),
    knob = document.getElementById('knob');
  const useTouch = () => document.body.classList.add('touch');
  if (window.matchMedia && matchMedia('(pointer:coarse)').matches) useTouch();
  addEventListener('touchstart', useTouch, { once: true, passive: true });
  function dpad(e) {
    const r = dp.getBoundingClientRect(),
      dx = e.clientX - (r.left + r.width / 2),
      dy = e.clientY - (r.top + r.height / 2),
      th = r.width * 0.17;
    touch.l = dx < -th;
    touch.r = dx > th;
    touch.u = dy < -th * 1.4;
    touch.d = dy > th;
    const m = Math.min(1, Math.hypot(dx, dy) / (r.width / 2));
    const a = Math.atan2(dy, dx);
    knob.style.transform = `translate(${Math.cos(a) * m * 40}px,${Math.sin(a) * m * 40}px)`;
  }
  function dpEnd() {
    touch.l = touch.r = touch.u = touch.d = false;
    knob.style.transform = '';
  }
  dp.addEventListener('pointerdown', (e) => {
    au();
    dp.setPointerCapture(e.pointerId);
    dpad(e);
  });
  dp.addEventListener('pointermove', (e) => {
    if (dp.hasPointerCapture(e.pointerId)) dpad(e);
  });
  dp.addEventListener('pointerup', dpEnd);
  dp.addEventListener('pointercancel', dpEnd);
  tc.querySelectorAll('b').forEach((el) => {
    const b = el.dataset.b,
      on = (e) => {
        au();
        e.preventDefault();
        if (b === 'g') {
          touch.p = touch.k = true;
        } else touch[b] = true;
        el.classList.add('on');
        buzz(8);
      },
      off = () => {
        if (b === 'g') {
          touch.p = touch.k = false;
        } else touch[b] = false;
        el.classList.remove('on');
      };
    el.addEventListener('pointerdown', on);
    el.addEventListener('pointerup', off);
    el.addEventListener('pointercancel', off);
    el.addEventListener('pointerleave', off);
  });
  const pulse = (k) => {
    keys[k] = true;
    setTimeout(() => {
      keys[k] = false;
    }, 90);
  };
  cv.addEventListener('pointerdown', (e) => {
    au();
    const r = cv.getBoundingClientRect(),
      lx = ((e.clientX - r.left) / r.width) * LW,
      ly = ((e.clientY - r.top) / r.height) * LH;
    if (G.scr === 'title') {
      const row = Math.floor((ly - 80) / 16);
      if (row >= 0 && row < 5 && Math.abs(lx - LW / 2) < 96) {
        if (row === G.menu) pulse('Enter');
        else {
          G.menu = row;
          sfx('move');
        }
      } else pulse('Enter');
      return;
    }
    if (G.scr === 'sel') {
      const NC = CH.length,
        cols = Math.min(5, Math.max(3, Math.ceil(Math.sqrt(NC)))),
        rows = Math.ceil(NC / cols),
        cs = Math.min(34, Math.floor((120 - (rows - 1) * 4) / rows)),
        gp = 4,
        gw = cols * cs + (cols - 1) * gp,
        gx = Math.round(LW / 2 - gw / 2),
        gy = 28;
      const cx = Math.floor((lx - gx) / (cs + gp)),
        cy = Math.floor((ly - gy) / (cs + gp)),
        i = cy * cols + cx;
      if (cx >= 0 && cx < cols && cy >= 0 && i < NC && !G.lock[0]) {
        if (G.sel[0] === i) pulse('KeyF');
        else {
          G.sel[0] = i;
          sfx('move');
        }
      } else if (lx < LW * 0.3 && ly > LH * 0.75) pulse('KeyG');
      return;
    }
    if (G.scr === 'fight' && G.pause) {
      if (G.pml) {
        pulse('KeyF');
        return;
      }
      const it = pauseItems(),
        y0 = G.sub === 'train' ? 48 : 96,
        row = Math.floor((ly - y0 + 3) / 16);
      if (row >= 0 && row < it.length) {
        if (row === G.pm) pulse('KeyF');
        else {
          G.pm = row;
          sfx('move');
        }
      }
      return;
    }
    if (G.scr === 'vs' || G.scr === 'story' || ((G.scr === 'end' || G.scr === 'champ') && G.endT > 40)) pulse('Enter');
  });
  document.getElementById('tPause').addEventListener('click', () => {
    au();
    togglePause();
  });
  document.getElementById('bPause').addEventListener('click', () => {
    au();
    togglePause();
  });
  document.getElementById('ver').textContent = 'Versión ' + APP_VERSION;
  for (const [id, k] of [
    ['bMus', 'mus'],
    ['bSfx', 'sfx'],
    ['bVoz', 'voz'],
  ]) {
    const b = document.getElementById(id);
    b.setAttribute('aria-pressed', SND[k] ? 'true' : 'false');
    b.addEventListener('click', () => {
      au();
      setSnd(k, !SND[k]);
      b.setAttribute('aria-pressed', SND[k] ? 'true' : 'false');
    });
  }
  addEventListener('keydown', (e) => {
    if (e.code === 'KeyM' && !e.repeat) {
      au();
      setSnd('mus', !SND.mus);
      document.getElementById('bMus').setAttribute('aria-pressed', SND.mus ? 'true' : 'false');
    }
  });
  const bScan = document.getElementById('bScan'),
    scan = document.getElementById('scan');
  bScan.addEventListener('click', () => {
    const on = bScan.getAttribute('aria-pressed') !== 'true';
    bScan.setAttribute('aria-pressed', on);
    scan.style.display = on ? '' : 'none';
  });
  document.getElementById('bFull').addEventListener('click', () => {
    const el = document.getElementById('scr');
    try {
      const r = (el.requestFullscreen || el.webkitRequestFullscreen).call(el);
      if (r && r.then)
        r.then(() => {
          try {
            screen.orientation.lock('landscape').catch(() => {});
          } catch (e) {}
        }).catch(() => {});
    } catch (e) {}
  });
  addEventListener('gamepadconnected', (e) => {
    toast('Mando conectado: jugador ' + (Math.min(1, e.gamepad.index) + 1));
    announce('Mando conectado');
  });
  addEventListener('gamepaddisconnected', () => toast('Mando desconectado'));
  {
    const b = document.getElementById('bCalm');
    b.setAttribute('aria-pressed', SET.calm ? 'true' : 'false');
    b.addEventListener('click', () => {
      SET.calm = !SET.calm;
      saveSet();
      b.setAttribute('aria-pressed', SET.calm ? 'true' : 'false');
    });
  }
  {
    let dp2 = null;
    const bi = document.getElementById('bInst');
    addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault();
      dp2 = e;
      bi.hidden = false;
    });
    bi.addEventListener('click', async () => {
      if (!dp2) return;
      dp2.prompt();
      try {
        await dp2.userChoice;
      } catch (e) {}
      dp2 = null;
      bi.hidden = true;
    });
    addEventListener('appinstalled', () => {
      bi.hidden = true;
      toast('Instalada. Ya puedes jugar sin conexión.');
    });
  }
  if (import.meta.env.PROD && 'serviceWorker' in navigator && /^https?:$/.test(location.protocol))
    addEventListener('load', () => {
      navigator.serviceWorker.register('sw.js').catch(() => {});
    });
}
