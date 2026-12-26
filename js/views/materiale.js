import { html, put, $, $$, icon, on, plain } from '../lib/dom.js';
import { store } from '../lib/store.js';
import { shuffle } from '../lib/fmt.js';
import { good, bad } from '../lib/sound.js';
import { toast } from '../lib/ui.js';
import { MATERIALE, ACCESORII, GRUPE_M } from '../content/materiale.js';

const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const COMP = { CAB: 'Cabină', S1: 'Stânga, S1', S2: 'Stânga, S2', S3: 'Stânga, S3', D1: 'Dreapta, D1', D2: 'Dreapta, D2', D3: 'Dreapta, D3', P: 'Spate', T: 'Acoperiș' };
const UNDE = { furtB: 'D1', furtC: 'D1', tevC: 'D2', chei: 'D2', abc: 'D2', red: 'D2', spum: 'D3', fese: 'D3', tub: 'T', gen: 'S1', proi: 'S1', tamb: 'S1', mdb: 'S1', benz: 'S1', pene: 'S2', geam: 'S2', cent: 'S2', scul: 'S3', g5: 'S3', elec: 'S3', con: 'S3', but: 'CAB', rad: 'CAB', gaz: 'CAB', lan: 'CAB', hal: 'CAB', med: 'CAB', corz: 'D3', scf: 'T', can: 'T', lop: 'T' };
export const poza = (id, lazy = true) => html`<img class="poza" src="img/obiecte/${id}.webp" width="400" height="300" alt="" ${lazy ? html`loading="lazy"` : ''}>`;
const bilete = m => (m.bil || '').split(',').flatMap(x => { const [a, b] = x.split('–').map(Number); return b ? Array.from({ length: b - a + 1 }, (_, i) => a + i) : a ? [a] : []; });
const incarca = () => Promise.all([import('../lib/platou.js'), import('../lib/vitrina.js'), import('../lib/modele3d.js')]).then(([a, b, c]) => ({ platou: a.platou, vitrina: b.vitrina, model: c.model }));

