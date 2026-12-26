// Banda neagră de sus: arată pe orice pagină ce numără în acest moment.
import { html, put, icon } from './dom.js';
import { store } from './store.js';
import { mmss } from './fmt.js';
import { stare } from './aer.js';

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
export function bandaActiva(el) {
  let last = '';
  const draw = () => {
    const here = location.hash.slice(2), a = active().filter(x => !here.startsWith(x.href.split('/')[0]));
    const k = a.map(x => x.href + x.t + x.v + (x.level || '')).join('|'); if (k === last) return; last = k;
    el.classList.toggle('is-on', a.length > 0);
    put(el, html`${a.slice(0, 3).map(x => html`<a href="#/${x.href}" data-tone="${x.tone || 'ink'}" data-level="${x.level || ''}">${icon(x.ic)}${x.t}<span>${x.v}</span></a>`)}`);
    document.documentElement.style.setProperty('--run-h', el.offsetHeight + 'px');
  };
  draw(); setInterval(draw, 500); addEventListener('hashchange', draw);
}
