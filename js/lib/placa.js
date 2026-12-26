// Placa portocalie în care scrii numărul: arată pe loc numărul de pericol și primele cifre utile.
import { html, put, $, icon } from './dom.js';
import { load, kemler, numele, hinOf, ghidDist, apaRea } from './adr.js';
import { metri, nr } from './fmt.js';

export function rezumat(db, r) {
  const d = ghidDist(db, r.g), t = r.dist?.[0], big = r.dist && Math.max(...r.dist.map(x => x[4] || x[1]));
  const izo = t ? Math.max(t[1], 0) : d.izo;
  return html`<div class="rez"><p class="rez__n"><b>${numele(r)}</b>${kemler(hinOf(r)) && html`<span>${kemler(hinOf(r))}</span>`}</p>
    <dl class="rez__v"><div><dt>Izolează</dt><dd>${izo ? metri(izo) : '–'}</dd></div>${t ? html`<div><dt>Pe vânt, noaptea</dt><dd>până la ${nr(Math.max(...r.dist.map(x => x[6] || x[3])), 1)} km</dd></div>` : d.mare ? html`<div><dt>Scurgere mare${d.vant ? ', pe vânt' : ''}</dt><dd>${metri(d.mare)}</dd></div>` : ''}${d.foc ? html`<div><dt>Arde cisterna</dt><dd>${metri(d.foc)}</dd></div>` : ''}</dl>
    ${apaRea(r) && html`<p class="rez__a">${icon('alert-triangle')}Reacționează cu apa</p>`}
    <a class="btn" href="#/adr/${r.un}">Deschide fișa ${icon('arrow-right')}</a></div>`;
}
export function legaPlaca(box, out, pick) {
  const inp = $('input', box), top = $('[data-hin]', box); let my = 0;
  const draw = async () => {
    const v = (inp.value = inp.value.replace(/\D/g, '').slice(0, 4)), id = ++my;
    if (v.length < 4) { top.textContent = '··'; if (out) put(out, v.length ? html`<p class="rez__w">Încă ${4 - v.length === 1 ? 'o cifră' : 4 - v.length + ' cifre'}.</p>` : ''); return; }
    let db; try { db = await load(); } catch { if (out) put(out, html`<p class="rez__w">Baza de substanțe nu s-a încărcat. Verifică internetul și încearcă din nou.</p>`); return; }
    if (id !== my) return;
    const r = db.by.get(v); top.textContent = r ? hinOf(r) || '–' : '··';
    if (pick) { pick(r, v); return; }
    put(out, r ? rezumat(db, r) : html`<p class="rez__w">Numărul ${v} nu există în ADR. Verifică cifrele de pe placă.</p>`);
  };
  inp.addEventListener('input', draw); inp.addEventListener('focus', () => { inp.select(); load().catch(() => {}); });
  inp.addEventListener('keydown', e => { if (e.key === 'Enter' && inp.value.length === 4 && !pick) location.hash = '#/adr/' + inp.value; });
}
