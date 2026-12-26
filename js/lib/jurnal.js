// Jurnalul intervenției curente: toate uneltele scriu aici, cu ora.
import { store } from './store.js';
import { ora, data } from './fmt.js';
export const FEL = { nota: ['Notă', 'pencil'], adr: ['Substanță', 'biohazard'], arac: ['ARAC', 'arac'], rcp: ['Resuscitare', 'heartbeat'], med: ['Medical', 'first-aid-kit'], triaj: ['Triaj', 'users'], sitac: ['Hartă', 'map-2'], apa: ['Apă', 'droplet'], moment: ['Moment', 'flag'] };
export const jurnale = () => store.get('jurnale', []);
export const curent = () => jurnale().find(j => !j.end) || null;
export function log(k, text, t = Date.now()) {
  const all = jurnale(); let j = all.find(x => !x.end);
  if (!j) { j = { id: t.toString(36), start: t, titlu: '', ev: [] }; all.unshift(j); }
  j.ev.push({ t, k, x: text }); store.set('jurnale', all.slice(0, 60)); return j;
}
export const update = (id, fn) => { const all = jurnale(), j = all.find(x => x.id === id); if (j) { fn(j); store.set('jurnale', all); } return j; };
export const inchide = id => update(id, j => { j.end = Date.now(); });
export const sterge = id => store.set('jurnale', jurnale().filter(j => j.id !== id));
export const caText = j => [`${j.titlu || 'Intervenție'}, ${data(j.start)}`, j.loc && `Loc: ${j.loc}`, '', ...[...j.ev].sort((a, b) => a.t - b.t).map(e => `${ora(e.t)}  ${e.x}`)].filter(x => x != null && x !== false && x !== undefined).join('\n');
