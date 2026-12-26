import { html, put, $, icon } from '../lib/dom.js';
import { cauta } from '../lib/cautare.js';
import { placa } from '../lib/adr.js';
const IDEI = ['1203', 'flashover', 'nod prusik', 'garou', 'distribuitor', 'baterie litiu', 'airbag', 'cavitație', 'amoniac', 'triaj'];

export default function (el, { q }) {
  put(el, html`<div class="wrap wrap--read"><h1 class="sr">Caută</h1><label class="find">${icon('search')}<input class="inp" type="search" id="q" placeholder="Ce cauți?" value="${q.get('q') || ''}" autocomplete="off" enterkeyhint="search" aria-label="Caută în tot ghidul"><button type="button" class="iconbtn find__x" aria-label="Șterge" hidden>${icon('x')}</button></label><div id="r" aria-live="polite"></div></div>`);
  const i = $('#q', el), x = $('.find__x', el), r = $('#r', el); let my = 0;
  const draw = async () => {
    const v = i.value.trim(), id = ++my; x.hidden = !v; history.replaceState(history.state, '', v ? '#/cauta?q=' + encodeURIComponent(v) : '#/cauta');
    if (!v) { put(r, html`<h2 class="mini">De exemplu</h2><div class="seg">${IDEI.map(t => html`<button type="button" data-i="${t}">${t}</button>`)}</div>`); return; }
    const { pagini, subst, intai, corect, aprox } = await cauta(v); if (id !== my) return;
    const S = subst.length ? html`<section><h2 class="mini">Substanțe</h2><ul class="rows">${subst.map(s => html`<li><a class="row" href="#/adr/${s.un}">${placa(s.hin, s.un, 'placa--s')}<span class="row__t"><b>${s.t}</b><span>${s.d}</span></span>${icon('chevron-right')}</a></li>`)}</ul></section>` : '';
    const G = pagini.length ? html`<section><h2 class="mini">În ghid</h2><ul class="rows">${pagini.map(p => html`<li><a class="row" data-tone="${p.tone}" href="#/${p.href}"><span class="row__ic">${icon(p.ic)}</span><span class="row__t"><b>${p.t}</b><span>${p.d}</span>${p.loc && html`<span>${p.loc}</span>`}</span>${icon('chevron-right')}</a></li>`)}</ul></section>` : '';
    put(r, S || G ? html`<div class="grid">${corect && html`<p class="muted">Am căutat <b>${corect}</b>.</p>`}${aprox && html`<p class="muted">Nu am găsit chiar „${v}”. Cele mai apropiate:</p>`}${intai ? [S, G] : [G, S]}</div>` : html`<div class="note note--info">${icon('info-circle')}<div><p><b>Nimic pentru „${v}”</b></p><p>Încearcă un singur cuvânt sau numărul ONU de pe placă.</p></div></div>`);
  };
  i.oninput = draw; x.onclick = () => { i.value = ''; draw(); i.focus(); };
  r.addEventListener('click', e => { const b = e.target.closest('[data-i]'); if (b) { i.value = b.dataset.i; draw(); } });
  draw(); i.focus();
}
