/* Choque de Leyendas · audio/sfx (generado a partir del index.html monolítico v1.4.0) */

export let AC = null,
  NB = null,
  BUS = null;
export const SND = { mus: true, sfx: true, voz: true };
export function saveSnd() {
  try {
    localStorage.setItem('cdl_snd', JSON.stringify(SND));
  } catch (e) {}
}
export function au() {
  try {
    if (!AC) {
      AC = new (window.AudioContext || window.webkitAudioContext)();
      NB = AC.createBuffer(1, AC.sampleRate * 0.6, AC.sampleRate);
      const d = NB.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      const comp = AC.createDynamicsCompressor();
      comp.threshold.value = -14;
      comp.ratio.value = 4;
      comp.attack.value = 0.003;
      comp.release.value = 0.18;
      comp.connect(AC.destination);
      const master = AC.createGain();
      master.gain.value = 0.9;
      master.connect(comp);
      const sfxG = AC.createGain();
      sfxG.gain.value = SND.sfx ? 1 : 0;
      sfxG.connect(master);
      const musG = AC.createGain();
      musG.gain.value = SND.mus ? 0.55 : 0;
      musG.connect(master);
      /* reverberación generada: cola de ruido que decae */
      const rv = AC.createConvolver(),
        L = AC.sampleRate * 1.6,
        ir = AC.createBuffer(2, L, AC.sampleRate);
      for (let ch = 0; ch < 2; ch++) {
        const x = ir.getChannelData(ch);
        for (let i = 0; i < L; i++) x[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / L, 2.6);
      }
      rv.buffer = ir;
      const rvG = AC.createGain();
      rvG.gain.value = 0.35;
      rv.connect(rvG);
      rvG.connect(master);
      /* eco para la melodía */
      const dl = AC.createDelay(1),
        fb = AC.createGain(),
        dlG = AC.createGain();
      dl.delayTime.value = 0.27;
      fb.gain.value = 0.28;
      dlG.gain.value = 0.3;
      dl.connect(fb);
      fb.connect(dl);
      dl.connect(dlG);
      dlG.connect(musG);
      BUS = { master, sfx: sfxG, mus: musG, rv, dl };
    }
    if (AC.state === 'suspended') AC.resume().catch(() => {});
  } catch (e) {
    AC = null;
  }
}
export function setSnd(k, v) {
  SND[k] = v;
  saveSnd();
  if (BUS) {
    if (k === 'mus') BUS.mus.gain.setTargetAtTime(v ? 0.55 : 0, AC.currentTime, 0.05);
    if (k === 'sfx') BUS.sfx.gain.setTargetAtTime(v ? 1 : 0, AC.currentTime, 0.05);
  }
}
export function env(g, t, a, v, d) {
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(v, t + a);
  g.gain.exponentialRampToValueAtTime(0.0008, t + a + d);
}
export function osc(type, f0, f1, t, dur, vol, out, a) {
  const o = AC.createOscillator(),
    g = AC.createGain();
  o.type = type;
  o.frequency.setValueAtTime(f0, t);
  if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
  env(g, t, a || 0.004, vol, dur);
  o.connect(g);
  g.connect(out);
  o.start(t);
  o.stop(t + dur + 0.05);
  return g;
}
export function nz(type, f0, f1, q, t, dur, vol, out, a) {
  const s = AC.createBufferSource(),
    fl = AC.createBiquadFilter(),
    g = AC.createGain();
  s.buffer = NB;
  fl.type = type;
  fl.Q.value = q || 1;
  fl.frequency.setValueAtTime(f0, t);
  fl.frequency.exponentialRampToValueAtTime(Math.max(30, f1), t + dur);
  env(g, t, a || 0.002, vol, dur);
  s.connect(fl);
  fl.connect(g);
  g.connect(out);
  s.start(t, Math.random() * 0.2);
  s.stop(t + dur + 0.05);
  return g;
}
export function sfx(k, amt) {
  if (!AC || AC.state !== 'running' || !BUS) return;
  const t = AC.currentTime,
    O = BUS.sfx,
    R = BUS.rv;
  if (k === 'hit') {
    const a = amt || 50,
      h = a > 90 ? 2 : a > 60 ? 1 : 0;
    nz('lowpass', [2600, 2000, 1500][h], 180, 1, t, [0.09, 0.14, 0.24][h], [0.5, 0.6, 0.75][h], O);
    osc('sine', [190, 150, 120][h], 40, t, [0.1, 0.16, 0.28][h], [0.5, 0.65, 0.85][h], O);
    osc('square', [900, 700, 520][h], 300, t, 0.03, 0.12, O);
    if (h === 2) {
      nz('bandpass', 800, 200, 2, t, 0.35, 0.25, R);
      osc('triangle', 70, 35, t, 0.35, 0.5, O);
    }
  } else if (k === 'block') {
    osc('square', 1300, 900, t, 0.05, 0.1, O);
    osc('triangle', 2400, 1800, t, 0.08, 0.12, O);
    nz('highpass', 4000, 2500, 1, t, 0.06, 0.3, O);
  } else if (k === 'swish') {
    nz('bandpass', 600, 2400, 3, t, 0.13, 0.18, O, 0.02);
  } else if (k === 'dash') {
    nz('bandpass', 1400, 300, 2, t, 0.2, 0.25, O, 0.01);
    osc('sine', 120, 60, t, 0.12, 0.2, O);
  } else if (k === 'thud') {
    nz('lowpass', 600, 60, 1, t, 0.25, 0.6, O);
    osc('sine', 95, 35, t, 0.3, 0.7, O);
  } else if (k === 'grab') {
    nz('lowpass', 1400, 300, 1, t, 0.08, 0.5, O);
    osc('square', 240, 120, t, 0.09, 0.12, O);
  } else if (k === 'ko') {
    osc('sawtooth', 220, 30, t, 1.4, 0.28, O);
    osc('sine', 60, 25, t, 1.2, 0.8, O);
    nz('lowpass', 1200, 80, 1, t, 1.2, 0.5, O);
    nz('lowpass', 900, 100, 1, t, 1.5, 0.5, R);
  } else if (k === 'super') {
    osc('sawtooth', 110, 880, t, 0.7, 0.13, O, 0.05);
    osc('square', 220, 1760, t, 0.7, 0.07, O, 0.05);
    nz('bandpass', 300, 5000, 2, t, 0.7, 0.3, O, 0.1);
    nz('bandpass', 400, 4000, 2, t, 0.9, 0.25, R, 0.1);
  } else if (k === 'spit') {
    nz('bandpass', 1800, 500, 2, t, 0.18, 0.35, O);
  } else if (k === 'zap') {
    for (let i = 0; i < 4; i++) osc('sawtooth', 2000 - i * 300, 200, t + i * 0.03, 0.08, 0.1, O);
    nz('highpass', 3000, 1200, 1, t, 0.25, 0.35, O);
    nz('highpass', 3000, 800, 1, t, 0.4, 0.2, R);
  } else if (k === 'bow') {
    osc('triangle', 220, 200, t, 0.12, 0.25, O);
    nz('bandpass', 3000, 6000, 4, t + 0.02, 0.1, 0.2, O);
  } else if (k === 'bats') {
    for (let i = 0; i < 6; i++) osc('square', 3200 + Math.random() * 1500, 2600, t + i * 0.035, 0.03, 0.04, O);
    nz('bandpass', 900, 1600, 3, t, 0.3, 0.15, O, 0.05);
  } else if (k === 'fire') {
    nz('lowpass', 500, 2500, 1, t, 0.6, 0.4, O, 0.1);
    nz('bandpass', 300, 900, 1, t, 0.8, 0.2, R, 0.1);
  } else if (k === 'thunder') {
    nz('lowpass', 500, 40, 1, t, 1.6, 0.55, O, 0.02);
    nz('lowpass', 300, 40, 1, t + 0.1, 1.8, 0.4, R, 0.1);
  } else if (k === 'pick') {
    osc('square', 523, 523, t, 0.06, 0.1, O);
    osc('square', 784, 784, t + 0.06, 0.1, 0.1, O);
  } else if (k === 'move') {
    osc('square', 440, 460, t, 0.04, 0.06, O);
  } else if (k === 'bell') {
    osc('triangle', 660, 640, t, 0.6, 0.25, O);
    osc('triangle', 990, 960, t, 0.7, 0.12, O);
    osc('triangle', 660, 640, t, 0.8, 0.15, R);
  } else if (k === 'vs') {
    osc('sawtooth', 80, 40, t, 0.7, 0.4, O);
    nz('lowpass', 2000, 100, 1, t, 0.7, 0.6, O);
    nz('lowpass', 1500, 100, 1, t, 1, 0.4, R);
  }
}
export let VOICE = null;
export function pickVoice() {
  try {
    const v = speechSynthesis.getVoices();
    VOICE =
      v.find((x) => /^es/i.test(x.lang) && /male|hombre|jorge|diego|juan|carlos/i.test(x.name)) ||
      v.find((x) => /^es/i.test(x.lang)) ||
      null;
  } catch (e) {}
}
export function say(txt, pitch) {
  if (!SND.voz || !window.speechSynthesis) return;
  try {
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(txt);
    u.lang = 'es-ES';
    if (VOICE) u.voice = VOICE;
    u.pitch = pitch || 0.55;
    u.rate = 0.95;
    u.volume = 1;
    speechSynthesis.speak(u);
  } catch (e) {}
}

export function init() {
  try {
    const o = JSON.parse(localStorage.getItem('cdl_snd') || '{}');
    Object.assign(SND, o);
  } catch (e) {}
  try {
    speechSynthesis.onvoiceschanged = pickVoice;
    pickVoice();
  } catch (e) {}
}
