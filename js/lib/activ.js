// Banda neagră de sus: arată pe orice pagină ce numără în acest moment.
import { html, put, icon } from './dom.js';
import { store } from './store.js';
import { mmss } from './fmt.js';
import { stare } from './aer.js';
import { alarm, say, beep } from './sound.js';
import { toast } from './ui.js';

export function active(now = Date.now()) {
  const out = [];
  const echipe = store.get('arac', []).filter(t => t.start && !t.end);
  if (echipe.length) {
    const s = echipe.map(t => stare(t, now)).sort((a, b) => a.left - b.left)[0];
    out.push({ href: 'arac', ic: 'arac', t: echipe.length === 1 ? echipe[0].name : `${echipe.length} binoame`, v: s.p <= 0 ? 'fără aer' : mmss(s.left), level: s.level });
  }
  const r = store.get('rcp-activ'); if (r) out.push({ href: 'rcp', ic: 'heartbeat', t: 'Resuscitare', v: mmss((now - r.start) / 1000), tone: 'med' });
  store.get('ore', []).filter(o => !o.end).forEach(o => { const s = (now - o.start) / 1000; out.push({ href: 'pacient/ore', ic: 'clock', t: o.t, v: mmss(o.lim ? Math.max(0, o.lim - s) : s), level: o.lim && s >= o.lim ? 'warn' : '', tone: 'med' }); });
  return out;
}
// alarmele merg de pe orice pagină, o singură dată pentru fiecare prag
const spus = new Map();
function paza(now = Date.now()) {
  store.get('arac', []).filter(t => !t.end).forEach(t => {
    const s = stare(t, now), k = s.level === 'alert' ? 2 : s.level === 'warn' ? 1 : 0, old = spus.get(t.id) ?? (now - t.start > 5000 ? k : 0);
    if (k > old) { const m = `${t.name}: ${k === 2 ? 'ieșire imediată' : 'începe retragerea'}`; alarm(); say(m); toast(m, ['Deschide', () => { location.hash = '#/arac'; }]); }
    if (!k && s.since > 300 && !spus.has(t.id + t.reads.length)) { spus.set(t.id + t.reads.length, 1); beep(620, 180, .25, 'sine'); toast(`Cere presiunea: ${t.name}`, ['Deschide', () => { location.hash = '#/arac'; }]); }
    spus.set(t.id, k);
  });
  store.get('ore', []).filter(o => !o.end && o.lim).forEach(o => { const s = (now - o.start) / 1000; if (s >= o.lim && !spus.has(o.id)) { spus.set(o.id, 1); if (s < o.lim + 30) { alarm(); toast(`${o.t}: gata`); } } });
}
export function bandaActiva(el) {
  let last = '';
  const draw = () => {
    const here = location.hash.slice(2), a = active().filter(x => !here.startsWith(x.href.split('/')[0]));
    const k = a.map(x => x.href + x.t + x.v + (x.level || '')).join('|'); if (k === last) return; last = k;
    el.classList.toggle('is-on', a.length > 0);
    put(el, html`${a.slice(0, 3).map(x => html`<a href="#/${x.href}" data-tone="${x.tone || 'ink'}" data-level="${x.level || ''}">${icon(x.ic)}${x.t}<span>${x.v}</span></a>`)}`);
    document.documentElement.style.setProperty('--run-h', el.offsetHeight + 'px');
  };
  draw(); setInterval(draw, 500); setInterval(paza, 1000); addEventListener('hashchange', draw);
}
