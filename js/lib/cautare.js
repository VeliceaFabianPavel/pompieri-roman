// Căutarea generală: pagini, capitole din ghiduri, noduri, materiale, misiuni, semne, filme și substanțe.
import { plain } from './dom.js';
import { PAGES } from '../pages.js';
import { ALTFEL, SCURT } from '../content/cuvinte.js';
import { unde, numeZona, curenta } from './inventar.js';
import { load as adr, find, numele, hinOf, kemler, COMMON } from './adr.js';

// cuvinte care nu spun ce cauți: „cum pun pompa” înseamnă „pompa”
const GOL = new Set('ce cum cat cata cate cati care cand unde cine cu de din la in pe o un una a al ale si sau se sa imi iti ne am ai are este e sunt fac faci face pun pui iau iei dau dai tin tine trebuie pentru despre cel cea mai'.split(' '));
// scoate terminația, ca „butelii” să găsească și „butelia”
const CAPAT = ['urilor', 'ului', 'urile', 'elor', 'ilor', 'uri', 'ile', 'ele', 'ul', 'ea', 'ei', 'ii', 'le', 'a', 'e', 'i', 'u'];
const rad = x => { if (x.length > 4 && !/\d/.test(x)) for (const s of CAPAT) if (x.endsWith(s) && x.length - s.length >= 4) return x.slice(0, -s.length); return x; };
const text = b => (typeof b === 'string' ? b.replace(/<[^>]+>/g, ' ') : Array.isArray(b) ? b.map(text).join(' ') : b && typeof b === 'object' ? Object.values(b).map(text).join(' ') : '');

let P;
const index = () => (P ||= (async () => {
  const out = [], add = (t, d, href, tone, ic, x = '', w = 0) => { const al = ALTFEL[href] || '', b = `${t} ${d} ${x} ${al}`; out.push({ t, d, href, tone, ic, w, b, tt: ` ${plain(t)} `, x: ` ${plain(b + ' ' + al)} ` }); };
  PAGES.forEach(p => add(p.t, p.d, p.id, p.tone, p.ic, p.k || '', 6)); SCURT.forEach(([t, d, h, tone, ic, k]) => add(t, d, h, tone, ic, k, 5));
  const get = async (f, fn) => { try { fn(await import(f)); } catch (e) { console.warn(f, e); } };
  const misiuni = (nume, href, tone, ic) => m => (m.MISIUNI || m.NIV).forEach(x => add(x.t, `${nume}. ${x.d}`, `${href}/${x.id}`, tone, ic, x.o || '', -1));
  await Promise.all([
    get('../content/ghiduri.js', m => Object.entries(m.GHIDURI).forEach(([id, g]) => g.cap.forEach(c => add(c.t, g.t, `ghid/${id}/${c.id}`, g.tone, g.ic, (c.k || '') + ' ' + text(c.b))))),
    get('../content/noduri.js', m => m.NODURI.forEach(n => add(n.t, 'Noduri. ' + n.scurt, 'noduri/' + n.id, 'ink', 'nod', n.alt + ' ' + n.folos))),
    get('../content/materiale.js', m => { m.MATERIALE.forEach(n => add(n.t, 'Materiale. ' + n.scurt, 'materiale/' + n.id, 'ink', 'tool', n.piese.map(x => x[0]).join(' ') + (n.bil ? ' bilet ' + n.bil : ''))); m.ACCESORII.forEach(n => add(n.t, n.d, 'materiale/' + n.id, 'ink', 'tool')); }),
    get('../content/filme.js', m => m.FILME.forEach(f => add(f.t, 'Film. ' + f.d, 'video/' + f.id, 'foc', 'brand-youtube', f.k || '', -3))),
    get('../content/atelier.js', misiuni('Atelier de descarcerare', 'atelier', 'ink', 'car')), get('../content/pompa.js', misiuni('Panoul pompei', 'pompa', 'apa', 'gauge')), get('../content/labirint.js', misiuni('Labirintul ARAC', 'labirint', 'foc', 'labirint')),
    get('../content/camera.js', m => { misiuni('Camera în flăcări', 'camera', 'foc', 'flame')(m); m.FENOMENE.forEach(x => add(x.t, 'Camera în flăcări. ' + x.d, 'camera/' + x.id, 'foc', 'flame', '', -1)); }),
    get('./sitac/semne.js', m => Object.values(m.SEMNE).filter(s => s.d).forEach(s => add(s.x && s.x.length > 1 ? s.x : s.t, s.d + '. Semn pe harta SITAC', 'sitac', 'cmd', 'map-2', s.t, -2))),
  ]);
  return out;
})());

// unde stă obiectul în mașina aleasă de tine
const locul = id => { const z = unde(id)[0]; return z ? `În ${curenta().n}: ${numeZona(z).toLowerCase()}` : ''; };
// titlul contează cel mai mult, apoi de câte ori apare cuvântul în text
const nota = (e, c) => { const y = rad(c); if (e.tt.startsWith(' ' + y)) return 30; if (e.tt.includes(' ' + y)) return 20; const des = Math.min(8, e.x.split(' ' + y).length - 2); return e.x.includes(` ${c} `) ? 10 + des : c.length < 4 ? 0 : e.x.includes(' ' + y) ? 7 + des : y.length > 4 && e.x.includes(y) ? 2 : 0; };
const alege = (I, w, tot) => {
  // un cuvânt rar spune mai mult decât unul care apare peste tot
  const N = w.map(c => I.map(e => nota(e, c))), rar = N.map(l => Math.log(1 + I.length / (l.filter(Boolean).length || 1))), mediu = rar.reduce((a, b) => a + b, 0) / w.length;
  return I.map((e, i) => { let s = 0, n = 0, m = 0; w.forEach((_, j) => { const k = N[j][i]; if (k) { n++; s += k * rar[j] / mediu; m = Math.max(m, k); } }); return { e, n, s: s + (m > 19 ? e.w : Math.min(e.w, 2)) + (e.tt === ` ${w.join(' ')} ` ? 20 : 0) + (tot.length > w.length && e.tt.includes(` ${tot.join(' ')}`) ? 25 : 0) }; }).filter(r => r.n).sort((a, b) => b.n - a.n || b.s - a.s).filter((r, i, l) => r.e.href === 'sitac' || l.findIndex(x => x.e.href === r.e.href) === i);
};

