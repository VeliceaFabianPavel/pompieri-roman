// Căutarea generală: pagini, capitole din ghiduri, noduri, materiale, filme și substanțe.
import { plain } from './dom.js';
import { PAGES } from '../pages.js';
import { load as adr, find, numele, hinOf, kemler } from './adr.js';

let P;
const index = () => (P ||= (async () => {
  const out = PAGES.map(p => ({ t: p.t, d: p.d, href: p.id, tone: p.tone, ic: p.ic, w: 6, x: plain(p.t + ' ' + p.d + ' ' + (p.k || '')) }));
  const get = async (f, fn) => { try { fn(await import(f)); } catch (e) { console.warn(f, e); } };
  const add = (t, d, href, tone, ic, x = '') => out.push({ t, d, href, tone, ic, w: 0, x: plain(t + ' ' + d + ' ' + x) });
  await Promise.all([
    get('../content/ghiduri.js', m => Object.entries(m.GHIDURI).forEach(([id, g]) => g.cap.forEach(c => add(c.t, g.t, `ghid/${id}/${c.id}`, g.tone, g.ic, (c.k || '') + ' ' + text(c.b))))),
    get('../content/noduri.js', m => m.NODURI.forEach(n => add(n.t, 'Noduri. ' + n.scurt, 'noduri/' + n.id, 'ink', 'nod', n.alt + ' ' + n.folos))),
    get('../content/materiale.js', m => { m.MATERIALE.forEach(n => add(n.t, 'Materiale. ' + n.scurt, 'materiale/' + n.id, 'ink', 'tool', n.piese.map(x => x[0]).join(' ') + (n.bil ? ' bilet ' + n.bil : ''))); m.ACCESORII.forEach(n => add(n.t, n.d, 'materiale/' + n.id, 'ink', 'tool')); }),
    get('../content/filme.js', m => m.FILME.forEach(f => add(f.t, 'Film. ' + f.d, 'video/' + f.id, 'foc', 'brand-youtube', f.k || ''))),
  ]);
  return out;
})());
const text = b => (typeof b === 'string' ? b.replace(/<[^>]+>/g, ' ') : Array.isArray(b) ? b.map(text).join(' ') : b && typeof b === 'object' ? Object.values(b).map(text).join(' ') : '');

export async function cauta(q) {
  const t = plain(q); if (t.length < 2 && !/^\d+$/.test(t)) return { pagini: [], subst: [] };
  const w = t.split(' '), idx = await index(), out = [];
  for (const e of idx) {
    let s = e.w; const tt = plain(e.t);
    for (const x of w) {
      const y = x.length > 5 ? x.slice(0, -1) : x, i = e.x.indexOf(y); if (i < 0) { s = -1; break; }
      s += tt.startsWith(y) ? 30 : (' ' + tt).includes(' ' + y) ? 20 : (' ' + e.x).includes(' ' + y) ? 7 : 2;
    }
    if (s >= 0) out.push([s, e]);
  }
  let subst = [];
  try { const db = await adr(); subst = find(db, q, /^\D*\d/.test(q) ? 12 : 6).map(r => ({ un: r.un, hin: hinOf(r), t: numele(r), d: kemler(hinOf(r)) })); } catch { /* fără date */ }
  return { pagini: out.sort((a, b) => b[0] - a[0]).slice(0, 24).map(x => x[1]), subst };
}
