import { html, put, $, icon, on } from '../lib/dom.js';
import { store } from '../lib/store.js';
import { cate } from '../lib/fmt.js';
import { inGroup, byId } from '../pages.js';
import { desen, ART } from '../lib/desene.js';
import { placaInput } from '../lib/adr.js';
import { legaPlaca } from '../lib/placa.js';
import { recorduri } from '../lib/recorduri.js';

const row = (p, m = '') => html`<li><a class="row" data-tone="${p.tone}" href="#/${p.id}"><span class="row__ic">${icon(p.ic)}</span><span class="row__t"><b>${p.t}</b><span>${p.d}</span></span>${m && html`<span class="row__m">${m}</span>`}${icon('chevron-right')}</a></li>`;

export default function (el) {
  const recent = store.get('recent', []).map(byId).filter(Boolean).slice(0, 4), rec = recorduri();
  put(el, html`
  <section class="hero" aria-labelledby="hT">
    <div class="hero__p">${placaInput('hero')}</div>
    <div class="hero__t"><h1 id="hT">Ce scrie pe placa portocalie?</h1><p>Scrie numărul de jos. Afli imediat cât izolezi, cum stingi și ce îmbraci.</p>
      <div class="hero__c" data-ex>${[['1202', 'motorină'], ['1203', 'benzină'], ['1965', 'GPL'], ['1971', 'metan'], ['1017', 'clor']].map(([n, t]) => html`<button type="button" data-un="${n}"><b>${n}</b> ${t}</button>`)}</div></div>
    <div class="hero__r" aria-live="polite" id="hR"></div>
  </section>
  <div class="wrap">
    <a class="findlink" href="#/cauta">${icon('search')}<span>Caută o procedură, un nod, un accesoriu</span></a>
    ${recent.length > 1 && html`<nav aria-label="Deschise recent"><h2 class="mini">Deschise recent</h2><div class="seg">${recent.map(p => html`<a href="#/${p.id}">${icon(p.ic)}${p.t}</a>`)}</div></nav>`}
    <section><h2>La intervenție</h2><ul class="rows rows--2 top1">${inGroup('interventie').filter(p => p.id !== 'adr').map(p => row(p))}</ul></section>
    <section><h2>De învățat</h2><div class="covers top1">${inGroup('invata').map(p => html`<a class="cover" data-tone="${p.tone}" href="#/${p.id}">${desen(ART[p.id])}<b>${p.t}</b></a>`)}</div></section>
    <section><h2>Antrenament</h2><p class="muted">Recordurile rămân pe dispozitivul tău.</p><ul class="rows rows--2 top1">${inGroup('antrenament').map(p => row(p, rec[p.id]))}</ul></section>
  </div>`);
  const offs = [legaPlaca($('.placa--in', el), $('#hR', el))];
  on(el, 'click', '[data-un]', (e, b) => { const i = $('#hero', el); i.value = b.dataset.un; i.dispatchEvent(new Event('input')); });
  return { off: () => offs.forEach(f => f?.()) };
}
export { row, cate };
