/* Choque de Leyendas · render/skeleton (generado a partir del index.html monolítico v1.4.0) */
import { D } from '../engine/constants.js';

export function skel(p) {
  const v = (a) => [Math.sin(a * D), Math.cos(a * D)],
    at = (o, d, l) => [o[0] + d[0] * l, o[1] + d[1] * l];
  const L = p.lean * D,
    up = [Math.sin(L), -Math.cos(L)];
  const sh = at([0, 0], up, 62),
    nk = at([0, 0], up, 72),
    ha = (p.lean + p.hd) * D,
    head = at(nk, [Math.sin(ha), -Math.cos(ha)], 20);
  const lim = (o, a1, a2, l1, l2) => {
    const j = at(o, v(a1), l1);
    return [j, at(j, v(a1 + a2), l2)];
  };
  const fs = [sh[0] + 3, sh[1]],
    bs = [sh[0] - 5, sh[1] + 2];
  const [fe, fh] = lim(fs, p.fa1, p.fa2, 40, 38),
    [be, bh] = lim(bs, p.ba1, p.ba2, 40, 38);
  const fhp = [5, 0],
    bhp = [-5, 0];
  const [fk, ff] = lim(fhp, p.fl1, p.fl2, 50, 48),
    [bk, bf] = lim(bhp, p.bl1, p.bl2, 50, 48);
  const S = { hip: [0, 0], sh, nk, head, fs, fe, fh, bs, be, bh, fhp, fk, ff, bhp, bk, bf };
  const r = p.rot * D,
    cs = Math.cos(r),
    sn = Math.sin(r);
  let my = -1e9;
  for (const k in S) {
    const [x, y] = S[k];
    S[k] = [x * cs - y * sn, x * sn + y * cs];
    my = Math.max(my, S[k][1] + (k === 'head' ? 20 : k === 'ff' || k === 'bf' ? 5 : 0));
  }
  for (const k in S) S[k][1] -= my;
  return S;
}
