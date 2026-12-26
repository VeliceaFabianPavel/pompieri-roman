// Mașinile subunității și ce este în fiecare compartiment. Totul rămâne pe dispozitiv și se poate trimite prin link sau fișier.
import { html } from './dom.js';
import { store } from './store.js';
import { INV0, ZONE, FIXE } from '../content/masini.js';
import { MATERIALE, ACCESORII, numeObiect } from '../content/materiale.js';

export const TIP_M = [['at4', 'AT 4003, 4.000 l'], ['at5', 'AT 5503, 5.500 l'], ['at10', 'AT 10000, trei osii']];
const BAZA = [{ id: 'at4', n: 'AT 4003', tip: 'at4' }, { id: 'at5', n: 'AT 5503', tip: 'at5' }, { id: 'at10', n: 'AT 10000', tip: 'at10' }];
export const deBaza = id => BAZA.some(m => m.id === id);
export const masini = () => { const r = store.get('masini-nume', {}); return [...BAZA.map(m => ({ ...m, n: r[m.id] || m.n })), ...store.get('masini', [])]; };
export const curenta = () => { const l = masini(); return l.find(m => m.id === store.get('masina')) || l[0]; };
export const alegeMasina = id => store.set('masina', id);
export const inventar = id => store.get('inventar', {})[id] || INV0;
export const modificat = id => Boolean(store.get('inventar', {})[id]);
export const scrie = (id, inv) => { const a = store.get('inventar', {}); if (inv) a[id] = inv; else delete a[id]; store.set('inventar', a); };
export const adaugaMasina = (n, tip, inv) => { const m = { id: 'm' + Date.now().toString(36), n: n.slice(0, 40), tip }; store.set('masini', [...store.get('masini', []), m]); if (inv) scrie(m.id, inv); alegeMasina(m.id); return m; };
export const redenumeste = (id, n) => { if (deBaza(id)) store.set('masini-nume', { ...store.get('masini-nume', {}), [id]: n.slice(0, 40) }); else store.set('masini', store.get('masini', []).map(m => (m.id === id ? { ...m, n: n.slice(0, 40) } : m))); };
export const stergeMasina = id => { store.set('masini', store.get('masini', []).filter(m => m.id !== id)); scrie(id, null); if (store.get('masina') === id) store.del('masina'); };

// un rând din inventar: [cod, bucăți, nume propriu]
export const nume = ([c, , n]) => n || numeObiect(c) || 'Alt obiect';
export const explica = c => { const m = MATERIALE.find(x => x.id === c); if (m) return m.ce; const a = ACCESORII.find(x => x.id === c); return a ? `${a.d} ${a.r}` : ''; };
export const numeZona = z => ZONE.find(x => x[0] === z)?.[1] || z;
export const scurtZona = z => ZONE.find(x => x[0] === z)?.[2] || z;
export const bucati = l => (l || []).reduce((a, o) => a + o[1], 0);
export const unde = (cod, inv = inventar(curenta().id)) => ZONE.map(z => z[0]).filter(z => (inv[z] || []).some(o => o[0] === cod)).concat(cod === 'tun' ? ['T'] : []);
export const poza = (id, lazy = true) => html`<img class="obp" src="img/obiecte/${id}.webp" width="400" height="300" alt="" ${lazy ? html`loading="lazy"` : ''}>`;
export { FIXE, ZONE };

// ce vine dintr-un link sau dintr-un fișier se verifică înainte de salvare
export function curata(x) {
  if (!x || typeof x !== 'object' || !x.i || typeof x.i !== 'object') return null; const i = {}; let n = 0;
  for (const [z] of ZONE) { i[z] = []; for (const o of Array.isArray(x.i[z]) ? x.i[z].slice(0, 80) : []) { if (!Array.isArray(o) || typeof o[0] !== 'string' || !(o[1] > 0)) continue; const c = numeObiect(o[0]) ? o[0] : 'altul', t = typeof o[2] === 'string' ? o[2].trim().slice(0, 60) : ''; if (c === 'altul' && !t) continue; i[z].push(t ? [c, Math.min(99, Math.round(o[1])), t] : [c, Math.min(99, Math.round(o[1]))]); n += Math.round(o[1]); } }
  return { n: String(x.n || 'Mașină').slice(0, 40), t: TIP_M.some(t => t[0] === x.t) ? x.t : 'at4', i, buc: n };
}