export default function (el, ctx) {
  let V = null; const inchide = () => { V?.(); V = null; };

  /* ---------- lista ---------- */
  const lista = () => {
    const card = m => html`<li><a href="#/materiale/${m.id}">${poza(m.id)}<span><b>${m.t}</b><span>${m.scurt || m.d}</span></span></a></li>`;
    put(el, html`<header class="band band--slim" data-tone="ink"><div><h1>Materiale și accesorii</h1><p>Le rotești, le desfaci în piese și vezi cum lucrează.</p></div></header>
      <div class="wrap"><div class="matsus"><label class="find">${icon('search')}<input class="inp" type="search" placeholder="Nume sau numărul biletului" aria-label="Caută după nume sau după numărul biletului" autocomplete="off"></label><a class="btn btn--line" href="#/materiale/joc">${icon('target')}Joacă: arată piesa</a></div>
      <div id="tot">${GRUPE_M.map(([g, t]) => html`<section class="matgr"><h2 class="mini">${t}</h2><ul class="obiecte">${MATERIALE.filter(m => m.g === g).map(card)}</ul></section>`)}
      <section class="matgr"><h2 class="mini">Accesorii</h2><ul class="obiecte obiecte--s">${ACCESORII.map(card)}</ul></section></div><div id="gasite" hidden></div></div>`);
    const inp = $('.find input', el); inp.oninput = () => {
      const q = plain(inp.value), n = /^\d+$/.test(q) ? +q : 0, r = !q ? [] : n ? MATERIALE.filter(m => bilete(m).includes(n)) : [...MATERIALE, ...ACCESORII].filter(m => q.split(' ').every(w => plain([m.t, m.scurt, m.d, ...(m.piese || []).map(p => p[0])].join(' ')).includes(w)));
      $('#tot', el).hidden = Boolean(q); const g = $('#gasite', el); g.hidden = !q; if (q) put(g, r.length ? html`<h2 class="mini">${n ? `Biletul ${n}` : 'Rezultate'}</h2><ul class="obiecte">${r.map(card)}</ul>` : html`<p class="muted">${n ? `Niciun material la biletul ${n}.` : 'Nimic cu acest nume.'} Caută numele uneltei sau al unei piese.</p>`);
    };
  };

  /* ---------- fișa ---------- */
  const fisa = m => {
    const mare = Boolean(m.piese), loc = m.loc || UNDE[m.id], L = mare ? MATERIALE : ACCESORII, urm = L[(L.indexOf(m) + 1) % L.length], ex = m.bil && bilete(m).length; let viu = true, pl = null, O = null, D = null, sel = -1, joc = null; const offs = [];
    const sec = (t, l) => l && html`<section><h2>${t}</h2><ol class="steps">${l.map(x => html`<li>${x}</li>`)}</ol></section>`;
    put(el, html`<div class="nod mat" data-tone="ink"><header class="nod__h"><a class="textbtn" href="#/materiale">${icon('arrow-left')}Toate materialele</a><h1>${m.t}</h1></header>
      <div class="nod__p"><div class="nod__c" id="pl"><div class="load"><i></i></div></div></div>
      <div class="nod__t">${m.ce ? html`<p class="nod__f">${m.ce}</p>` : html`<p class="nod__f">${m.d}</p><div class="note note--info">${icon('info-circle')}<p>${m.r}</p></div>`}
        ${mare && html`<div class="nod__pas"><div id="piese"><ol class="nod__l">${m.piese.map(([t, d], i) => html`<li><button type="button" data-p="${i}" aria-pressed="false"><b>${i + 1}</b><span><strong>${t}</strong> ${d}</span></button></li>`)}</ol></div>
          <div id="demo" class="demo" hidden><p class="demo__s" aria-live="polite"></p><div class="demo__r"><button type="button" class="iconbtn" data-merge aria-label="Pornește sau oprește"></button><input type="range" min="0" max="1000" value="0" aria-label="Derulează demonstrația"></div></div>
          <div id="joc" class="demo" hidden></div>
          <div class="nod__b mat__b"><button type="button" class="btn" data-desfa disabled></button>${m.act && html`<button type="button" class="btn btn--line" data-demo disabled></button>`}</div></div>`}
        ${sec(m.inainte && m.id === 'arac' ? 'Verificarea înainte de folosire' : 'Pregătirea', m.inainte)}${sec('La lucru', m.lucru)}${m.stop && html`<div class="note note--stop">${icon('alert-triangle')}<p>${m.stop}</p></div>`}${m.dupa && html`<section><h2>După folosire</h2><ul class="dots">${m.dupa.map(x => html`<li>${x}</li>`)}</ul></section>`}
        <dl class="fapte">${loc && html`<div><dt>Loc obișnuit în mașină</dt><dd><a href="#/autospeciala/${loc}?c=${m.id}">${COMP[loc]}</a></dd></div>`}${ex && html`<div><dt>${ex > 1 ? 'Biletele de examen' : 'Biletul de examen'}</dt><dd>${m.bil}</dd></div>`}${m.cine && html`<div><dt>Se cere la</dt><dd>${m.cine}</dd></div>`}</dl>
        ${mare && html`<button type="button" class="btn btn--line btn--big btn--wide" data-joc disabled>${icon('target')}Arată piesele pe model</button>`}${m.leg && html`<a class="textbtn" href="#/${m.leg[0]}">${m.leg[1]}${icon('chevron-right')}</a>`}
        <a class="row nod__u" href="#/materiale/${urm.id}"><span class="row__t"><span>${mare ? 'Următorul material' : 'Următorul accesoriu'}</span><b>${urm.t}</b></span>${icon('chevron-right')}</a></div></div>`);

    const [az = .55, inc = .3] = m.v || (m.id === 'arac' ? [2.5, .16] : []); let pini = [];
    const cadru = (k, i = -1, ms = 600) => { if (!O) return; const c = k > .5 ? O.C1 : O.C0, R = k > .5 ? O.R1 : O.R0, t = c.clone(); let d = O.dist(R); if (i >= 0) { t.lerp(O.punct(i), .5); d *= .82; } pl.du({ tinta: t.toArray(), dist: d }, ms); };
    const but = () => { if (!mare) return; const b = $('[data-desfa]', el), d = $('[data-demo]', el), in3 = Boolean(D); put(b, in3 || joc ? html`${icon('arrow-back-up')}Înapoi la piese` : O?.k > .5 ? html`${icon('arrows-move')}Strânge la loc` : html`${icon('arrows-move')}Desfă în piese`); if (d) { d.hidden = in3 || Boolean(joc); put(d, html`${icon('player-play')}Cum lucrează`); } $('.mat__b', el).classList.toggle('is-un', in3 || Boolean(joc) || !d); $('#piese', el).hidden = in3 || Boolean(joc); $('#demo', el).hidden = !in3; $('#joc', el).hidden = !joc; };
    // desface sau strânge modelul, lin
    const desfa = (k, gata) => { const a = O.k; let t = 0; cadru(k); if (calm()) { O.desfa(k); gata?.(); but(); return; } pl.anim(dt => { t = Math.min(1, t + dt / .75); const e = t < .5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2; O.desfa(a + (k - a) * e); if (t >= 1) { but(); gata?.(); return false; } }); };
    const alege = i => { sel = i === sel ? -1 : i; $$('[data-p]', el).forEach((b, j) => b.setAttribute('aria-pressed', j === sel ? 'true' : 'false')); pini.forEach((p, j) => p.el.classList.toggle('is-ales', j === sel)); if (!O) return; O.alege(sel); cadru(O.k, sel); const l = $('.nod__l', el), b = $(`[data-p="${sel}"]`, el); if (b && l.scrollWidth > l.clientWidth + 4) l.scrollTo({ left: b.parentElement.offsetLeft - 16, behavior: calm() ? 'auto' : 'smooth' }); };
    const vezi = v => pini.forEach(p => { p.viz = v; }); const piesa = e => { const h = pl.loveste(e, O.g).find(x => x.object.isMesh && O.g[x.object.userData.i]?.visible); return h ? h.object.userData.i : -1; };

    /* demonstrația */
    const demoOff = () => { if (!D) return; pl.anim(null); D.f.off?.(); D.G.traverse(x => { x.geometry?.dispose(); [x.material].flat().forEach(y => y?.dispose?.()); x.dispose?.(); }); D.G.removeFromParent(); O.g.forEach(g => { g.visible = true; }); D = null; O.repaus(); O.desfa(0); };
    const demo = async () => {
      const { DEMO } = await import('../lib/demo.js'); if (!viu || !O) return; const d = DEMO[m.id], G = new pl.T.Group(); alegeOff(); O.desfa(0); vezi(false); pl.scena.add(G); D = { G, f: null, t: 0, merge: true }; D.f = d.fa(O, G, pl); G.traverse(x => { if (x.isMesh && !x.isInstancedMesh && !x.material.transparent) x.castShadow = x.receiveShadow = true; });
      const v = d.v; pl.du(v ? { az: v.az, inc: v.inc, tinta: v.c, dist: O.dist(v.R) } : { tinta: O.C0.toArray(), dist: O.dist(O.R0) }, 700); const s = $('.demo__s', el), r = $('#demo input', el), b = $('[data-merge]', el); let txt = '', stare = ''; but();
      const arata = () => { const x = d.txt.findLast(q => q[0] <= D.t)[1]; if (x !== txt) s.textContent = txt = x; const st = D.merge ? 'pause' : D.t >= 1 ? 'nou' : 'play'; if (st !== stare) { stare = st; put(b, icon(st === 'pause' ? 'player-pause' : st === 'nou' ? 'refresh' : 'player-play')); } };
      const pas = dt => { if (!D) return false; if (D.merge) { D.t = Math.min(1, D.t + dt / d.s); r.value = D.t * 1000; if (D.t >= 1) D.merge = false; } D.f(D.t, dt); arata(); };
      r.oninput = () => { D.merge = false; D.t = r.value / 1000; arata(); }; b.onclick = () => { if (D.t >= 1) D.t = 0; D.merge = !D.merge; arata(); }; D.pas = pas; pas(0); pl.anim(pas); s.scrollIntoView?.({ block: 'nearest' });
    };
    const alegeOff = () => { if (sel >= 0) alege(sel); };

    /* arată piesele */
    const start = () => { demoOff(); alegeOff(); vezi(false); joc = { l: shuffle(m.piese.map((_, i) => i)), i: 0, g: 0, bun: 0 }; if (O.k < .5) desfa(1); but(); intreb(); $('#joc', el).scrollIntoView({ block: 'nearest', behavior: 'smooth' }); };
    const intreb = () => { const j = $('#joc', el); if (joc.i >= joc.l.length) { put(j, html`<p class="demo__s"><b>${joc.bun} din ${joc.l.length} din prima.</b> ${joc.bun === joc.l.length ? 'Le știi pe toate.' : 'Mai uită-te o dată la piesele greșite.'}</p><button type="button" class="btn btn--line" data-joc>${icon('refresh')}Încă o dată</button>`); good(); return; } joc.g = 0; put(j, html`<p class="demo__s"><span class="muted">${joc.i + 1} din ${joc.l.length}</span><br>Atinge pe model: <b>${m.piese[joc.l[joc.i]][0]}</b></p>`); };
    const atins = e => { const i = piesa(e); if (!joc || joc.i >= joc.l.length || joc.pauza) { if (!D && !joc && mare) { if (i >= 0) alege(i); else alegeOff(); } return; } if (i < 0) return; if (i === joc.l[joc.i]) { if (!joc.g) joc.bun++; joc.i++; good(); O.alege(i); joc.pauza = true; setTimeout(() => { if (!viu || !joc) return; joc.pauza = false; O.alege(-1); intreb(); }, 850); } else { joc.g++; bad(); toast(`Aceea este: ${m.piese[i][0]}`); } };
    const jocOff = () => { joc = null; O.alege(-1); };

    offs.push(on(el, 'click', '[data-p]', (e, b) => alege(+b.dataset.p)), on(el, 'click', '[data-pin]', (e, b) => alege(+b.dataset.pin)), on(el, 'click', '[data-desfa]', () => { if (D || joc) { demoOff(); if (joc) jocOff(); vezi(true); cadru(O.k); but(); return; } desfa(O.k > .5 ? 0 : 1); }), on(el, 'click', '[data-demo]', demo), on(el, 'click', '[data-joc]', start)); but();
    (async () => {
      try {
        const { platou, vitrina, model } = await incarca(); if (!viu) return; const c = $('#pl', el); c.replaceChildren(); pl = platou(c, { az, inc, min: .15, max: 40, umbre: true, unghi: 27, latime: 1, incMin: -.15, nume: `${m.t}, model 3D`, atins }); if (!pl) { $$('.mat__b, [data-joc]', el).forEach(x => { x.hidden = true; }); return; }
        O = vitrina(pl, model(m.id)); const v = { az, inc, dist: O.dist(O.R0), tinta: O.C0.toArray() }; pl.v.min = O.R0 * .9; pl.v.max = O.R1 * 9; pl.pune(v); pl.acasa(v); if (mare) pini = m.piese.map(([t], i) => { const p = pl.eticheta(String(i + 1), () => O.punct(i), { cls: 'pin', ay: '-100%', tag: 'button' }); p.el.dataset.pin = i; p.el.setAttribute('aria-label', t); return p; });
        const f = document.createElement('p'); f.className = 'pl__f'; f.textContent = 'Trage ca să rotești'; c.append(f); pl.c.addEventListener('pointerdown', () => f.remove(), { once: true }); $$('[data-desfa], [data-demo], [data-joc]', el).forEach(b => { b.disabled = false; }); but();
      } catch (e) { console.error(e); put($('#pl', el), html`<div class="pl__fara">${poza(m.id, false)}<p>Modelul 3D nu s-a putut încărca. Fișa rămâne valabilă.</p></div>`); }
    })();
    V = () => { viu = false; offs.forEach(f => f()); if (D) { D.f.off?.(); D = null; } pl?.off(); };
  };

  /* ---------- jocul „Arată piesa” ---------- */
  const joaca = () => {
    let viu = true, pl = null, O = null, q = null, n = 0, bun = 0, gata = false, M = null; const N = 10, rec = () => store.get('rec-piese', 0);
    // șase întrebări „atinge piesa” și patru „cum se numește”
    const set = () => shuffle([...shuffle(MATERIALE).slice(0, 6).map(m => { const i = Math.floor(Math.random() * m.piese.length); return { m, i }; }), ...shuffle([...ACCESORII, ...MATERIALE]).slice(0, 4).map(m => ({ m, v: shuffle([m, ...shuffle((ACCESORII.includes(m) ? ACCESORII : MATERIALE).filter(x => x !== m)).slice(0, 3)]) }))]);
    let L = set();
    put(el, html`<div class="nod mat"><header class="nod__h"><a class="textbtn" href="#/materiale">${icon('arrow-left')}Toate materialele</a><h1>Arată piesa</h1></header><div class="nod__p"><div class="nod__c" id="pl"><div class="load"><i></i></div></div></div><div class="nod__t"><div class="nod__pas"><div class="demo" id="q"></div></div></div></div>`);
    const intreb = () => {
      const b = $('#q', el); gata = false; if (n >= N) { const r = bun > rec(); if (r) store.set('rec-piese', bun); (bun > 6 ? good : bad)(); put(b, html`<h2>${bun} din ${N}</h2><p>${r ? 'Cel mai bun rezultat al tău.' : `Cel mai bun rezultat: ${rec()} din ${N}.`} Piesele greșite le găsești explicate în fișe.</p><div class="btnrow btnrow--fill"><button type="button" class="btn" data-nou>${icon('refresh')}Încă 10</button><a class="btn btn--line" href="#/materiale">Fișele</a></div>`); return; }
      q = L[n]; O?.scoate(); O = M.vitrina(pl, M.model(q.m.id)); const e = q.v ? 0 : 1, [az = .55, inc = .3] = q.m.v || []; O.desfa(e); pl.v.min = O.R0 * .9; pl.v.max = O.R1 * 9; const v = { az, inc, dist: O.dist(e ? O.R1 : O.R0), tinta: (e ? O.C1 : O.C0).toArray() }; pl.pune(v); pl.acasa(v);
      put(b, html`<p class="demo__s"><span class="muted">${n + 1} din ${N}${bun ? `, ${bun} bune` : ''}</span><br>${q.v ? html`<b>Cum se numește?</b>` : html`Atinge pe model: <b>${q.m.piese[q.i][0]}</b>`}</p>${q.v ? html`<div class="opt">${q.v.map(x => html`<button type="button" class="btn btn--line" data-o="${x.id}">${x.t}</button>`)}</div>` : html`<p class="muted">Din: ${q.m.t}</p>`}`);
    };
    const raspuns = (ok, dat) => { gata = true; if (ok) { bun++; good(); } else bad(); const b = $('#q', el); if (!q.v) O.alege(q.i); $$('[data-o]', b).forEach(x => { x.disabled = true; if (x.dataset.o === q.m.id) x.classList.add('is-bun'); else if (x.dataset.o === dat) x.classList.add('is-rau'); }); const p = document.createElement('div'); p.className = 'btnrow'; put(p, html`<p class="demo__e"><b>${ok ? 'Corect.' : q.v ? `Este: ${q.m.t}.` : `Piesa căutată este cea rămasă în față. Ai atins: ${q.m.piese[dat][0]}.`}</b> ${q.v ? q.m.d || q.m.ce : q.m.piese[q.i][1]}</p><button type="button" class="btn btn--wide" data-urm>${n + 1 < N ? 'Următoarea' : 'Rezultatul'}${icon('arrow-right')}</button>`); b.append(p); n++; $('[data-urm]', b).focus({ preventScroll: true }); p.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); };
    const offs = [on(el, 'click', '[data-o]', (e, b) => { if (!gata) raspuns(b.dataset.o === q.m.id, b.dataset.o); }), on(el, 'click', '[data-urm]', () => { intreb(); scrollTo({ top: 0 }); }), on(el, 'click', '[data-nou]', () => { n = bun = 0; L = set(); intreb(); })];
    (async () => { try { M = await incarca(); if (!viu) return; const c = $('#pl', el); c.replaceChildren(); pl = M.platou(c, { min: .1, max: 40, umbre: true, unghi: 27, latime: 1, incMin: -.15, nume: 'Obiectul din întrebare', atins: e => { if (gata || !q || q.v) return; const h = pl.loveste(e, O.g)[0]; if (h) raspuns(h.object.userData.i === q.i, h.object.userData.i); } }); if (pl) intreb(); else put($('#q', el), html`<p>Jocul are nevoie de modele 3D. Încearcă <a href="#/teste/autospeciala">testul cu întrebări</a>.</p>`); } catch (e) { console.error(e); put($('#q', el), html`<p>Modelele nu s-au putut încărca. Verifică internetul și încearcă din nou.</p>`); } })();
    V = () => { viu = false; offs.forEach(f => f()); pl?.off(); };
  };

  const route = s => { inchide(); const m = MATERIALE.find(x => x.id === s) || ACCESORII.find(x => x.id === s); if (s === 'joc') joaca(); else if (m) fisa(m); else lista(); };
  route(ctx.sub); return { route: s => { route(s); scrollTo(0, 0); }, off: inchide };
}
