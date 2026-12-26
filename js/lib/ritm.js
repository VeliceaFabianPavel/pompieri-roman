// Motorul de resuscitare: rulează și când schimbi pagina, ca metronomul să nu tacă.
import { store } from './store.js';
import { audio, muted, buzz } from './sound.js';
import { log } from './jurnal.js';
import { mmss } from './fmt.js';

export const MOD = {
  adult: { t: 'Adult', c: 30, v: 2, ini: 0, cm: '5–6 cm', cum: 'Două mâini, în centrul pieptului.' },
  copil: { t: 'Copil', c: 15, v: 2, ini: 5, cm: 'o treime din torace, circa 5 cm', cum: 'O mână sau două, pe jumătatea de jos a sternului.' },
  sugar: { t: 'Sugar', c: 15, v: 2, ini: 5, cm: 'o treime din torace, circa 4 cm', cum: 'Cele două police pe stern, palmele în jurul pieptului.' },
};
export const R = { on: false, mode: store.get('rcp-mod', 'adult'), bpm: store.get('rcp-bpm', 110), cont: false, start: 0, ciclu: 0, faza: 'c', n: 0, q: [] };
let next = 0, timer = null, count = 0, vent = 0;
const tone = (t, f, ms, vol) => { if (muted()) return; const c = audio(), o = c.createOscillator(), g = c.createGain(); o.type = 'square'; o.frequency.value = f; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + ms / 1000); o.connect(g).connect(c.destination); o.start(t); o.stop(t + ms / 1000 + .02); };
function plan() {
  const c = audio(), m = MOD[R.mode], step = 60 / R.bpm;
  while (next < c.currentTime + .14) {
    if (vent > 0) { tone(next, 420, 700, .16); R.q.push({ t: next, k: 'v', n: vent }); vent--; next += vent ? 2 : 1.7; if (!vent) count = 0; continue; }
    count++; const last = !R.cont && count > m.c - 5; tone(next, last ? 1240 : 900, 55, .34); R.q.push({ t: next, k: 'c', n: count }); next += step;
    if (!R.cont && count >= m.c) { vent = m.v; next += .15; } else if (R.cont && count >= 999) count = 0;
  }
}
// ce se vede acum pe ecran, sincron cu sunetul
export function acum() { const t = audio().currentTime; while (R.q.length > 1 && R.q[1].t <= t) R.q.shift(); const e = R.q[0]; return e && e.t <= t ? { ...e, dt: t - e.t } : null; }
export function porneste() {
  if (R.on) return; audio(); R.on = true; const now = Date.now(), old = store.get('rcp-activ');
  if (old) { R.start = old.start; R.ciclu = now; } else { R.start = R.ciclu = now; store.set('rcp-activ', { start: now, socuri: 0, adr: 0 }); log('rcp', `Început resuscitarea: ${MOD[R.mode].t.toLowerCase()}, ${MOD[R.mode].c}:${MOD[R.mode].v}.`); }
  count = 0; vent = old ? 0 : MOD[R.mode].ini; next = audio().currentTime + .25; R.q = []; timer = setInterval(plan, 40); plan();
}
export function pauza() { R.on = false; clearInterval(timer); R.q = []; }
export function opreste(motiv) { const a = store.get('rcp-activ'); pauza(); if (a) log('rcp', `${motiv} După ${mmss((Date.now() - a.start) / 1000)}, ${a.socuri} ${a.socuri === 1 ? 'șoc' : 'șocuri'}.`); store.del('rcp-activ'); }
export function setMod(m) { R.mode = m; store.set('rcp-mod', m); count = 0; vent = 0; }
export function setBpm(b) { R.bpm = b; store.set('rcp-bpm', b); }
export function setCont(v) { R.cont = v; count = 0; vent = 0; }
export function ev(k) { const a = store.get('rcp-activ'); if (!a) return; const now = Date.now(); if (k === 'soc') { a.socuri++; R.ciclu = now; log('rcp', `Șoc ${a.socuri} administrat.`); } if (k === 'adr') { a.adr++; a.adrT = now; log('rcp', `Adrenalină, doza ${a.adr}.`); } if (k === 'fara') { R.ciclu = now; log('rcp', 'Analiză: fără șoc.'); } store.set('rcp-activ', a); buzz(40); }
