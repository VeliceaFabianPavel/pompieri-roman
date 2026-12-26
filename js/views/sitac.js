import { html, put, $, $$, icon, on, seg, segs, stepper, steppers } from '../lib/dom.js';
import { store } from '../lib/store.js';
import { toast, sheet, ask, askText, pick } from '../lib/ui.js';
import { nr, metri, cate, ora } from '../lib/fmt.js';
import { log } from '../lib/jurnal.js';
import { Harta, incarca, numeObiect, role, cota } from '../lib/sitac/harta.js';
import { Plan, uid, dinLink } from '../lib/sitac/plan.js';
import { SEMNE, LINII, ZONE, semnSvg, linieSvg, zonaSvg } from '../lib/sitac/semne.js';
import { dist, lung, arie, simplu, inauntru, felie, cerc, unghi, centru, cardinal, PUNCTE, rotund } from '../lib/sitac/geo.js';
import { pSemne, pLinii, pZone, pVant, pStraturi, pCauta, pFisa } from '../lib/sitac/panouri.js';
import { pPlan, tipareste } from '../lib/sitac/planuri.js';

const ROMAN = { c: [26.9267, 46.9267], z: 15 };
const UNELTE = [['semne', 'Semne', 'map-pin'], ['linii', 'Linii', 'line'], ['zone', 'Zone', 'polygon'], ['fisa', 'Fișa', 'clipboard-list'], ['plan', 'Hărți', 'share']];
const PAN = { semne: ['Pune un semn', pSemne], linii: ['Trage o linie', pLinii], zone: ['Marchează o zonă', pZone], fisa: ['Fișa intervenției', pFisa], plan: ['Hărți', pPlan], vant: ['Vântul', pVant], straturi: ['Straturi', pStraturi], cauta: ['Caută un loc', pCauta] };
const suprafata = m => (m >= 10000 ? nr(m / 10000, 1) + ' ha' : nr(Math.round(m)) + ' m²');

