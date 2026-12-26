// Sunetele din clădire: respirația prin aparat, focul, jetul, gemetele, fluierul. Totul este generat pe loc, fără fișiere audio.
import { audio, muted, beep, buzz, good, bad, alarm, say } from './sound.js';
import { vede } from './simcautare.js';

export function sunet() {
  let c; try { c = audio(); } catch { return { ev() {}, cadru() {}, tace() {}, off() {} }; }
  const out = c.createGain(); out.gain.value = 0; out.connect(c.destination); const N = c.createBuffer(1, c.sampleRate * 2, c.sampleRate), d = N.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  const loc = p => { if (!c.createStereoPanner) return out; const q = c.createStereoPanner(); q.pan.value = Math.max(-1, Math.min(1, p)); q.connect(out); return q; };
  const strat = (tip, f, q) => { const s = c.createBufferSource(), b = c.createBiquadFilter(), g = c.createGain(), p = c.createStereoPanner?.(); s.buffer = N; s.loop = true; b.type = tip; b.frequency.value = f; b.Q.value = q; g.gain.value = 0; s.connect(b).connect(g); if (p) g.connect(p).connect(out); else g.connect(out); s.start(0, Math.random() * 2); return { v: x => g.gain.setTargetAtTime(x, c.currentTime, .04), p: x => p?.pan.setTargetAtTime(Math.max(-1, Math.min(1, x)), c.currentTime, .06), s }; };
  const L = { insp: strat('bandpass', 1550, 1.3), exp: strat('bandpass', 480, .8), foc: strat('lowpass', 380, .4), apa: strat('bandpass', 2400, .5) }; let faza = 0, fl = 0, trosc = 0;
  // o bucată scurtă de zgomot: trosnet, sfârâit, hârâit de stație
  const poc = (f, ms, v, p = 0, tip = 'bandpass', q = 1) => { if (muted()) return; const t = c.currentTime, s = c.createBufferSource(), b = c.createBiquadFilter(), g = c.createGain(); s.buffer = N; b.type = tip; b.frequency.value = f; b.Q.value = q; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + ms / 1000); s.connect(b).connect(g).connect(loc(p)); s.start(t, Math.random() * 1.8, ms / 1000 + .02); };
  // un geamăt: o coardă vocală trecută prin două rezonanțe, din partea în care este omul
  const geamat = (p, v, copil) => { if (muted()) return; const t = c.currentTime, f = copil ? 320 : 145, o = c.createOscillator(), m = c.createOscillator(), mg = c.createGain(), g = c.createGain(), u = 1.15; o.type = 'sawtooth'; o.frequency.setValueAtTime(f * .94, t); o.frequency.linearRampToValueAtTime(f * 1.1, t + .28); o.frequency.linearRampToValueAtTime(f * .8, t + u); m.frequency.value = 5.4; mg.gain.value = f * .025; m.connect(mg).connect(o.frequency); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.55 * v, t + .16); g.gain.setValueAtTime(.55 * v, t + .5); g.gain.linearRampToValueAtTime(0, t + u); for (const [q, a] of [[640, 1], [1080, .5]]) { const b = c.createBiquadFilter(), k = c.createGain(); b.type = 'bandpass'; b.frequency.value = q * (copil ? 1.3 : 1); b.Q.value = 6; k.gain.value = a; o.connect(b).connect(k).connect(g); } g.connect(loc(p)); o.start(t); m.start(t); o.stop(t + u + .05); m.stop(t + u + .05); };
  const EV = {
    cald: () => { poc(2600, 260, .22); buzz(60); }, rece: () => beep(420, 45, .1, 'sine'), usa: () => { beep(118, 150, .14, 'sawtooth'); poc(700, 160, .2); }, lovit: () => { beep(64, 380, .4, 'sawtooth'); poc(900, 420, .35, 0, 'lowpass'); buzz([130, 60, 130]); }, perete: () => { beep(72, 45, .22, 'sine'); buzz(16); },
    gasit: good, scos: () => { beep(660, 90, .2, 'sine'); beep(990, 140, .2, 'sine', c.currentTime + .1); buzz([40, 40, 80]); }, stins: () => poc(3400, 900, .3, 0, 'highpass', .5), geamat: e => geamat(e.p, e.v, e.copil),
    apel: () => { poc(1800, 130, .22, 0, 'bandpass', 3); beep(1240, 70, .16, 'square', c.currentTime + .14); buzz([70, 50, 70]); say('Echipa unu, raportează presiunea.'); }, radio: () => { poc(1800, 90, .2, 0, 'bandpass', 3); beep(880, 60, .12, 'square', c.currentTime + .1); }, fluier: alarm, bine: () => [523, 659, 784].forEach((f, i) => beep(f, 130, .2, 'sine', c.currentTime + i * .13)), rau: bad,
  };
  return {
    ev: e => { try { EV[e.k]?.(e); } catch { /* fără sunet */ } },
    cadru(j, dt) {
      out.gain.setTargetAtTime(muted() ? 0 : .9, c.currentTime, .08); if (muted()) return;
      // respirația: mai deasă când consumi mai mult
      const r = 13 + (j.consum || 26) * .19; faza = (faza + dt * r / 60) % 1; const s = (a, b) => (faza > a && faza < b ? Math.sin((faza - a) / (b - a) * Math.PI) : 0); L.insp.v(s(0, .4) * .11); L.exp.v(s(.46, .9) * .15);
      // focul cel mai apropiat; prin pereți se aude mai slab
      const f = j.P.focare.filter(q => q.viata > .02).map(q => [Math.hypot(q.x - j.x, q.z - j.z), q]).sort((a, b) => a[0] - b[0])[0]; if (f) { const v = f[1].viata * .5 / (1 + .35 * f[0] ** 1.6) * (vede(j, j.x, j.z, f[1].x, f[1].z) ? 1 : .45), p = Math.sin(Math.atan2(f[1].z - j.z, f[1].x - j.x) - j.a) * .8; L.foc.v(v); L.foc.p(p); trosc -= dt; if (trosc < 0) { trosc = .05 + Math.random() * .5; poc(1400 + Math.random() * 2600, 22 + Math.random() * 30, v * (.5 + Math.random()), p, 'bandpass', 2); } } else L.foc.v(0);
      L.apa.v(j.jet ? .2 : 0); if (j.bar <= 55 && !j.gata) { fl -= dt; if (fl <= 0) { fl = 2.6; beep(2380, 700, .05, 'sine'); beep(2890, 700, .035, 'sine'); } }
    },
    tace: () => { out.gain.setTargetAtTime(0, c.currentTime, .05); }, off: () => { out.gain.setTargetAtTime(0, c.currentTime, .08); setTimeout(() => { Object.values(L).forEach(q => { try { q.s.stop(); } catch { /* oprit deja */ } }); out.disconnect(); }, 500); },
  };
}
