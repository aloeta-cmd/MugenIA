/* Internacionalización mínima. Cada idioma es un JSON plano clave → texto con
   marcadores {nombre}. El español es el idioma base: si falta una clave en otro
   idioma se usa la española. Idioma: ?lang=xx, localStorage 'cdl_lang' o el del navegador. */
import es from './es.json';

const LOCALES = {
  es,
  ...Object.fromEntries(
    Object.entries(import.meta.glob('./*.json', { eager: true, import: 'default' })).map(([p, m]) => [
      p.slice(2, -5),
      m,
    ]),
  ),
};
export const LANGS = Object.keys(LOCALES);

function detect() {
  if (typeof window === 'undefined') return 'es';
  try {
    const q = new URLSearchParams(location.search).get('lang');
    const want = q || localStorage.getItem('cdl_lang') || (navigator.language || 'es').slice(0, 2);
    return LOCALES[want] ? want : 'es';
  } catch {
    return 'es';
  }
}

let lang = detect();
export const getLang = () => lang;
export function setLang(l) {
  if (!LOCALES[l]) return false;
  lang = l;
  try {
    localStorage.setItem('cdl_lang', l);
  } catch {
    /* sin almacenamiento */
  }
  if (typeof document !== 'undefined') document.documentElement.lang = l;
  return true;
}

export function t(key, params) {
  const s = LOCALES[lang][key] ?? es[key] ?? key;
  return params ? s.replace(/\{(\w+)\}/g, (_, k) => (k in params ? params[k] : '{' + k + '}')) : s;
}