export default async function (el, ctx) {
  const R = document.documentElement; R.dataset.plin = '1'; el.classList.add('is-full');
  put(el, html`<h1 class="sr">Harta SITAC</h1><div class="sit"><div class="sit__m"><div class="sit__h" id="harta"></div><div class="load sit__load"><i></i><p>Se încarcă harta…</p></div></div></div>`);
  const S = $('.sit', el); await incarca(); if (!S.isConnected) return null;
  put(S, html`<div class="sit__m"><div class="sit__h" id="harta"></div><div class="sit__x" id="tinta" aria-hidden="true" hidden></div>
      <div class="sit__tl"><button type="button" class="mb" data-pan="cauta" aria-label="Caută un loc">${icon('search')}</button><button type="button" class="mb mb--v" data-pan="vant" id="vant"></button><button type="button" class="mb mb--l" id="live" data-imp hidden></button></div>
      <div class="sit__tr"><button type="button" class="mb" data-pan="straturi" aria-label="Straturi">${icon('stack-2')}</button><button type="button" class="mb" id="b3" aria-pressed="false" aria-label="Vedere 3D"><b>3D</b></button><button type="button" class="mb" data-eu aria-label="Locul meu">${icon('current-location')}</button><button type="button" class="mb" id="nord" aria-label="Întoarce harta cu nordul în sus" hidden>${icon('compass')}</button></div>
      <div class="sit__b"><div class="sit__br"><button type="button" class="mb" data-u="-1" aria-label="Anulează">${icon('arrow-back-up')}</button><button type="button" class="mb" data-u="1" aria-label="Refă">${icon('arrow-forward-up')}</button></div>
      <div class="sit__c" id="card" role="region" aria-label="Semnul ales" aria-live="polite" hidden></div></div></div>
    <nav class="sit__t" aria-label="Uneltele hărții">${UNELTE.map(([k, t, i]) => html`<button type="button" data-pan="${k}">${icon(i)}<span>${t}</span></button>`)}</nav><aside class="sit__p" id="pan" aria-label="Panou"></aside>`);

  const lat = matchMedia('(min-width: 64em)'), baza0 = store.get('harta-baza', 'harta'), tema = R.dataset.theme === 'noapte' ? 'noapte' : 'zi';
  const A = { P: null, H: null, sel: null, mod: 'nav', plan1: false, vede: { hid: true, fum: true, ...store.get('harta-vede', {}) }, hid: store.get('hidranti', []), cand: null, hsel: null };
  let foaie = null, pan = null, ciorna = null, gataSalvat = null, live = null, rupt = 0, trei = null, sofer = null;
  A.P = await primul(); const v0 = A.P.v || store.get('harta-loc') || ROMAN;
  const H = A.H = new Harta($('#harta', el), { c: v0.c, z: v0.z, tema, baza: baza0 }); await H.gata; if (!S.isConnected) { H.inchide(); return null; }
  window.__sitac = A; // pentru verificări din consolă

  /* ---------- planul ---------- */
  async function primul() {
    const p = ctx.q.get('p'); if (p) { try { const n = Plan.dinScurt(await dinLink(p)); history.replaceState(history.state, '', '#/sitac'); setTimeout(() => toast('Harta primită este deschisă. A ta este la „Hărți salvate”.'), 600); await n.salveaza().catch(() => {}); return n; } catch { setTimeout(() => toast('Linkul nu este complet. Cere-l din nou.'), 600); } }
    return await Plan.deschide(store.get('plan-curent')) || new Plan();
  }
  const leaga = () => { A.P.act = (ops, x) => { salveaza(); live?.trimite(ops, x); }; };
  const salveaza = () => { clearTimeout(gataSalvat); gataSalvat = setTimeout(A.acum, 350); };
  A.acum = async () => { clearTimeout(gataSalvat); gataSalvat = null; if (!A.P.ops.length) return; const c = H.map.getCenter(); A.P.v = { c: rotund([c.lng, c.lat]), z: +H.map.getZoom().toFixed(2) }; try { await A.P.salveaza(); } catch { toast('Nu s-a putut salva. Trimite fișierul ca să nu pierzi harta.'); } };
  A.deschide = (p, zboara) => { live?.opreste(); live = null; A.P = p; leaga(); A.sel = null; store.set('plan-curent', p.id); if (p.v) H.map.jumpTo({ center: p.v.c, zoom: p.v.z }); A.deseneaza(); A.numeNou(); if (zboara) incadreaza(); reimp(); };
  A.dinAfara = () => { H.img = A.P.img; if (A.sel && !A.P.obiect(A.sel)) A.sel = null; if (!sofer) { A.deseneaza(); A.numeNou(); reimp(); } salveaza(); }; A.trei3 = () => trei;
  A.numeNou = () => { const t = document.getElementById('title'); if (t) t.textContent = A.P.nume || 'Harta SITAC'; };
  const incadreaza = A.incadreaza = () => { const p = A.P.obiecte().flatMap(o => (o.r ? cerc(o.c, o.r, 8) : o.pt || [o.c])); if (!p.length) return; const b = p.reduce((a, q) => [Math.min(a[0], q[0]), Math.min(a[1], q[1]), Math.max(a[2], q[0]), Math.max(a[3], q[1])], [180, 90, -180, -90]); H.map.fitBounds(b, { padding: { top: 80, bottom: 120, left: 50, right: 70 }, maxZoom: 18, duration: 0 }); };

  /* ---------- desenul ---------- */
  let adus = null; const aduce = () => { if (A.sel === adus) return; adus = A.sel; const o = A.sel && A.P.obiect(A.sel), c = $('#card', el), m = $('.sit__m', el).getBoundingClientRect(); if (!o?.c || c.hidden) return; const q = H.map.project(o.c), k = c.getBoundingClientRect(), jos = (k.width > m.width * .8 ? k.top : m.bottom) - m.top - 70; if (q.y > jos) H.map.panBy([0, q.y - Math.max(90, jos * .5)], { duration: 350 }); };
  A.deseneaza = () => {
    const T = derul ? derul.t : undefined, ob = A.P.obiecte(T), v = A.P.vant; H.vant = v; H.arata(ob, derul ? null : A.sel); trei?.arata(ob, v);
    H.date('hid', A.vede.hid ? A.hid.map((h, j) => ({ type: 'Feature', geometry: { type: 'Point', coordinates: h.c }, properties: { j, i: h.q === 'defect' ? 'hid|p||' : 'hid|||', t: h.n || '' } })) : []);
    const F = []; if (A.vede.fum && v.s > 0 && v.a !== 0) ob.filter(o => o.f === 's' && ['foc', 'expl'].includes(o.s) && !o.p).forEach(o => { const L = 90 + v.s * 45, d = Math.max(9, 32 - v.s * 2.2) * 2; [[1, .07], [.82, .07], [.64, .08], [.47, .08], [.32, .1], [.18, .1]].forEach(([k, op]) => F.push({ type: 'Feature', geometry: { type: 'Polygon', coordinates: [felie(o.c, L * k, v.d + 180, d)] }, properties: { c: '#4a555d', o: op } })); }); H.date('fum', F);
    if (sofer) return; $('[data-u="-1"]', el).disabled = !A.P.poateAnula; $('[data-u="1"]', el).disabled = !A.P.refa.length; vantBtn(); card(); aduce();
  };
  const vantBtn = () => { const v = A.P.vant, b = $('#vant', el); b.setAttribute('aria-label', v.s ? `Vânt din ${PUNCTE[cardinal(v.d)]}, ${nr(v.s, 1)} metri pe secundă. Schimbă` : 'Vânt: alege direcția și viteza'); put(b, v.s ? html`<svg viewBox="0 0 48 48" aria-hidden="true" style="transform:rotate(${v.d + 180 - H.map.getBearing()}deg)"><path d="M24 3l13 20h-8v22H19V23h-8z" fill="currentColor"/></svg><span>${PUNCTE[cardinal(v.d)]}, ${nr(v.s, 1)} m/s</span>` : html`${icon('wind')}<span>Vânt</span>`); };
  A.vantNou = () => { A.deseneaza(); reimp(); }; const reimp = () => { const r = pan && $('.sit__pb', lat.matches ? el : document); r?.reimprospateaza?.(); };

  /* ---------- panouri ---------- */
  A.inchide = () => { if (!foaie) return; const f = foaie; foaie = null; pan = null; f.close(); marcheaza(); };
  A.panou = id => {
    const [t, f] = PAN[id]; if (A.mod !== 'nav' && ['semne', 'linii', 'zone'].includes(id)) nav();
    if (lat.matches) { pan = id; const P = $('#pan', el); put(P, html`<h2>${t}</h2><div class="sit__pb"></div>`); P.scrollTop = 0; f($('.sit__pb', P), A); }
    else { A.inchide(); const s = sheet(t, html`<div class="sit__pb"></div>`, { onClose: () => { if (foaie === s) { foaie = null; pan = null; marcheaza(); } } }); foaie = s; pan = id; f($('.sit__pb', s.el), A); }
    marcheaza();
  };
  const marcheaza = () => $$('.sit__t [data-pan], .sit__tl [data-pan], .sit__tr [data-pan]', el).forEach(b => { if (b.dataset.pan === pan) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); });
  const comuta = () => { const p = pan; A.inchide(); put($('#pan', el), ''); pan = null; if (lat.matches) A.panou(p || 'semne'); marcheaza(); H.map.resize(); }; lat.addEventListener('change', comuta);
  A.tipareste = () => { A.inchide(); tipareste(A); };

  /* ---------- moduri ---------- */
  const mod = m => { sofer?.opreste(); A.mod = m; H.mod = m; H.dez?.(); H.map.doubleClickZoom[m === 'nav' ? 'enable' : 'disable'](); H.map.dragPan[m === 'liber' ? 'disable' : 'enable'](); $('.sit', el).dataset.mod = m; if (m !== 'nav') { A.sel = null; A.cand = A.hsel = null; } card(); };
  const nav = () => { ciorna = null; H.date('ajutor', []); mod('nav'); A.deseneaza(); };
  A.pune = (s, extra = {}) => { A.inchide(); ciorna = { o: { f: 's', s, ...(A.plan1 && SEMNE[s].sh !== 'text' ? { p: 1 } : {}), ...extra }, t: SEMNE[s].t, svg: semnSvg(s, { p: A.plan1, ...extra }) }; mod('pune'); };
  A.cerc = (s, r) => { A.inchide(); ciorna = { o: { f: 'z', s, r, ...(A.plan1 ? { p: 1 } : {}) }, t: `${ZONE[s].t}, ${metri(r)}`, svg: zonaSvg(s) }; mod('pune'); };
  A.trage = (f, s, liber) => { A.inchide(); const d = f === 'l' ? LINII[s] : ZONE[s]; ciorna = { o: { f, s, ...(A.plan1 ? { p: 1 } : {}) }, t: d.t, c: d.c, svg: f === 'l' ? linieSvg(s) : zonaSvg(s), pt: [], liber }; mod(liber ? 'liber' : 'trage'); };
  A.masoara = () => { A.inchide(); ciorna = { mas: 1, t: 'Distanță', c: '#d6006e', svg: icon('ruler-measure', 'semn'), pt: [] }; mod('trage'); };
  const nrNou = (s, n) => { const l = A.P.obiecte().filter(o => o.f === 's' && o.s === s), k = l.map(o => +(o.n || '').replace(/\D+/g, '') || 0); return `${n} ${Math.max(l.length, ...k, 0) + 1}`; };
  async function asaza(p) {
    p = rotund(p); const o = { ...ciorna.o, c: p }, s = o.f === 's' && SEMNE[o.s];
    if (o.s === 'hid' && s) { const h = { i: uid(), c: p, n: '', t: 'p' }; A.hid.push(h); store.set('hidranti', A.hid); nav(); A.hsel = h.i; A.deseneaza(); return; }
    if (o.s === 'text') { const t = await askText('Text pe hartă', { label: 'Ce scrii', yes: 'Pune' }); if (!t) { nav(); return; } o.n = t; }
    if (o.s === 'sect') o.n = nrNou('sect', 'Sector'); if (o.s === 'binom') o.n = nrNou('binom', 'Binom'); if (s?.sh === 'veh' && A.P.obiecte().some(x => x.s === o.s && x.f === 's' && (x.n || s.t) === s.t)) o.n = nrNou(o.s, s.t).replace(/ (\d+)$/, ' ($1)');
    if (s?.sh === 'veh') { const e = A.P.obiecte().filter(x => x.f === 's' && SEMNE[x.s]?.sursa).sort((a, b) => dist(a.c, p) - dist(b.c, p))[0]; o.u = e && dist(e.c, p) < 800 ? Math.round(unghi(p, e.c)) : 0; }
    const [id] = A.P.pune(o); nav(); A.sel = id; A.deseneaza(); reimp();
  }
  const lipeste = p => { const a = H.map.project(p); let b = null, bd = 16; for (const o of [...A.P.obiecte().filter(o => o.f === 's'), ...(A.vede.hid ? A.hid : [])]) { const q = H.map.project(o.c), d = Math.hypot(q.x - a.x, q.y - a.y); if (d < bd) { bd = d; b = o.c; } } return b ? [...b] : rotund(p); };
  const arataCiorna = () => { const c = ciorna, z = c.o?.f === 'z'; H.ciorna(c.pt, { c: c.c, inchis: z, liber: A.mod === 'liber', t: c.pt.length > 1 ? (z && c.pt.length > 2 ? suprafata(arie(c.pt)) : metri(Math.round(lung(c.pt)))) : '' }); card(); };
  const termina = () => { const c = ciorna; if (!c) return; if (c.mas) { nav(); return; } const min = c.o.f === 'z' ? 3 : 2; if (c.pt.length < min) { toast(min === 3 ? 'O zonă are nevoie de cel puțin trei puncte.' : 'Mai pune un punct pe hartă.'); return; } const [id] = A.P.pune({ ...c.o, pt: c.pt.map(rotund) }); nav(); A.sel = id; A.deseneaza(); reimp(); };
  const punct = p => { if (A.mod === 'pune') { asaza(p); return; } const c = ciorna, q = lipeste(p), u = c.pt[c.pt.length - 1]; if (u && dist(u, q) < .3) return; c.pt.push(q); arataCiorna(); };

  /* ---------- atingeri ---------- */
  H.on = {
    atinge(p, h) {
      if (derul || sofer) return; if (A.mod === 'pune' || A.mod === 'trage') { punct(p); return; } if (A.mod !== 'nav') return;
      A.cand = A.hsel = null; if (h?.id) { A.sel = h.id; A.deseneaza(); return; } if (h?.hid != null) { A.sel = null; A.hsel = A.hid[h.hid]?.i; A.deseneaza(); return; }
      const im = A.P.obiecte().find(o => o.f === 'i' && inauntru(p, H.colturi(o))); if (im) { A.sel = im.id; A.deseneaza(); return; } const avea = A.sel; A.sel = null; if (!avea && !$('#card', el).dataset.cand) { const c = H.cladire(p); if (c) A.cand = c; } A.deseneaza();
    },
    dublu() { if (A.mod === 'trage') termina(); }, mutat(o) { const { id } = o; A.P.pune({ ...o, ...(o.c ? { c: rotund(o.c) } : {}), ...(o.pt ? { pt: o.pt.map(rotund) } : {}) }); A.sel = id; A.deseneaza(); reimp(); }, trage(o) { info(o); trei?.arata(H.obj, A.P.vant); },
    liber(p, f) { const c = ciorna; if (!c) return; if (f === 'start') c.pt = [p]; else if (f === 'misca') { if (dist(c.pt[c.pt.length - 1], p) > H.mpp() * 3) c.pt.push(p); } else { c.pt = simplu(c.pt, H.mpp() * 2.2); if (c.pt.length < 2) { c.pt = []; } else { if (c.o.f === 'l') { c.pt[0] = lipeste(c.pt[0]); c.pt[c.pt.length - 1] = lipeste(c.pt[c.pt.length - 1]); } termina(); return; } } arataCiorna(); },
    lung(p) { if (A.mod !== 'nav' || derul) return; const s = sheet('Locul acesta', html`<p class="muted">${p[1].toFixed(5)}, ${p[0].toFixed(5)}</p><ul class="rows">${[['foc', 'Focar'], ['poa', 'POA'], ['pin', 'Reper'], ['text', 'Text']].map(([k, t]) => html`<li><button type="button" class="row" data-k="${k}">${semnSvg(k)}<span class="row__t"><b>${t}</b></span></button></li>`)}<li><button type="button" class="row" data-c><span class="row__ic">${icon('copy')}</span><span class="row__t"><b>Copiază coordonatele</b></span></button></li></ul>`); on(s.el, 'click', '[data-k]', (e, b) => { s.close(); ciorna = { o: { f: 's', s: b.dataset.k } }; asaza(p); }); $('[data-c]', s.el).onclick = async () => { const { copy } = await import('../lib/ui.js'); copy(`${p[1].toFixed(5)}, ${p[0].toFixed(5)}`); s.close(); }; },
    eroare() { if (!H.spus && !navigator.onLine) { H.spus = true; toast('Fără internet: vezi doar hărțile păstrate pe dispozitiv. Semnele merg.'); } },
  };
  A.alege = (id, zboara) => { A.sel = id; A.cand = A.hsel = null; const o = A.P.obiect(id); if (zboara && o) H.map.easeTo({ center: o.c || centru(o.pt), duration: 500 }); A.deseneaza(); };

  /* ---------- cartela de jos ---------- */
  const inf = o => { if (o.f === 'l') { const m = lung(o.pt); return `${metri(Math.round(m))}${LINII[o.s].apa ? `, ${cate(role(m), 'o rolă', 'role')} de 20 m` : ''}`; } if (o.f === 'z') return o.r ? `raza ${metri(o.r)}, ${suprafata(Math.PI * o.r * o.r)}` : `${suprafata(arie(o.pt))}, contur ${metri(Math.round(lung([...o.pt, o.pt[0]])))}`; if (o.f === 's') { const s = SEMNE[o.s]; return [o.n && (s.d || s.t), s.apa ? nr(s.apa) + ' l' : '', s.L ? `${nr(s.L, 1)} × ${nr(s.W, 1)} m` : ''].filter(Boolean).join(', '); } if (o.f === 'b') return `${suprafata(arie(o.pt.slice(0, -1)))} la sol, cam ${nr((o.e || 1) * 3)} m înălțime`; return o.w ? `${nr(o.w)} m lățime` : ''; };
  const info = o => { const i = $('#card [data-inf]', el); if (i) i.textContent = inf(o); };
  let ultima = '';
  function card() {
    const c = $('#card', el); c.dataset.cand = ''; const ascunde = () => { c.hidden = true; ultima = ''; };
    if (derul || sofer) return; $('.sit', el).toggleAttribute('data-card', false);
    if (A.mod !== 'nav' && ciorna) {
      const k = ciorna, l = k.pt, z = k.o?.f === 'z'; c.hidden = false; ultima = ''; let t; if (A.mod === 'pune') t = 'Apasă pe hartă unde îl pui.'; else if (!l.length) t = A.mod === 'liber' ? 'Trage cu degetul pe hartă. Cu două degete miști harta.' : 'Apasă pe hartă, punct cu punct.'; else { const m = lung(l); t = z ? (l.length > 2 ? `${suprafata(arie(l))}` : 'Mai pune puncte în jurul zonei.') : `${metri(Math.round(m))}${LINII[k.o?.s]?.apa || k.mas ? `, ${cate(role(m), 'o rolă', 'role')} de 20 m` : ''}${k.mas && l.length > 2 ? `, închis ${suprafata(arie(l))}` : ''}${k.niv || ''}`; }
      put(c, html`<div class="ct">${k.svg}<div class="ct__t"><b>${k.t}</b><span data-inf>${t}</span></div><button type="button" class="iconbtn" data-c="renunta" aria-label="Renunță">${icon('x')}</button></div><div class="btnrow btnrow--fill">${A.mod === 'trage' && l.length > 0 && html`<button type="button" class="btn btn--line btn--sm" data-c="inapoi">${icon('arrow-back-up')}Un punct înapoi</button>`}${A.mod === 'pune' && html`<button type="button" class="btn btn--line btn--sm" data-c="centru">${icon('focus-2')}Pune-l în centru</button>`}${A.mod === 'trage' && l.length > 1 && html`<button type="button" class="btn btn--sm" data-c="gata">${icon('check')}Gata</button>`}</div>`);
      $('#tinta', el).hidden = false; if (k.mas && l.length > 1) nivel(l, x => { if (ciorna === k && k.pt.length === l.length) { k.niv = x ? ', ' + x : ''; const i = $('#card [data-inf]', el); if (i && x && !i.textContent.includes(x)) i.textContent += ', ' + x; } }); return;
    }
    $('#tinta', el).hidden = true; const cap = (svg, t, d) => html`<div class="ct">${svg}<div class="ct__t"><b>${t}</b><span data-inf>${d}</span></div><button type="button" class="iconbtn" data-c="x" aria-label="Închide">${icon('x')}</button></div>`, but = (k, ic, t) => html`<button type="button" class="ab" data-c="${k}">${icon(ic)}<span>${t}</span></button>`;
    if (A.cand) { c.hidden = false; c.dataset.cand = '1'; ultima = ''; put(c, html`${cap(icon('building', 'semn'), 'Clădire', `cam ${nr(A.cand.h)} m înălțime, ${suprafata(arie(A.cand.pt.slice(0, -1)))} la sol`)}<div class="btnrow btnrow--fill"><button type="button" class="btn btn--sm" data-c="clad">${icon('flame')}Marcheaz-o: etaje, unde arde</button></div>`); return; }
    if (A.hsel) { const h = A.hid.find(x => x.i === A.hsel); if (!h) { ascunde(); return; } c.hidden = false; ultima = ''; put(c, html`${cap(semnSvg('hid', { p: h.q === 'defect' }), h.n || 'Hidrant', `${h.t === 's' ? 'subteran' : 'suprateran'}, ${h.q === 'defect' ? 'defect' : 'bun'}${h.d ? `, verificat ${h.d}` : ''}${h.x ? `. ${h.x}` : ''}`)}<div class="ct__p"><div>${seg('ht', [['p', 'Suprateran'], ['s', 'Subteran']], h.t || 'p')}</div><div>${seg('hq', [['bun', 'Bun'], ['defect', 'Defect']], h.q || 'bun')}</div></div><div class="abs">${but('hn', 'pencil', 'Nume')}${but('hv', 'check', 'Verificat azi')}${but('hx', 'notebook', 'Notă')}${but('hs', 'trash', 'Șterge')}</div>`); return; }
    const o = A.sel && A.P.obiect(A.sel); if (!o) { ascunde(); return; } const ch = JSON.stringify(o); if (ch === ultima && !c.hidden) return; const focus = document.activeElement?.closest?.('#card') && document.activeElement.dataset?.c; ultima = ch; c.hidden = false; $('.sit', el).toggleAttribute('data-card', true);
    const s = o.f === 's' && SEMNE[o.s], svg = s ? semnSvg(o.s, { ...o, x: undefined }) : o.f === 'l' ? linieSvg(o.s) : o.f === 'z' ? zonaSvg(o.s) : icon(o.f === 'b' ? 'building' : 'photo', 'semn'), P = [];
    if (s?.nr) P.push(stepper({ id: 'nr', label: s.v ? 'Câte victime' : 'Câte', value: o.nr || 1, min: 1, max: 99 })); if (s?.debit) P.push(stepper({ id: 'q', label: 'Debit', value: o.q || s.debit, min: 25, max: 5000, step: s.debit > 1000 ? 100 : 25, unit: 'l/min' }));
    if (o.s === 'onu' && s) { P.push(stepper({ id: 'izo', label: 'Izolare în cerc', value: o.izo || 50, min: 0, max: 3000, step: 10, unit: 'm' }), stepper({ id: 'jos', label: 'Protecție sub vânt', value: o.jos || 0, min: 0, max: 11000, step: 100, unit: 'm' })); if (o.foc) P.push(html`<label class="switch"><span>Arde cisterna: ${metri(o.foc)}</span><input type="checkbox" data-arde ${o.arde ? 'checked' : ''}></label>`); }
    if (o.f === 'z' && o.r) P.push(stepper({ id: 'r', label: 'Raza', value: o.r, min: 5, max: 12000, step: o.r >= 200 ? 50 : 5, unit: 'm' }));
    if (o.f === 'b') { P.push(stepper({ id: 'e', label: 'Niveluri, cu parter', value: o.e || 1, min: 1, max: 40 }), html`<div class="ct__et"><b>Unde arde</b><div class="seg" role="group">${Array.from({ length: Math.min(40, o.e || 1) }, (_, i) => html`<button type="button" data-et="${i}" aria-pressed="${o.i?.includes(i) ? 'true' : 'false'}">${i ? i : 'P'}</button>`)}</div></div>`); }
    if (o.f === 'i') P.push(stepper({ id: 'w', label: 'Lățime pe teren', value: o.w, min: 2, max: 3000, step: 1, unit: 'm' }), stepper({ id: 'o', label: 'Cât se vede', value: Math.round((o.o ?? .8) * 100), min: 10, max: 100, step: 10, unit: '%' }));
    put(c, html`${cap(svg, numeObiect(o), inf(o))}${P.length > 0 && html`<div class="ct__p">${P}</div>`}<div class="abs">${o.f !== 'i' && but('nume', 'pencil', 'Nume')}${(s?.sh === 'veh' || o.f === 'i') && html`${but('st', 'arrow-back-up', 'Stânga')}${but('dr', 'arrow-forward-up', 'Dreapta')}`}${s?.sh === 'veh' && o.s !== 'eli' && o.s !== 'tren' && but('condu', 'steering-wheel', 'Încape?')}${(o.f === 's' && s.sh !== 'text' || o.f === 'l' || o.f === 'z') && but('plan', o.p ? 'check' : 'clock', o.p ? 'Există' : 'Planificat')}${o.f === 'l' && (LINII[o.s].sag || LINII[o.s].bar) && but('sens', 'refresh', 'Invers')}${o.f === 's' && s.sh !== 'text' && but('inca', 'plus', 'Încă unul')}${o.s === 'onu' && o.un && but('adr', 'book-2', 'Fișa ADR')}${but('sterge', 'trash', 'Șterge')}</div>${o.f === 'l' && html`<p class="ct__j">Trage de puncte ca să schimbi traseul.</p>`}`);
    steppers(c, (k, v) => { const x = A.P.obiect(A.sel); if (!x) return; schimba({ [k]: k === 'o' ? v / 100 : v }, true); }); if (focus) $(`[data-c="${focus}"]`, c)?.focus();
    if (o.f === 'l' && LINII[o.s].apa) nivel(o.pt, x => { const i = $('#card [data-inf]', el); if (x && A.sel === o.id && i && !i.textContent.includes(x)) i.textContent += ', ' + x; });
  }
  const nivel = async (pt, fn) => { try { const [a, b] = await Promise.all([cota(pt[0]), cota(pt[pt.length - 1])]), d = Math.round(b - a); fn(Math.abs(d) >= 3 ? `${d > 0 ? 'urcă' : 'coboară'} ${Math.abs(d)} m (${nr(Math.abs(d) / 10, 1)} bar)` : ''); } catch { fn(''); } };
  // schimbările dese ale aceluiași câmp (apăsări repetate) rămân o singură modificare
  let ult = null; const schimba = (x, tac) => { const o = A.P.obiect(A.sel); if (!o) return; const n = { ...o, ...x }, k = A.sel + Object.keys(x), op = A.P.ops[A.P.ops.length - 1]; if (tac && ult?.k === k && op && ult.op === op.k && Date.now() - ult.t < 1500) { const { id, ...q } = n; op.o = q; op.t = Math.max(Date.now(), op.t); A.P.memo = null; A.P.act([op]); ult.t = Date.now(); } else { A.P.pune(n); ult = { k, op: A.P.ops[A.P.ops.length - 1].k, t: Date.now() }; } if (tac) { ultima = JSON.stringify(A.P.obiect(A.sel)); info(n); if (x.e) ultima = ''; } A.deseneaza(); reimp(); };
  on($('#card', el), 'click', '[data-et]', (e, b) => { const o = A.P.obiect(A.sel), i = +b.dataset.et, l = new Set(o.i || []); if (l.has(i)) l.delete(i); else l.add(i); schimba({ i: [...l].sort((a, z) => a - z) }); });
  on($('#card', el), 'change', '[data-arde]', (e, i) => schimba({ arde: i.checked ? 1 : 0 }));
  segs($('#card', el), (n, v) => { const h = A.hid.find(x => x.i === A.hsel); if (!h) return; if (n === 'ht') h.t = v; if (n === 'hq') h.q = v; store.set('hidranti', A.hid); A.deseneaza(); });
  on($('#card', el), 'click', '[data-c]', async (e, b) => {
    const k = b.dataset.c, o = A.sel && A.P.obiect(A.sel), h = A.hid.find(x => x.i === A.hsel), salvH = () => { store.set('hidranti', A.hid); A.deseneaza(); };
    if (k === 'renunta') nav(); if (k === 'inapoi') { ciorna.pt.pop(); arataCiorna(); } if (k === 'gata') termina(); if (k === 'centru') { const c = H.map.getCenter(); punct([c.lng, c.lat]); } if (k === 'x') { A.sel = A.cand = A.hsel = null; A.deseneaza(); }
    if (k === 'clad') { const c = A.cand; A.cand = null; const e2 = Math.max(1, Math.round(c.h / 3)), [id] = A.P.pune({ f: 'b', pt: c.pt.map(rotund), e: e2, i: [] }); A.sel = id; A.deseneaza(); }
    if (h) { if (k === 'hn') { const n = await askText('Numele hidrantului', { label: 'Nume sau număr', value: h.n }); if (n != null) { h.n = n; salvH(); } } if (k === 'hx') { const n = await askText('Notă', { label: 'Ce e bine de știut', value: h.x || '', multi: true }); if (n != null) { h.x = n; salvH(); } } if (k === 'hv') { h.d = new Date().toLocaleDateString('ro-RO'); h.q = 'bun'; salvH(); } if (k === 'hs' && await ask('Ștergi hidrantul?', 'Dispare din evidența de pe acest dispozitiv.', 'Șterge', { danger: true })) { A.hid = A.hid.filter(x => x !== h); A.hsel = null; salvH(); } }
    if (!o) return; if (k === 'nume') { const n = await askText('Cum se numește', { label: 'Nume pe hartă', value: o.n || '', placeholder: o.f === 's' ? SEMNE[o.s].t : '' }); if (n != null) schimba({ n: n || undefined }); }
    if (k === 'st' || k === 'dr') schimba({ u: ((o.u || 0) + (k === 'st' ? -15 : 15) + 360) % 360 }); if (k === 'plan') schimba({ p: o.p ? undefined : 1 }); if (k === 'sens') schimba({ pt: [...o.pt].reverse() }); if (k === 'adr') location.hash = '#/adr/' + o.un;
    if (k === 'condu') { const { condu } = await import('../lib/sitac/sofer.js'); A.sel = null; $('.sit', el).dataset.mod = 'condu'; H.mod = 'condu'; sofer = condu(A, o.id, $('#card', el), () => { sofer = null; ultima = ''; H.mod = 'nav'; $('.sit', el).dataset.mod = 'nav'; A.sel = o.id; A.deseneaza(); reimp(); }); }
    if (k === 'inca') { const { id, c, n, ...x } = o; A.sel = null; ciorna = { o: x, t: SEMNE[o.s].t, svg: semnSvg(o.s, { ...o, x: undefined }) }; mod('pune'); A.deseneaza(); } if (k === 'sterge') { A.P.scoate(o.id); A.sel = null; A.deseneaza(); reimp(); toast(`${numeObiect(o)}: șters`, ['Anulează', () => { A.P.anuleaza(); A.deseneaza(); reimp(); }]); }
  });

  /* ---------- imagine pusă pe hartă ---------- */
  A.imagine = async () => { const [f] = await pick('image/*'); if (!f) return; A.inchide(); try { const b = await createImageBitmap(f), k = Math.min(1, 1400 / Math.max(b.width, b.height)), c = document.createElement('canvas'); c.width = Math.round(b.width * k); c.height = Math.round(b.height * k); c.getContext('2d').drawImage(b, 0, 0, c.width, c.height); const im = uid(), m = H.map.getCenter(); A.P.img[im] = c.toDataURL('image/jpeg', .72); H.img = A.P.img; const [id] = A.P.pune({ f: 'i', im, c: rotund([m.lng, m.lat]), w: Math.max(5, Math.round(H.mpp() * $('#harta', el).clientWidth * .6)), k: +(c.height / c.width).toFixed(4), o: .8, u: 0 }); A.sel = id; A.deseneaza(); toast('Trage imaginea peste clădire și potrivește lățimea.'); } catch { toast('Imaginea nu a putut fi citită. Încearcă JPG sau PNG.'); } };

  /* ---------- derulare ---------- */
  let derul = null;
  A.deruleaza = () => {
    const g = [...new Map(A.P.ops.filter(o => !A.P.x.has(o.k) && !o.i.startsWith('f:r')).map(o => [o.g, o.t])).values()].sort((a, b) => a - b); if (g.length < 2) { toast('Pune mai întâi câteva semne, apoi le poți derula.'); return; }
    A.sel = null; derul = { g, i: g.length - 1, t: g[g.length - 1] }; const c = $('#card', el); c.hidden = false; $('.sit', el).dataset.mod = 'derul'; let tm = 0;
    put(c, html`<div class="ct"><button type="button" class="btn" data-pl aria-label="Pornește derularea">${icon('player-play')}</button><div class="ct__t"><b id="do"></b><span id="dt"></span></div><button type="button" class="iconbtn" data-dx aria-label="Închide derularea">${icon('x')}</button></div><input type="range" id="dr" min="0" max="${g.length - 1}" value="${g.length - 1}" aria-label="Momentul intervenției"><div class="btnrow">${A.P.momente.map(m => html`<button type="button" class="btn btn--line btn--sm" data-m="${m.t}">${ora(m.t)} ${m.n}</button>`)}<button type="button" class="btn btn--line btn--sm" data-mn>${icon('flag')}Marchează momentul de acum</button></div>`);
    const la = i => { derul.i = i; derul.t = g[i]; $('#dr', c).value = i; $('#do', c).textContent = 'Ora ' + ora(g[i], true); const m = Math.round((g[i] - g[0]) / 60000); $('#dt', c).textContent = `${m < 600 ? `după ${cate(m, 'un minut', 'minute')}` : `după ${nr(m / 60)} ore`}, pasul ${i + 1} din ${g.length}`; A.deseneaza(); }, stop = () => { clearInterval(tm); tm = 0; put($('[data-pl]', c), icon('player-play')); };
    la(g.length - 1); $('#dr', c).oninput = e => { stop(); la(+e.target.value); }; $('[data-pl]', c).onclick = () => { if (tm) { stop(); return; } if (derul.i >= g.length - 1) la(0); put($('[data-pl]', c), icon('player-pause')); tm = setInterval(() => { if (!derul || derul.i >= g.length - 1) stop(); else la(derul.i + 1); }, 750); };
    $('[data-dx]', c).onclick = () => { stop(); derul = null; $('.sit', el).dataset.mod = 'nav'; ultima = ''; A.deseneaza(); }; c.querySelectorAll('[data-m]').forEach(b => { b.onclick = () => { stop(); let i = g.findIndex(x => x > +b.dataset.m); la(i < 0 ? g.length - 1 : Math.max(0, i - 1)); }; });
    $('[data-mn]', c).onclick = async () => { const n = await askText('Marchează momentul', { label: 'Ce s-a întâmplat', placeholder: 'Localizat' }); if (n) { A.P.moment(n); log('sitac', n); $('[data-dx]', c).click(); A.deruleaza(); } };
  };

  /* ---------- lucrul împreună, 3D, loc ---------- */
  A.impreuna = async cod => { const m = await import('../lib/sitac/live.js'); m.impreuna(A, { live: () => live, set: x => {
    live = x; const b = $('#live', el); b.hidden = !x; if (!x) { clearTimeout(rupt); rupt = 0; return; }
    const ok = x.conectat > 0, cazut = !ok && x.afost, cod = x.cod.replace(/(.{4})/, '$1 '); b.classList.toggle('mb--rupt', cazut);
    b.setAttribute('aria-label', ok ? `Harta comună, cod ${cod}` : cazut ? 'Harta comună, fără legătură' : 'Harta comună, se conectează'); put(b, html`${icon(cazut ? 'wifi-off' : 'users')}<span>${ok ? cod : cazut ? 'Fără legătură' : 'Mă conectez'}</span>`);
    if (cazut && !rupt) rupt = setTimeout(() => { rupt = -1; toast('S-a întrerupt legătura cu colegii. Lucrează mai departe: semnele pleacă singure când revine.'); }, 4000);
    if (ok && rupt) { if (rupt === -1) toast('Legătura a revenit. Hărțile se potrivesc singure.'); else clearTimeout(rupt); rupt = 0; }
  }, reimp }, cod); };
  $('#live', el).onclick = () => A.impreuna();
  A.baza = b => { store.set('harta-baza', b); H.setBaza(b); A.deseneaza(); };
  $('#b3', el).onclick = async e => { const b = e.currentTarget, on3 = !H.trei; b.setAttribute('aria-pressed', on3); H.set3D(on3); $('#nord', el).hidden = !on3; if (on3 && !trei) { try { const m = await import('../lib/sitac/trei.js'); trei = await m.porneste(H); } catch (x) { console.error(x); } } trei?.vizibil(on3); A.deseneaza(); };
  $('#nord', el).onclick = () => H.map.easeTo({ bearing: 0, duration: 500 }); H.map.on('rotate', () => { vantBtn(); $('#nord .ic', el).style.transform = `rotate(${-H.map.getBearing()}deg)`; });
  let urm = null; A.eu = (zboara = true) => { if (!navigator.geolocation) { toast('Dispozitivul nu spune unde este.'); return; } if (urm != null) { navigator.geolocation.clearWatch(urm); urm = null; } let prima = zboara; urm = navigator.geolocation.watchPosition(p => { const c = [p.coords.longitude, p.coords.latitude], r = p.coords.accuracy; H.date('eu', [{ type: 'Feature', geometry: { type: 'Polygon', coordinates: [cerc(c, r, 40)] }, properties: {} }, { type: 'Feature', geometry: { type: 'Point', coordinates: c }, properties: { eu: 1 } }]); if (prima) { prima = false; H.map.flyTo({ center: c, zoom: Math.max(17, H.map.getZoom()), duration: 900 }); toast(`Ești aici, cu o precizie de ${metri(Math.round(r))}.`); } }, () => { toast('Permite accesul la locație din setările browserului.'); }, { enableHighAccuracy: true, timeout: 15000, maximumAge: 5000 }); };
  $('[data-eu]', el).onclick = () => A.eu(true); A.mergi = (c, z, n) => { A.inchide(); H.map.flyTo({ center: c, zoom: z, duration: 1100 }); if (n) toast(n); };

  on(el, 'click', '[data-pan]', (e, b) => { if (derul) $('[data-dx]', el)?.click(); if (b.dataset.pan === pan && lat.matches) return; A.panou(b.dataset.pan); });
  on(el, 'click', '[data-u]', (e, b) => { if (b.dataset.u === '-1') A.P.anuleaza(); else A.P.reface(); if (A.sel && !A.P.obiect(A.sel)) A.sel = null; A.deseneaza(); reimp(); });
  const taste = e => {
    if (sofer) { if (e.key === 'Escape') sofer.opreste(); return; } if ($('dialog[open]') || /INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName)) return; const c = H.map.getCenter();
    if (e.key === 'Escape') { if (derul) $('[data-dx]', el).click(); else if (A.mod !== 'nav') nav(); else { A.sel = A.cand = A.hsel = null; A.deseneaza(); } } if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') { e.preventDefault(); $(`[data-u="${e.shiftKey ? 1 : -1}"]`, el).click(); } if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'y') { e.preventDefault(); $('[data-u="1"]', el).click(); }
    if ((e.key === 'Delete' || e.key === 'Backspace') && A.sel && !document.activeElement?.closest('#card')) $('#card [data-c=sterge]', el)?.click(); if (e.key === 'Enter' && document.activeElement?.tagName === 'CANVAS' && (A.mod === 'pune' || A.mod === 'trage')) punct([c.lng, c.lat]);
  }; addEventListener('keydown', taste);
  const pleaca = () => { if (document.visibilityState === 'hidden') A.acum(); }; document.addEventListener('visibilitychange', pleaca);
  H.map.on('moveend', () => { const c = H.map.getCenter(); store.set('harta-loc', { c: rotund([c.lng, c.lat]), z: +H.map.getZoom().toFixed(2) }); });

  leaga(); H.img = A.P.img; A.deseneaza(); A.numeNou(); if (lat.matches) A.panou('semne');
  const adr = () => { const d = store.get('sitac-adr'); store.del('sitac-adr'); if (!d || Date.now() - d.la > 36e5) return; A.pune('onu', { un: String(d.un), hin: d.hin || '', n: d.nume, izo: d.izo, jos: d.jos || 0, ...(d.foc ? { foc: d.foc } : {}) }); };
  adr(); if (ctx.q.get('cod')) A.impreuna(ctx.q.get('cod'));
  return {
    route: async (s, q) => { if (q.get('p')) location.reload(); adr(); },
    off: () => { delete R.dataset.plin; sofer?.opreste(); A.acum(); live?.opreste(); clearTimeout(rupt); trei?.opreste?.(); if (urm != null) navigator.geolocation.clearWatch(urm); removeEventListener('keydown', taste); document.removeEventListener('visibilitychange', pleaca); lat.removeEventListener('change', comuta); H.inchide(); delete window.__sitac; const t = document.getElementById('title'); if (t) t.textContent = ''; },
  };
}
