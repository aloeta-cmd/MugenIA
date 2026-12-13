/* Choque de Leyendas · engine/fighter (generado a partir del index.html monolítico v1.4.0) */
import { sfx } from '../audio/sfx.js';
import { burst, dust, ring, spawn, throwHit, tryGrab } from './combat.js';
import { GY, SW } from './constants.js';
import { MV } from './moves.js';
import { BASE } from './poses.js';
import { G } from './state.js';
import { bench } from './teams.js';
import { EMPTY } from '../input/input.js';

export let UID = 0;
export class Fig {
  constructor(c, i, cpu, tm) {
    this.c = c;
    this.i = i;
    this.cpu = cpu;
    this.tm = tm;
    this.uid = UID++;
    this.hp = c.hp;
    this.red = 0;
    this.onField = false;
    this.ai = { t: 0, plan: 'appr', seq: [], f: 0, th: 0, ac: 0 };
    this.aiPrev = {};
    this.pose = { ...BASE };
    this.place(SW / 2, 1);
  }
  place(x, face) {
    this.x = x;
    this.y = 0;
    this.vx = 0;
    this.vy = 0;
    this.face = face;
    this.st = 'idle';
    this.t = 0;
    this.mv = null;
    this.stun = 0;
    this.flash = 0;
    this.cc = 0;
    this.inv = 0;
    this.proj = 0;
    this.inp = EMPTY;
    this.launched = 0;
    this.hist = [];
    this.hpS = this.hp;
    this.wd = 1;
    this.bLow = 0;
    this.sq = 0;
    this.tr = [];
    this.wb = 0;
    this.buf = {};
    this.dsh = 0;
    this.grab = null;
    this.grabber = null;
  }
  get meter() {
    return this.tm ? this.tm.meter : 0;
  }
  set meter(v) {
    if (this.tm) this.tm.meter = Math.max(0, Math.min(300, v));
  }
  get air() {
    return this.y > 0 || this.vy > 0;
  }
  neutral() {
    return (this.st === 'idle' || this.st === 'walk' || this.st === 'crouch') && !this.air;
  }
  set(s) {
    this.st = s;
    this.t = 0;
  }
  seq(q, w) {
    const h = this.hist,
      n = h.length;
    let st = 0;
    for (let i = Math.max(0, n - (w || 16)); i < n; i++) if (h[i] === q[st] && ++st === q.length) return true;
    return false;
  }
  qcf() {
    return this.seq([2, 3, 6]);
  }
  qcb() {
    return this.seq([2, 1, 4]);
  }
  dpm() {
    return this.seq([6, 2, 3], 18);
  }
  dtap(d) {
    return this.seq([d, 5, d], 14);
  }
  dash(d) {
    this.mv = null;
    this.set('dash');
    this.dsh = d;
    if (d < 0) {
      this.inv = Math.max(this.inv, 7);
      this.vy = 3.5;
      this.y = 0.1;
    }
    sfx('dash');
    dust(this.x, 6, 4);
  }
  start(id) {
    const m = id === 'S' ? MV[this.c.sp] : MV[id];
    if (!m) return;
    if (m.proj && this.proj) return;
    if (id === 'X') {
      if (this.meter < 100) return;
      this.meter -= 100;
      G.freeze = 56;
      G.fby = this;
      sfx('super');
    } else sfx('swish');
    this.buf = {};
    if (id === 'S' || id === 'X' || id === 'DP' || id === 'OH') this.hist = [];
    if (m.inv) this.inv = Math.max(this.inv, m.inv);
    this.mv = { ...m, id, hit: false };
    this.set('attack');
    if (!m.air) this.vx = 0;
  }
  update(I, o) {
    this.inp = I;
    this.t++;
    if (this.flash > 0) this.flash--;
    if (this.inv > 0) this.inv--;
    {
      const F = this.face,
        fw = F > 0 ? I.r : I.l,
        bk = F > 0 ? I.l : I.r;
      this.hist.push(I.d ? (fw ? 3 : bk ? 1 : 2) : I.u ? (fw ? 9 : bk ? 7 : 8) : fw ? 6 : bk ? 4 : 5);
      if (this.hist.length > 24) this.hist.shift();
    }
    /* búfer de entrada: cada pulsación sigue valiendo 7 fotogramas hasta que se usa */
    const B = this.buf;
    for (const b of 'pksx') {
      if (I.pr[b]) B[b] = 7;
      else if (B[b] > 0) B[b]--;
    }
    const pr = { p: B.p > 0, k: B.k > 0, s: B.s > 0, x: B.x > 0, t: I.pr.t, a: I.pr.a };
    let s = this.st;
    if (s === 'thrown') {
      const g = this.grabber;
      if (!g || g.st !== 'throw' || g.grab !== this || this.t > 45) {
        this.grabber = null;
        this.set('idle');
      }
      return;
    }
    if (s === 'throw') {
      const d = this.grab,
        t = this.t;
      if (!d || d.st !== 'thrown') {
        this.grab = null;
        this.set('idle');
        return;
      }
      if (this.cmd && t >= 8 && t < 22) {
        d.y = Math.min(70, (t - 8) * 7);
        d.vy = 0;
        d.x = this.x + this.face * 40;
        if (t % 3 === 0) {
          burst(d.x, GY - d.y - 80, this.c.glow, 4, 6);
        }
      }
      if (!this.cmd && t <= 9 && d.buf.p > 0 && d.buf.k > 0) {
        d.buf = {};
        this.grab = null;
        d.grabber = null;
        for (const [f, dir] of [
          [this, -this.face],
          [d, this.face],
        ]) {
          f.set('bstun');
          f.stun = 14;
          f.vx = dir * 7;
          f.bLow = 0;
        }
        const mx = (this.x + d.x) / 2;
        burst(mx, GY - 120, '#ffffff', 14, 9);
        ring(mx, GY - 120, '#9fe6ff', 24);
        sfx('block');
        G.hs = 6;
        G.note = { t: '¡ESCAPE!', side: d.i, l: 50, c: '#9fe6ff' };
        return;
      }
      if (t < 22 && !(this.cmd && t >= 8)) {
        d.x = this.x + this.face * 52;
        d.y = 0;
        d.vx = 0;
        d.vy = 0;
        this.vx = 0;
      }
      if (t === 22) {
        const back = this.face > 0 ? I.l : I.r;
        if (back) d.x = this.x - this.face * 52;
        throwHit(this, d, back ? -this.face : this.face);
      }
      if (t >= 34) {
        this.grab = null;
        this.set('idle');
      }
      return;
    }
    if (s === 'dash') {
      const F = this.face,
        t = this.t;
      if (this.dsh > 0) {
        this.vx = F * Math.max(3.5, 12.5 - t * 0.55) * this.c.spd;
        if (t % 4 === 0) dust(this.x - F * 20, 2, 2);
        if (t >= 4 && (pr.p || pr.k || pr.s || pr.x || I.u)) this.set('idle');
        else {
          if (t >= 17) this.set('idle');
          return;
        }
      } else {
        this.vx = -F * Math.max(0, 10 - t * 0.7);
        if (t >= 15 && !this.air) this.set('idle');
        return;
      }
    }
    s = this.st;
    if (this.neutral()) {
      this.cc = 0;
      this.face = o.x > this.x ? 1 : -1;
      const F = this.face,
        fw = F > 0 ? I.r : I.l,
        bk = F > 0 ? I.l : I.r,
        fwP = F > 0 ? I.pr.r : I.pr.l,
        bkP = F > 0 ? I.pr.l : I.pr.r;
      if (pr.t && !this.onField && bench(this.tm)) {
        G.tag(this.tm);
        return;
      }
      if (pr.a && !this.onField) G.assist(this.tm);
      if (pr.p && pr.k) return this.start('T');
      if (pr.x && this.meter >= 100) return this.start('X');
      if (pr.k && this.meter >= 100 && this.qcf()) return this.start('X');
      if (pr.s && I.d) return this.start('L');
      if (pr.p && this.dpm()) return this.start('DP');
      if (pr.k && this.qcb()) return this.start('OH');
      if (pr.s || (pr.p && this.qcf())) {
        this.start('S');
        if (this.st === 'attack') return;
      }
      if (pr.p) return this.start(I.d ? 'cP' : 'P');
      if (pr.k) return this.start(I.d ? 'cK' : 'K');
      if (fwP && !I.d && !I.u && this.dtap(6)) return this.dash(1);
      if (bkP && !I.d && !I.u && this.dtap(4)) return this.dash(-1);
      if (I.u) {
        const sj = this.hist.slice(-12, -1).some((d) => d <= 3);
        this.vy = sj ? 21 : 16;
        this.y = 0.1;
        this.vx = (fw ? 4.3 : bk ? -4.3 : 0) * F * this.c.spd;
        this.set('jump');
        this.sq = -0.16;
        if (sj) {
          burst(this.x, GY, '#b9a6ff', 10, 6);
          sfx('swish');
        }
        return;
      }
      if (I.d) {
        if (this.st !== 'crouch') this.set('crouch');
        this.vx = 0;
        return;
      }
      if (fw) {
        if (this.st !== 'walk') this.set('walk');
        this.vx = 3.4 * F * this.c.spd;
        this.wd = 1;
      } else if (bk) {
        if (this.st !== 'walk') this.set('walk');
        this.vx = -2.8 * F * this.c.spd;
        this.wd = -1;
      } else {
        if (this.st !== 'idle') this.set('idle');
        this.vx = 0;
      }
      return;
    }
    if (s === 'jump') {
      if (pr.p) this.start('jP');
      else if (pr.k) this.start('jK');
      return;
    }
    if (s === 'attack') {
      const m = this.mv,
        t = this.t;
      if (m.throw) {
        if (t > m.s && t <= m.s + m.a && tryGrab(this, o, m.cmd)) return;
      } else if (t <= 3 && ((m.id === 'P' && pr.k) || (m.id === 'K' && pr.p))) return this.start('T');
      if (m.rise && t === m.s) {
        this.vy = 13.5;
        this.y = 0.1;
        this.vx = this.face * 2;
        this.sq = -0.2;
        dust(this.x, 6, 4);
      }
      if (m.hop && t === 2) {
        this.vy = 8.5;
        this.y = 0.1;
        this.vx = this.face * 3;
        this.sq = -0.12;
      }
      if (m.id === 'L' && m.hit && I.u && t >= m.s + m.a) {
        this.mv = null;
        this.vy = 21;
        this.y = 0.1;
        this.vx = this.face * 2.6;
        this.set('jump');
        this.sq = -0.18;
        burst(this.x, GY, '#b9a6ff', 10, 6);
        return;
      }
      if (m.air && m.hit && t > m.s) {
        if (pr.p) return this.start('jP');
        if (pr.k) return this.start('jK');
      }
      /* cancelaciones: normal → normal/especial/hiper; especial → hiper */
      if (m.hit && t > m.s && !m.air) {
        const nm = m.id === 'P' || m.id === 'K' || m.id === 'cP' || m.id === 'cK';
        if (m.id !== 'X' && this.meter >= 100 && (pr.x || (pr.k && this.qcf()))) return this.start('X');
        if (nm) {
          if (pr.p && this.dpm()) return this.start('DP');
          if (pr.k && this.qcb()) return this.start('OH');
          if (pr.s && I.d) return this.start('L');
          if (pr.s || (pr.p && this.qcf())) {
            this.start('S');
            return;
          }
          if (pr.k && (m.id === 'P' || m.id === 'cP')) return this.start(I.d ? 'cK' : 'K');
          if (pr.p && (m.id === 'P' || m.id === 'cP') && t > m.s + m.a) return this.start(I.d ? 'cP' : 'P');
        }
      }
      if (m.id === 'X' && t > m.s + m.a && pr.x && !m.crossed && !this.onField) {
        m.crossed = 1;
        G.cross(this);
      }
      if (m.proj && t === m.s) spawn(this);
      if (m.vx) this.vx = t > m.s && t <= m.s + m.a ? m.vx * this.face : 0;
      if (m.id === 'X' && t === m.s + 1) {
        G.shake = 6;
        burst(this.x + this.face * 120, GY - 110, this.c.glow, 24, 14);
      }
      if (t >= m.s + m.a + m.r) {
        this.mv = null;
        this.set(this.air ? 'jump' : I.d ? 'crouch' : 'idle');
      }
      return;
    }
    if (s === 'hit' || s === 'bstun') {
      if (--this.stun <= 0) this.set(I.d ? 'crouch' : 'idle');
      return;
    }
    if (s === 'down') {
      if (this.t > 40) {
        this.set('getup');
        this.inv = 22;
      }
      return;
    }
    if (s === 'getup') {
      if (this.t > 16) this.set('idle');
      return;
    }
  }
  phys() {
    this.sq *= 0.72;
    if (Math.abs(this.sq) < 0.01) this.sq = 0;
    if (this.y > 0 || this.vy > 0) {
      this.vy -= this.st === 'knock' && this.launched ? 0.55 : 0.85;
      this.y += this.vy;
      if (this.y <= 0) {
        this.y = 0;
        this.vy = 0;
        this.launched = 0;
        if (this.st === 'knock') {
          this.set(this.hp <= 0 ? 'ko' : 'down');
          this.vx *= 0.3;
          this.sq = 0.3;
          this.wb = 0;
          sfx('thud');
          G.shake = Math.max(G.shake, 3);
          G.shakeV = Math.max(G.shakeV, 5);
          dust(this.x, 14, 7);
        } else if (this.st === 'intro') {
          this.sq = 0.28;
          dust(this.x, 14, 7);
          G.shake = Math.max(G.shake, 5);
          ring(this.x, GY - 8, this.c.glow, 34);
        } else if (this.st === 'jump' || (this.st === 'attack' && this.mv && this.mv.air)) {
          this.mv = null;
          this.set('idle');
          this.vx = 0;
          this.sq = 0.2;
          dust(this.x, 5, 3);
        }
      }
    } else if (!(this.st === 'walk' || (this.st === 'attack' && this.mv && this.mv.vx))) this.vx *= 0.8;
    this.x += this.vx;
  }
}
