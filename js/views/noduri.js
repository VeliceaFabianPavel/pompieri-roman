import { html, put, $, $$, icon, on, raw } from '../lib/dom.js';
import { store } from '../lib/store.js';
import { nr } from '../lib/fmt.js';
import { tick, toast } from '../lib/ui.js';
import { good } from '../lib/sound.js';
import { NODURI, GRUPE } from '../content/noduri.js';
import { schita } from '../lib/schita.js';

let baza = null; const formele = async () => (baza ||= await (await fetch('data/noduri.json')).json());

const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

export default function (el, ctx) {
  let V = null; const inchide = () => { V?.off(); V = null; };
  const lista = async () => {
    put(el, html`<header class="band band--slim" data-tone="ink"><div><h1>Noduri</h1><p>Unsprezece noduri, pas cu pas. Le rotești cu degetul, ca să vezi pe unde trece coarda.</p></div></header>
      <div class="wrap"><div class="nodgr">${GRUPE.map(([g, t]) => html`<section><h2 class="mini">${t}</h2><ul class="noduri">${NODURI.filter(n => n.g === g).map(n => html`<li><a href="#/noduri/${n.id}"><span class="noduri__s" data-s="${n.id}"></span><span><b>${n.t}</b><span>${n.scurt}</span></span></a></li>`)}</ul></section>`)}</div>
      <section class="sheet"><h2>Reguli pentru orice nod</h2><ul class="dots"><li>Orice nod slăbește coarda. În teste rămâne, de obicei, între 55 și 80 % din rezistența ei.</li><li>Aranjează firele, strânge-le pe rând, apoi mai verifică o dată. Un nod dezordonat ține mai puțin și se desface greu.</li><li>Verifică și nodul colegului, cu mâna, nu doar cu ochii.</li><li>Pagina te ajută să exersezi. Lucrul la înălțime se învață cu instructor și cu echipament verificat.</li></ul><p><a href="#/teste/noduri">Testează-te cu 10 întrebări</a></p></section></div>`);
    try { const F = await formele(); $$('[data-s]', el).forEach(s => put(s, schita(F[s.dataset.s], s.dataset.s))); } catch { /* rămân doar textele */ }
  };

  const nod = id => {
    const n = NODURI.find(x => x.id === id), k = NODURI.indexOf(n), urm = NODURI[(k + 1) % NODURI.length]; let p = 0, viu = true, pl = null, N = null, D = null, mers = false, privit = false, ceas = null; const offs = [];
    const best = () => store.get('rec-noduri', {})[id];
    put(el, html`<div class="nod"><header class="nod__h"><a class="textbtn" href="#/noduri">${icon('arrow-left')}Toate nodurile</a><h1>${n.t}</h1></header><div class="nod__p"><div class="nod__c" id="pl"><div class="load"><i></i></div></div><p class="nod__leg" id="leg" hidden></p></div>
      <div class="nod__t"><p class="nod__f">${n.folos}</p>
        <div class="nod__pas"><ol class="nod__l">${n.pasi.map((t, i) => html`<li><button type="button" data-p="${i}"><b>${i + 1}</b><span>${t}</span></button></li>`)}</ol>
          <div class="nod__b"><button type="button" class="btn btn--line" data-m="-1" aria-label="Pasul anterior">${icon('arrow-left')}</button><button type="button" class="btn" data-m="1"></button><button type="button" class="btn btn--line" data-tot></button></div></div>
        <section><h2>Verifică înainte să-l încarci</h2><ul class="ver">${n.verifica.map(v => html`<li>${icon('check')}<span>${v}</span></li>`)}</ul></section>
        ${n.gresit && html`<div class="note">${icon('alert-triangle')}<p>${n.gresit}</p></div>`}${n.plus && html`<section><h2>${n.plus[0]}</h2><p>${n.plus[1]}</p></section>`}
        <section class="nod__x"><h2>Exersează cu coarda în mână</h2><p id="tx"></p><button type="button" class="btn btn--line btn--big btn--wide" data-crono>${icon('stopwatch')}<span>Pornește cronometrul</span></button></section>
        <a class="row nod__u" href="#/noduri/${urm.id}"><span class="row__t"><span>Următorul nod</span><b>${urm.t}</b></span>${icon('chevron-right')}</a></div></div>`);
    const txt = () => put($('#tx', el), best() ? html`Cel mai bun timp al tău: <b>${nr(best(), 1)} s</b>.` : html`Pune coarda pe masă, pornește cronometrul, leagă nodul și oprește-l când e verificat.`); txt();
    const cam = i => { const D0 = D.pasi[i], strans = D0[1] >= D.stari.length - 1, [az, inc, dist, tinta] = n.cam[strans ? 1 : 0]; return { az, inc, dist, tinta }; };
    const semn = () => { $$('[data-p]', el).forEach((b, i) => { b.setAttribute('aria-current', i === p ? 'step' : 'false'); b.parentElement.classList.toggle('is-gata', i < p); }); $('[data-m="-1"]', el).disabled = p === 0; const u = $('[data-m="1"]', el), ult = p === n.pasi.length - 1; put(u, ult ? html`${icon('refresh')}De la început` : html`Pasul următor${icon('arrow-right')}`); const t = $('[data-tot]', el); put(t, mers ? html`${icon('player-pause')}<span>Oprește</span>` : html`${icon('player-play')}<span>Redă tot</span>`); t.setAttribute('aria-label', mers ? 'Oprește' : 'Redă toți pașii'); const l = $('.nod__l', el), b = $(`[data-p="${p}"]`, el); if (l.scrollWidth > l.clientWidth + 4) l.scrollTo({ left: b.parentElement.offsetLeft - 16, behavior: calm() ? 'auto' : 'smooth' }); };
    // un pas: starea și cât se vede din coardă trec lin de la început la sfârșit
    const pas = (i, { sare = false, gata } = {}) => {
      p = i; semn(); if (!N) return; const [a, b, c, d] = D.pasi[i], T = (Math.abs(b - a) > 0 ? 900 + 330 * Math.abs(b - a) : 1500); let t = 0; const c2 = cam(i); if (privit) { delete c2.az; delete c2.inc; } pl.du(c2, 800); const f = $('.pl__f', el); if (f) f.hidden = true;
      if (sare || calm()) { N.arata(b, d); pl.anim(null); gata?.(); return; }
      N.arata(a, c); pl.anim(dt => { t += dt * 1000; const k = Math.min(1, t / T), e = k < .5 ? 2 * k * k : 1 - 2 * (1 - k) * (1 - k); N.arata(a + (b - a) * e, c + (d - c) * e); if (k >= 1) { gata?.(); return mers && Boolean(gata); } });
    };
    const opreste = () => { mers = false; clearTimeout(opreste.t); semn(); };
    const tot = i => { mers = true; pas(i, { gata: () => { if (!mers) return; opreste.t = setTimeout(() => { if (!viu || !mers) return; if (i + 1 < n.pasi.length) tot(i + 1); else opreste(); }, 900); } }); };
    offs.push(on(el, 'click', '[data-p]', (e, b) => { opreste(); pas(+b.dataset.p); }), on(el, 'click', '[data-m]', (e, b) => { opreste(); const x = p + +b.dataset.m; if (x >= 0) pas(x % n.pasi.length); }), on(el, 'click', '[data-tot]', () => { if (mers) opreste(); else tot(p === n.pasi.length - 1 ? 0 : p); }));
    offs.push(on(el, 'click', '[data-crono]', (e, b) => {
      if (ceas) { ceas.stop(); const s = Math.round((performance.now() - ceas.t0) / 100) / 10; ceas = null; put(b, html`${icon('stopwatch')}<span>Pornește din nou</span>`); b.classList.remove('btn--fire'); b.classList.add('btn--line'); if (s < 1.5) return; const r = store.get('rec-noduri', {}), rec = !r[id] || s < r[id]; if (rec) { r[id] = s; store.set('rec-noduri', r); good(); } txt(); toast(rec ? `${nr(s, 1)} s, cel mai bun timp al tău` : `${nr(s, 1)} s`); return; }
      const t0 = performance.now(); b.classList.add('btn--fire'); b.classList.remove('btn--line'); put(b, html`${icon('player-stop')}<span class="num">0,0 s</span>`); const o = $('span', b); ceas = { t0, stop: tick(() => { o.textContent = nr((performance.now() - t0) / 1000, 1) + ' s'; }, 100) };
    }));
    (async () => {
      try {
        const [{ platou }, { Nod }, F] = await Promise.all([import('../lib/platou.js'), import('../lib/nod3d.js'), formele()]); if (!viu) return; D = F[id]; const c = $('#pl', el); c.replaceChildren(); const v = cam(0);
        pl = platou(c, { ...v, min: 10, max: 110, umbre: true, latime: .95, nume: `${n.t}, model 3D`, apasat: () => { privit = true; } }); if (!pl) return; N = new Nod(pl, D); pl.soare.castShadow = true; Object.assign(pl.soare.shadow.camera, { left: -16, right: 16, top: 16, bottom: -16, near: 1, far: 140 }); pl.soare.shadow.mapSize.set(1024, 1024); pl.soare.shadow.bias = -.002; pl.soare.shadow.normalBias = .06;
        const i = document.createElement('p'); i.className = 'pl__f'; i.textContent = 'Trage ca să rotești'; c.append(i); const cu = D.bare.some(b => b.fel === 'coarda'); if (cu || D.parti) { put($('#leg', el), html`<i></i>${cu ? 'cordelina' : 'partea cu care lucrezi'}<i></i>${cu ? 'coarda principală' : 'firul principal'}`); $('#leg', el).hidden = false; } pas(0);
      } catch (e) { console.error(e); put($('#pl', el), html`<div class="pl__fara">${icon('wifi-off')}<p>Modelul 3D nu s-a putut încărca. Pașii scriși rămân valabili.</p></div>`); }
    })(); semn();
    V = { off: () => { viu = false; clearTimeout(opreste.t); ceas?.stop(); offs.forEach(f => f()); pl?.off(); } };
  };
  const route = s => { inchide(); if (NODURI.some(n => n.id === s)) nod(s); else lista(); };
  route(ctx.sub); return { route: s => { route(s); scrollTo(0, 0); }, off: inchide };
}