/* greșeli de tastare: cel mai apropiat cuvânt din tot ghidul */
let voc; const vocabular = (I, db) => (voc ||= (() => { const m = new Map(), ia = t => String(t || '').split(/[^\p{L}\d]+/u).forEach(x => { const k = plain(x); if (k.length > 3 && !/\d/.test(k) && !m.has(k)) m.set(k, x.toLowerCase()); }); I.forEach(e => ia(e.b)); db?.rows.forEach(r => ia(numele(r))); return m; })());
const dist = (a, b, max) => {
  if (Math.abs(a.length - b.length) > max) return 9; let p2 = [], p = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) { const q = [i]; let m = i; for (let j = 1; j <= b.length; j++) { const c = a[i - 1] === b[j - 1] ? 0 : 1; q[j] = Math.min(p[j] + 1, q[j - 1] + 1, p[j - 1] + c); if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) q[j] = Math.min(q[j], p2[j - 2] + 1); m = Math.min(m, q[j]); } if (m > max) return 9; p2 = p; p = q; }
  return p[b.length];
};
const apropiat = (c, V) => { if (c.length < 4 || /\d/.test(c)) return null; const max = c.length > 7 ? 2 : 1; let bun = null, d0 = max + 1; for (const [k, v] of V) { const d = dist(c, k, max); if (d < d0 || (d === d0 && bun && k[0] === c[0] && plain(bun)[0] !== c[0])) { d0 = d; bun = v; } } return bun; };

// „izolator” nu apare nicăieri, dar „izolant” da: scurtează cuvântul până găsește ceva
const scurteaza = (c, I) => { for (let n = c.length - 1; n >= Math.max(5, Math.ceil(c.length * .6)); n--) { const s = ' ' + c.slice(0, n); if (I.some(e => e.x.includes(s))) return s.trim(); } return null; };

const randuri = (db, w) => {
  const nr = w.length > 1 && w.find(c => db.by.has(c)); let l = nr ? [db.by.get(nr)] : find(db, w.join(' '), /^\d/.test(w[0]) ? 12 : 6);
  if (!l.length && w.length > 1) for (const c of w) if (c.length > 3) l = l.concat(find(db, c, 2).filter(r => COMMON.has(r.un) && rad(plain(numele(r)).split(' ')[0]) === rad(c)));
  return l.map(r => ({ un: r.un, hin: hinOf(r), t: numele(r), d: kemler(hinOf(r)) }));
};

// pagini, substanțe, „intai” = substanțele merg primele, „corect” = cuvintele îndreptate, „aprox” = nu s-au potrivit toate cuvintele
export async function cauta(q) {
  const t = plain(q).replace(/^(un|onu|nr)\s*(?=\d)/, ''); if (t.length < 2 && !/^\d+$/.test(t)) return { pagini: [], subst: [] };
  const toate = t.split(' '), pline = toate.filter(x => !GOL.has(x)); let w = pline.length ? pline : toate; const I = await index(); let db = null; try { db = await adr(); } catch { /* fără date */ }
  const incearca = w => { const R = alege(I, w, toate); return { R, pagini: R.filter(r => r.n === w.length), subst: db ? randuri(db, w) : [] }; };
  let r = incearca(w), corect = '', aprox = false;
  if (!r.pagini.length && !r.subst.length) {
    const V = vocabular(I, db); let taiat = false; const n = w.map(c => { if (I.some(e => nota(e, c))) return c; const a = apropiat(c, V), s = a ? null : scurteaza(c, I); if (s) taiat = true; return a || s || c; }), w2 = n.map(plain);
    if (w2.join() !== w.join()) { const r2 = incearca(w2); if (r2.pagini.length || r2.subst.length || r2.R.length > r.R.length) { r = r2; w = w2; if (taiat) aprox = true; else corect = n.join(' '); } }
    if (!r.pagini.length && !r.subst.length && r.R.length) { aprox = true; r.pagini = r.R.filter(x => x.n === r.R[0].n).slice(0, 8); }
  }
  const y = rad(w[0]), intai = r.subst.length > 0 && (w.some(c => c === r.subst[0].un) || /^\d/.test(w[0]) || (w[0].length > 3 && COMMON.has(r.subst[0].un) && w.some(c => plain(r.subst[0].t).startsWith(rad(c))) && !r.pagini[0]?.e.tt.startsWith(' ' + y)));
  const h = t.toUpperCase(), k = /^(X\d|[2-9])\d{1,2}$/.test(h) ? kemler(h) : ''; if (k) r.pagini = [{ e: { t: `Numărul ${h}, sus pe placă`, d: k, href: 'adr?q=' + encodeURIComponent(`cod ${h}`), tone: 'chim', ic: 'biohazard' } }];
  return { pagini: r.pagini.slice(0, 24).map(x => (x.e.href.startsWith('materiale/') ? { ...x.e, loc: locul(x.e.href.slice(10)) } : x.e)), subst: r.subst, intai: intai && !k, corect, aprox };
}
