import { html, put, $, $$, icon, on } from '../lib/dom.js';
import { store } from '../lib/store.js';
import { cate, shuffle } from '../lib/fmt.js';
import { good, bad } from '../lib/sound.js';
import { SETURI, INTREBARI, cheie } from '../content/intrebari.js';

const toate = Object.entries(INTREBARI).flatMap(([g, l]) => l.map(([q, a, x, e, c]) => ({ g, q, a, x, e, c, k: cheie(q) })));
const gresite = () => store.get('gresite', {});

export default function (el, ctx) {
  let S = null; // seria în curs
  const meniu = () => {
    S = null; const st = store.get('teste', {}), G = toate.filter(q => gresite()[q.k]);
    put(el, html`<header class="band band--slim"><div><h1>Teste</h1><p>Afli imediat răspunsul și de ce. Ce greșești se întoarce până înveți.</p></div></header>
      <div class="wrap wrap--read"><div class="btnrow btnrow--fill"><a class="btn btn--tone btn--big" href="#/teste/toate">${icon('list-check')}20 de întrebări amestecate</a>${G.length > 0 && html`<a class="btn btn--line btn--big" href="#/teste/greseli">${icon('refresh')}Reia ${cate(G.length, 'greșeala mea', 'greșeli de-ale mele')}</a>`}</div>
      <section><h2 class="mini">Pe capitole</h2><ul class="rows">${Object.entries(SETURI).map(([g, s]) => html`<li><a class="row" data-tone="${s.tone}" href="#/teste/${g}"><span class="row__ic">${icon(s.ic)}</span><span class="row__t"><b>${s.t}</b><span>${cate(INTREBARI[g].length, 'o întrebare', 'întrebări')}</span></span>${st[g]?.best != null && html`<span class="row__m">${st[g].best} din ${INTREBARI[g].length}</span>`}${icon('chevron-right')}</a></li>`)}</ul></section></div>`);
  };
  const porneste = k => {
    let l; if (k === 'toate') l = shuffle(toate).slice(0, 20); else if (k === 'greseli') l = shuffle(toate.filter(q => gresite()[q.k])).slice(0, 20); else l = shuffle(toate.filter(q => q.g === k));
    if (!l.length) { put(el, html`<div class="wrap wrap--read"><h1>Nicio greșeală de reluat</h1><p>Întrebările la care greșești apar aici și ies din listă după două răspunsuri corecte.</p><a class="btn" href="#/teste">Alege un test</a></div>`); return; }
    S = { k, l: l.map(q => ({ ...q, o: shuffle([q.a, ...q.x]) })), i: 0, ok: 0, bune: 0, gr: [] }; intrebare();
  };
  const titlu = () => ({ toate: 'Amestecate', greseli: 'Greșelile mele' }[S.k] || SETURI[S.k].t);
  const intrebare = () => {
    const q = S.l[S.i];
    put(el, html`<div class="wrap wrap--read test" data-tone="${SETURI[q.g].tone}"><div class="test__h"><p><b>${titlu()}</b> ${S.i + 1} din ${S.l.length}</p><a class="iconbtn" href="#/teste" aria-label="Închide testul">${icon('x')}</a><div class="prog" aria-hidden="true"><i style="width:${100 * S.i / S.l.length}%"></i></div></div>
      <h1 class="test__q">${q.q}</h1><div class="opts">${q.o.map((o, i) => html`<button type="button" class="opt" data-o="${i}"><b>${'ABCD'[i]}</b><span>${o}</span></button>`)}</div><div id="ex" aria-live="polite"></div></div>`);
  };
  const raspunde = i => {
    const q = S.l[S.i]; if (q.r != null) return; q.r = i; const o = q.o[i], bun = o === q.a, G = gresite();
    if (bun) { S.ok++; good(); if (G[q.k]) { G[q.k].ok++; if (G[q.k].ok >= 2) delete G[q.k]; } } else { S.gr.push(q); bad(); G[q.k] = { ok: 0 }; }
    store.set('gresite', G); const st = store.get('teste', {}), z = (st[q.g] ||= {}); z.n = (z.n || 0) + 1; if (bun) z.ok = (z.ok || 0) + 1; store.set('teste', st);
    $$('.opt', el).forEach((b, j) => { b.disabled = true; b.classList.add(q.o[j] === q.a ? 'is-ok' : j === i ? 'is-nu' : 'is-off'); if (q.o[j] === q.a) $('b', b).innerHTML = icon('check'); else if (j === i) $('b', b).innerHTML = icon('x'); });
    $('.prog i', el).style.width = 100 * (S.i + 1) / S.l.length + '%';
    put($('#ex', el), html`<div class="note ${bun ? 'note--ok' : ''}">${icon(bun ? 'check' : 'info-circle')}<div><p><b>${bun ? 'Corect.' : `Corect era: ${q.a}.`}</b> ${q.e}</p><p><a href="#/${q.c}">Vezi în ghid</a></p></div></div><button type="button" class="btn btn--big btn--wide" data-next>${S.i + 1 < S.l.length ? 'Următoarea' : 'Vezi rezultatul'}${icon('arrow-right')}</button>`);
    const n = $('[data-next]', el); n.focus({ preventScroll: true }); if (n.getBoundingClientRect().bottom > innerHeight - 70) n.scrollIntoView({ block: 'end', behavior: 'smooth' });
  };
  const gata = () => {
    const n = S.l.length, p = S.ok / n; if (SETURI[S.k]) { const st = store.get('teste', {}); st[S.k] = { ...st[S.k], best: Math.max(st[S.k]?.best || 0, S.ok) }; store.set('teste', st); }
    put(el, html`<div class="wrap wrap--read"><div><p class="muted">${titlu()}</p><h1>${S.ok} din ${n}</h1></div><p class="lead">${p === 1 ? 'Toate corecte.' : p >= .8 ? 'Bine. Mai citește o dată ce ai greșit.' : p >= .5 ? 'Jumătate din drum. Recitește capitolele de mai jos, apoi reia.' : 'Ia ghidul de la început, apoi încearcă din nou.'}</p>
      ${S.gr.length > 0 && html`<section class="sheet"><h2>Ce ai greșit</h2><ul class="gresit">${S.gr.map(q => html`<li><b>${q.q}</b><p>${q.a}. ${q.e} <a href="#/${q.c}">Vezi în ghid</a></p></li>`)}</ul></section>`}
      <div class="btnrow btnrow--fill"><button type="button" class="btn btn--big" data-iar>${icon('refresh')}Reia testul</button>${S.gr.length > 0 && html`<button type="button" class="btn btn--line btn--big" data-gr>Doar ce am greșit</button>`}<a class="btn btn--line btn--big" href="#/teste">Alt test</a></div></div>`); scrollTo(0, 0);
  };
  on(el, 'click', '[data-o]', (e, b) => raspunde(+b.dataset.o));
  on(el, 'click', '[data-next]', () => { S.i++; if (S.i < S.l.length) { intrebare(); scrollTo(0, 0); } else gata(); });
  on(el, 'click', '[data-iar]', () => { porneste(S.k); scrollTo(0, 0); });
  on(el, 'click', '[data-gr]', () => { S = { ...S, l: shuffle(S.gr).map(q => ({ ...q, r: null, o: shuffle([q.a, ...q.x]) })), i: 0, ok: 0, gr: [], k: 'greseli' }; intrebare(); scrollTo(0, 0); });
  const taste = e => { if (!S || S.i >= S.l.length || e.ctrlKey || e.metaKey || e.altKey) return; const i = '1234'.indexOf(e.key) >= 0 ? '1234'.indexOf(e.key) : 'abcd'.indexOf(e.key.toLowerCase()); if (i >= 0 && S.l[S.i]?.r == null) raspunde(i); };
  addEventListener('keydown', taste);
  const route = s => { if (s === 'toate' || s === 'greseli' || SETURI[s]) porneste(s); else meniu(); };
  route(ctx.sub); return { route: s => { route(s); scrollTo(0, 0); }, off: () => removeEventListener('keydown', taste) };
}
