// Zgomotele atelierului, generate pe loc: pompa hidraulică, tabla care cedează, geamul, fierăstrăul, airbagul.
import { audio, muted, beep, buzz } from './sound.js';

export function zgomot() {
  let c = null, N = null, motor = null; const gata = () => { if (c) return true; try { c = audio(); N = c.createBuffer(1, c.sampleRate, c.sampleRate); const d = N.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; return true; } catch { return false; } };
  const poc = (f, ms, v, tip = 'bandpass', q = 1, dupa = 0, f2 = f) => { if (muted() || !gata()) return; const t = c.currentTime + dupa, s = c.createBufferSource(), b = c.createBiquadFilter(), g = c.createGain(); s.buffer = N; b.type = tip; b.Q.value = q; b.frequency.setValueAtTime(f, t); b.frequency.exponentialRampToValueAtTime(f2, t + ms / 1000); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + ms / 1000); s.connect(b).connect(g).connect(c.destination); s.start(t, Math.random() * .4, ms / 1000 + .02); };
  const incearca = f => (...a) => { try { f(...a); } catch { /* fără sunet */ } };
  // motorul pompei ține cât lucrează unealta: se stinge singur dacă nu mai este cerut
  const pompa = () => { if (muted() || !gata()) return; if (!motor) { const o = c.createOscillator(), o2 = c.createOscillator(), b = c.createBiquadFilter(), g = c.createGain(); o.type = 'sawtooth'; o.frequency.value = 74; o2.type = 'square'; o2.frequency.value = 148.6; b.type = 'lowpass'; b.frequency.value = 420; g.gain.value = 0; o.connect(b); o2.connect(b); b.connect(g).connect(c.destination); o.start(); o2.start(); motor = { g, o, o2 }; } const t = c.currentTime; motor.g.gain.cancelScheduledValues(t); motor.g.gain.setTargetAtTime(.075, t, .03); motor.g.gain.setTargetAtTime(0, t + .14, .06); };
  let fs = 0; return {
    clic: incearca(() => { poc(2600, 40, .25, 'bandpass', 2); beep(520, 30, .06, 'sine'); }), lemn: incearca(() => { poc(300, 110, .5, 'lowpass', 1); buzz(12); }), metal: incearca((v = .6) => { poc(900, 180, v * .5, 'bandpass', 2.2, 0, 320); poc(2400, 120, v * .22, 'bandpass', 4, .03, 1300); poc(180, 240, v * .5, 'lowpass', 1, .02); buzz(Math.round(20 + v * 40)); }),
    geam: incearca((v = 1) => { poc(5200, 380, .32 * v, 'highpass', .6); for (let i = 0; i < 9; i++) poc(3400 + Math.random() * 4200, 45, .16 * v, 'bandpass', 9, .05 + Math.random() * .55); }), fierastrau: incearca((dt = .016) => { fs -= dt; if (fs < 0) { fs = .13; poc(2100 + Math.random() * 500, 110, .1, 'bandpass', 1.6); } }), pompa: incearca(pompa),
    bum: incearca(() => { poc(140, 700, 1, 'lowpass', .7, 0, 40); poc(1800, 260, .5, 'highpass', .5); buzz([220, 60, 260]); }), bine: incearca(() => { if (gata()) [523, 659, 784].forEach((f, i) => beep(f, 130, .18, 'sine', c.currentTime + i * .13)); }), rau: incearca(() => { beep(170, 200, .2, 'sawtooth'); buzz([90, 50, 90]); }), off: () => { try { motor?.o.stop(); motor?.o2.stop(); } catch { /* oprit deja */ } motor = null; },
  };
}
