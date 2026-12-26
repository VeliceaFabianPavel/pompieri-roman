import { html, put, $, raw, icon, esc } from '../lib/dom.js';
import { store } from '../lib/store.js';
import { share } from '../lib/ui.js';
import { desen } from '../lib/desene.js';
import { fig } from '../lib/figuri.js';
import { GHIDURI } from '../content/ghiduri.js';

const rich = s => raw(esc(s).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>'));
const cel = v => (v === 'da' ? html`<span class="mda">${icon('check')}<span class="sr">da</span></span>` : v === 'la nevoie' ? html`<span class="mnv"><span class="sr">la nevoie</span></span>` : '');
const tabel = ({ h, r, c }) => (c
  ? html`<div><table class="tbl matr"><thead><tr>${h.map((x, i) => html`<th scope="col">${i ? raw(esc(x).replace('Servant ', '<span>Servant </span>').replace('Comandant', 'C<span>omandant</span>')) : x || html`<span class="sr">Ce anume</span>`}</th>`)}</tr></thead><tbody>${r.map(l => html`<tr><th scope="row">${l[0]}</th>${l.slice(1).map(v => html`<td>${cel(v)}</td>`)}</tr>`)}</tbody></table><p class="matr__l">${cel('da')} ia mereu ${cel('la nevoie')} la nevoie</p></div>`
  : html`<table class="tbl ${h.length < 3 || (h.length < 5 && r.every(l => l.every(v => v.length < 46))) ? 'tbl--mic' : 'tbl--stack'}"><thead><tr>${h.map(x => html`<th scope="col">${x || html`<span class="sr">Ce anume</span>`}</th>`)}</tr></thead><tbody>${r.map(l => html`<tr><th scope="row">${rich(l[0])}</th>${l.slice(1).map((v, i) => html`<td data-l="${h[i + 1]}">${rich(v)}</td>`)}</tr>`)}</tbody></table>`);
const nota = (k, ic, t) => html`<div class="note ${k}">${icon(ic)}<p>${rich(t)}</p></div>`;
export function bloc(b) {
  if (typeof b === 'string') return html`<p>${rich(b)}</p>`;
  if (b.h) return html`<h2 class="gh2">${b.h}</h2>`;
  if (b.l) return html`<ul class="dots">${b.l.map(x => html`<li>${rich(x)}</li>`)}</ul>`;
  if (b.n) return html`<ol class="steps">${b.n.map(x => html`<li>${rich(x)}</li>`)}</ol>`;
  if (b.tab) return tabel(b.tab);
  if (b.fig) return fig(b.fig);
  if (b.stop) return nota('note--stop', 'hand-stop', b.stop);
  if (b.info) return nota('note--info', 'info-circle', b.info);
  if (b.nota) return nota('', 'alert-triangle', b.nota);
  return '';
}

export default function (el, ctx) {
  const id = ctx.page.id.split('/')[1], G = GHIDURI[id];
  const citit = () => store.get('citit', {});
  const lista = cur => html`<ol class="caps">${G.cap.map((c, i) => html`<li><a class="cap" href="#/ghid/${id}/${c.id}" ${c.id === cur ? html`aria-current="page"` : ''}><b>${i + 1}</b><span><strong>${c.t}</strong><small>${c.s}</small></span>${citit()[`${id}/${c.id}`] ? html`<em>${icon('check')}<span class="sr">citit</span></em>` : icon('chevron-right')}</a></li>`)}</ol>`;
  const cuprins = () => {
    const n = G.cap.filter(c => citit()[`${id}/${c.id}`]).length;
    put(el, html`<header class="band"><div><h1>${G.t}</h1><p>${G.d}</p></div>${desen(G.art, 'band__art')}</header><div class="wrap wrap--read">${lista()}<div class="btnrow"><a class="btn btn--tone" href="#/teste/${id}">${icon('list-check')}Testează-te din acest ghid</a></div>${n > 0 && html`<p class="muted">Ai citit ${n} din ${G.cap.length} capitole.</p>`}</div>`);
  };
  const capitol = k => {
    const i = G.cap.findIndex(c => c.id === k), c = G.cap[i]; if (!c) { cuprins(); return; }
    const p = G.cap[i - 1], n = G.cap[i + 1], go = c.b.filter(b => b.go).flatMap(b => b.go);
    put(el, html`<div class="citire"><article class="wrap"><header><p class="gsus"><a href="#/ghid/${id}">${G.t}</a>, capitolul ${i + 1} din ${G.cap.length}</p><h1>${c.t}</h1></header><div class="text">${c.b.filter(b => !b.go).map(bloc)}</div>
      ${go.length > 0 && html`<nav class="mers" aria-label="Unelte legate de capitol"><h2 class="mini">Pune în practică</h2><div class="btnrow">${go.map(([t, h]) => html`<a class="btn btn--line" href="#/${h}">${t}${icon('arrow-right')}</a>`)}</div></nav>`}
      <nav class="pn" aria-label="Capitole vecine">${p ? html`<a href="#/ghid/${id}/${p.id}">${icon('arrow-left')}<span><small>Înapoi</small>${p.t}</span></a>` : html`<span></span>`}${n ? html`<a class="pn__n" href="#/ghid/${id}/${n.id}"><span><small>Urmează</small>${n.t}</span>${icon('arrow-right')}</a>` : html`<a class="pn__n" href="#/teste/${id}"><span><small>Ai terminat ghidul</small>Testează-te</span>${icon('arrow-right')}</a>`}</nav>
      <button type="button" class="textbtn noprint" data-sh>${icon('share')}Trimite capitolul unui coleg</button><span id="fin"></span></article><aside class="cuprins noprint" aria-label="Cuprins">${lista(k)}</aside></div>`);
    $('[data-sh]', el).onclick = () => share({ title: `${G.t}: ${c.t}`, text: `${G.t}: ${c.t}`, url: location.href });
    io?.disconnect(); io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { const r = citit(); r[`${id}/${k}`] = Date.now(); store.set('citit', r); io.disconnect(); } }); io.observe($('#fin', el));
  };
  let io; const route = s => { if (s) capitol(s); else cuprins(); };
  route(ctx.sub); return { route: s => { route(s); scrollTo(0, 0); }, off: () => io?.disconnect() };
}

