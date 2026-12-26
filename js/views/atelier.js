// Atelierul de descarcerare: alegi misiunea, lucrezi pe mașina 3D cu uneltele echipei, apoi vezi ce te-a costat.
import { html, put, $, $$, icon, on, raw } from '../lib/dom.js';
import { store } from '../lib/store.js';
import { mmss, cate } from '../lib/fmt.js';
import { awake } from '../lib/ui.js';
import { audio, muted } from '../lib/sound.js';
import * as X from '../lib/simextragere.js';
import * as K from '../content/atelier.js';

const PROBA = new URLSearchParams(location.search).has('proba'), calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches, best = () => store.get('atelier-niv', {}), samanta = () => 1 + Math.floor(Math.random() * 99999), Sus = s => s[0].toUpperCase() + s.slice(1);
const TINTE = { cala: [...X.LOC, 'BS', 'BD'], pana: X.LOC, cheie: ['cheie'], bat: ['minus', 'plus'], bucla: ['bucla'], medic: ['medic'], punct: X.GEAMURI, geam: ['PB'], peel: X.STALPI, foa: [...X.STALPI, ...X.LOC], dep: [...X.LOC, 'S', 'D'], cil: ['S', 'D'], plaf: ['plafon'], huse: ['huse'], scoate: ['scoate'], tai: [], lov: [] };
const eStalp = la => 'ABC'.includes(la[0]) && la.length === 2, CULORI = { usa: '#2a62a6', lateral: '#a9b2b7', frontal: '#a3161d', stalp: '#e4e8ea', rasturnat: '#3f6b52', intacta: '#c9ced2' };
const lista = l => html`<dl class="lb__l">${l.map(([a, b]) => html`<div><dt>${a}</dt><dd>${b}</dd></div>`)}</dl>`;

/* ---------- jocul, pe tot ecranul ---------- */
function intra({ id, mod, m, sm }, { gata, iesi }) {
  const pas = mod === 'pas', liber = mod === 'liber', M = K.MISIUNI.find(x => x.id === id), j = X.nou(m, sm), d = document.createElement('dialog'), UN = ['cala', 'pana', 'cheie', 'bat', m.ev && 'bucla', !liber && 'medic', 'punct', 'geam', 'peel', 'foa', 'dep', 'cil', 'plaf', 'huse', !liber && 'scoate', liber && 'tai', liber && 'lov'].filter(Boolean);
  let A = null, stare = 'intro', inainte = 'merge', u = '', semne = [], coada = [], L = null, T = null, piesa = null, urm = null, viu = true, ceas = 0, tm = 0, trezit = null, altaV = false, putere = .5, linie = null, zorit = false, tasta = false;
  d.className = 'at'; d.dataset.mod = mod; d.tabIndex = -1; d.setAttribute('aria-label', M ? 'Atelier: ' + M.t : 'Atelierul liber');
  put(d, html`<div class="at__h"><button type="button" class="iconbtn" data-at="pauza" aria-label="Pauză">${icon('player-pause')}</button>${liber ? html`<p class="at__tl">Atelier liber</p>` : html`<dl class="at__v"><div><dt>Timp</dt><dd id="vT">${mmss(0)}</dd></div><div><dt>Victima</dt><dd id="vV">100 %</dd></div>${!pas && html`<div><dt>Greșeli</dt><dd id="vG">0</dd></div>`}</dl>`}<button type="button" class="at__x" data-at="raze" aria-pressed="false">${icon('stack-2')}<span>Sub tablă</span></button></div>
    <div class="at__s"><div class="at__3"><div class="load"><i></i><p>Se aduce mașina…</p></div></div><p class="at__m" role="status" hidden></p><div class="at__q"><ul class="at__g" hidden>${K.LEG.filter(x => x[0] !== 'p' || m.ev).map(([k, t]) => html`<li><i class="${k}"></i>${t}</li>`)}</ul><button type="button" class="at__o" data-at="alta" hidden>${icon('refresh')}Cealaltă parte</button><button type="button" class="at__a" data-at="zoreste" hidden><span></span></button><div class="at__w" hidden><span></span><i><u></u></i><button type="button" data-at="sari">Sari peste</button></div></div></div>
    <div class="at__p"><div class="at__c"></div><div class="at__u" role="group" aria-label="Unelte">${UN.map(k => html`<button type="button" class="at__b" data-u="${k}" aria-pressed="false"><img src="img/atelier/${k}.webp" alt="" width="240" height="180"><span>${K.UNELTE[k][0]}</span></button>`)}</div></div>
    <div class="at__i"></div>`);
  const Q = Object.fromEntries([['t', '#vT'], ['v', '#vV'], ['g', '#vG'], ['st', '.at__3'], ['mes', '.at__m'], ['asta', '.at__a'], ['leg', '.at__g'], ['alta', '.at__o'], ['luc', '.at__w'], ['card', '.at__c'], ['un', '.at__u'], ['pan', '.at__i'], ['raze', '.at__x'], ['jos', '.at__p']].map(([k, s]) => [k, $(s, d)])), scrie = (e, t) => { if (e && e.textContent !== t) e.textContent = t; };

  /* panoul de început și pauza */
  const panou = fel => {
    if (fel === 'pauza' && stare !== 'pauza') inainte = stare; stare = fel; Q.pan.hidden = false; const bun = A !== false;
    put(Q.pan, html`<div class="at__f"><h2>${fel === 'pauza' ? 'Pauză' : M ? M.t : 'Atelier liber'}</h2>${!bun ? html`<p>Browserul acesta nu poate afișa mașina 3D. Încearcă alt browser sau alt telefon. Pașii și tehnicile sunt în ghid.</p>` : fel === 'pauza' ? html`<p>${liber ? 'Mașina te așteaptă așa cum ai lăsat-o.' : `Au trecut ${mmss(j.t)}. Ceasul stă cât ești în pauză.`}</p>` : html`<p>${M ? M.o : 'Tai, lovești și desfaci ce vrei. Fără ceas și fără punctaj.'}${M && (pas ? ' Îți spun fiecare pas și de ce îl faci.' : ` Ai ca reper ${m.tinta} minute.`)}</p>`}${bun && lista(K.COMENZI)}<div class="btnrow btnrow--fill">${bun && html`<button type="button" class="btn btn--big" data-at="merge" ${A ? '' : raw('disabled')}>${fel === 'pauza' ? 'Continuă' : A ? 'Începe' : 'Se aduce mașina…'}</button>`}${!bun && html`<a class="btn btn--big" href="#/ghid/descarcerare/tehnici">Deschide ghidul</a>`}<button type="button" class="btn btn--line btn--big" data-at="iesi">${fel === 'pauza' ? (liber ? 'Închide' : 'Renunță') : 'Înapoi'}</button></div><button type="button" class="textbtn" data-at="mut">${icon(muted() ? 'volume-off' : 'volume')}${muted() ? 'Pornește sunetul' : 'Oprește sunetul'}</button></div>`);
    ($('[data-at=merge]:not(:disabled)', Q.pan) || $('[data-at=iesi]', Q.pan)).focus({ preventScroll: true });
  };
  const porneste = () => { if (!A) return; const prima = stare === 'intro'; stare = prima ? 'merge' : inainte; Q.pan.hidden = true; try { audio(); } catch { /* fără sunet */ } trezit ||= awake(); d.focus({ preventScroll: true }); if (prima) { pasul(); card(); if (!pas) zi(liber ? 'Alege o unealtă sau atinge mașina.' : 'Ceasul merge. Alege prima unealtă.'); } if (stare === 'lucru') A.porneste(); }, pauza = () => { if (stare === 'merge' || stare === 'lucru') panou('pauza'); };

  /* mesaje și cifre */
  const zi = (t, l = '', s = 0) => { Q.mes.textContent = t; Q.mes.dataset.l = l; Q.mes.hidden = false; tm = s || 2.4 + t.length / 16; };
  const hud = () => { if (!liber) { scrie(Q.t, mmss(j.t)); Q.t.dataset.l = !pas && j.t > m.tinta * 60 ? 'w' : ''; scrie(Q.v, Math.ceil(j.viata) + ' %'); Q.v.dataset.l = j.viata < 35 ? 'a' : j.viata < 60 ? 'w' : ''; scrie(Q.g, String(j.erori.length)); } const as = j.medic === 1 && stare !== 'intro'; Q.asta.hidden = !as; if (as) scrie($('span', Q.asta), `Așteaptă paramedicul: ${Math.ceil(j.medicT)} s`); };
  const intampla = l => { for (const e of l) { if (e === 'medic') { A.puneMedic(); zorit = false; zi(K.EV.medic, 'bun'); if (pas) { pasul(); card(); marcheaza(); } } else zi(K.EV[e], e === 'stare75' ? 'warn' : 'alert'); } if (j.mort) incheie(); };

  /* ce urmează: în modul „Pas cu pas” este singurul lucru pe care îl poți face */
  const pasul = () => { urm = pas ? X.urmeaza(j) : null; $$('.at__b', Q.un).forEach(b => { const k = b.dataset.u, acum = Boolean(urm && urm.u === k); b.classList.toggle('is-acum', acum && u !== k); b.classList.toggle('is-gol', k !== 'tai' && k !== 'lov' && !bune(k).length); b.setAttribute('aria-pressed', u === k ? 'true' : 'false'); }); };
  const stalpBun = la => { for (let t = .04; t < .97; t += .04) if (!X.poate(j, { u: 'foa', la, t }).nu) return true; return false; };
  const merge = (k, la) => (k === 'foa' && eStalp(la) ? stalpBun(la) : !X.poate(j, { u: k, la }).nu);
  const bune = k => { const l = (TINTE[k] || []).filter(la => merge(k, la)); if (!pas || !urm || urm.u !== k) return l; return urm.de === 'cale' || urm.de.startsWith('pene') ? l.filter(la => la[0] !== 'B') : l.filter(la => la === urm.la); };

  /* semnele de pe mașină */
  const curata = () => { semne.forEach(s => s.e.scoate()); semne = []; };
  const marcheaza = () => {
    curata(); if (!A || !u || T || stare === 'gata') { altele(); return; }
    for (const la of bune(u)) { if (L && L.act.u === u && L.act.la === la) continue; const { p, n } = A.loc(u, la), e = A.pl.eticheta(K.semn(u, la), p, { cls: 'at__e', tag: 'button', ax: la === 'minus' ? '-125%' : la === 'plus' ? '25%' : '-50%' }); e.el.dataset.la = la; e.el.setAttribute('aria-label', `${K.UNELTE[u][0]}: ${K.loc(u, la)}`); e.el.classList.toggle('is-acum', pas); e.el.classList.toggle('is-rand', coada.includes(la)); semne.push({ la, e, p, z: n.x || n.y ? 0 : n.z }); } altele();
  };
  // semnele de pe latura care nu se vede stau ascunse; un buton te duce la ele
  const vede = s => !s.z || (A.pl.camera.position.z - s.p.z) * s.z > .05, altele = () => { if (!A) return; let ap = 0, dep = 0; for (const s of semne) { s.e.viz = vede(s); s.e.viz ? ap++ : dep++; } const v = dep > 0 && stare !== 'gata'; if (v !== altaV) { altaV = v; Q.alta.hidden = !v; } return ap; };
  const aici = () => { const a = A.pl.vedere().az, z = Math.cos(a); return Math.abs(z) < .15 ? -1 : Math.sign(z); };
  const priveste = la => { if (['cala', 'pana', 'punct', 'dep', 'foa', 'peel'].includes(u) && !pas && la.length === 2 && la !== 'LN' && la !== 'PB') A.latura(la[1] === 'S' ? -1 : 1); else if (pas && (u === 'cala' || u === 'pana')) A.latura(la[1] === 'S' ? -1 : 1); else A.priveste(u, la); };
  // unealta se îndreaptă spre primul loc bun, de preferat pe latura la care te uiți deja
  const spre = (doar = false) => { const q = aici(), l = semne.map(s => s.la).filter(la => !coada.includes(la)); if (!l.length) return; const la = l.find(x => (x.at(-1) === 'S' ? -1 : 1) === q && x.length === 2) || l[0]; if (doar && semne.some(s => s.la === la && s.e.viz && s.z)) return; priveste(la); };

  /* cartonașul de sub mașină: pasul, unealta, piesa atinsă sau tăietura */
  const card = () => {
    d.classList.toggle('are-taie', Boolean(T)); if (T) return; let t = '', x = '', b = '';
    if (piesa) { const [n, s, l] = piesa; t = n; x = s; b = html`<div class="at__cb">${l.map(([k, la]) => html`<button type="button" class="btn btn--sm btn--line" data-at="cu" data-k="${k}" data-la="${la || ''}">${K.UNELTE[k][0]}</button>`)}<button type="button" class="iconbtn" data-at="lasa" aria-label="Închide">${icon('x')}</button></div>`; }
    else if (u === 'tai' || u === 'lov') { t = K.UNELTE[u][0]; x = K.UNELTE[u][1]; if (u === 'lov') b = html`<div class="at__cb seg">${[[.2, 'Ușor'], [.5, 'Tare'], [1, 'Foarte tare']].map(([v, n]) => html`<button type="button" data-at="putere" data-v="${v}" aria-pressed="${v === putere ? 'true' : 'false'}">${n}</button>`)}</div>`; }
    else if (pas && urm) { [t, x] = K.DE[urm.de]; if (urm.u === 'asteapta') b = html`<div class="at__cb"><button type="button" class="btn btn--sm" data-at="zoreste">Așteaptă</button></div>`; else if (u !== urm.u) b = html`<div class="at__cb"><button type="button" class="btn btn--sm" data-at="arata">Arată-mi</button></div>`; }
    else if (u) [t, x] = K.UNELTE[u]; else { t = liber ? 'Atelier liber' : 'Ce faci acum?'; x = 'Alege o unealtă sau atinge mașina, ca să afli ce piesă este.'; }
    if (!pas && !liber && !b) b = html`<div class="at__cb"><button type="button" class="btn btn--sm btn--line" data-at="indiciu">Indiciu, −${X.GRESELI.indiciu[0]} p</button></div>`; if (liber && !b) b = html`<div class="at__cb"><button type="button" class="btn btn--sm btn--line" data-at="iar">De la capăt</button></div>`;
    put(Q.card, html`<div><b>${t}</b><p>${x}</p></div>${b}`);
  };

  /* alegi o unealtă, apoi un loc */
  const alege = (k, { zboara = true } = {}) => {
    if (stare !== 'merge' && stare !== 'lucru') return; piesa = null; if (T) inchideTaietor(); if (k === u || !k) { u = ''; coada = []; pasul(); card(); marcheaza(); return; }
    if (pas && urm && urm.u !== k) { if (urm.u === 'asteapta') zi(K.DE.asteapta[1], 'warn'); else zi(`Încă nu. Acum: ${K.DE[urm.de][0].toLowerCase()}.`, 'warn'); return; }
    if (k !== 'tai' && k !== 'lov' && !bune(k).length) { const nu = TINTE[k].map(la => X.poate(j, { u: k, la, t: .5 }).nu).filter(Boolean), c = { dep: ['stalpB', 'usaSpate'], foa: ['plecat'] }[k] || [], x = nu.find(n => !c.includes(n)) || nu[0]; zi(K.NU[x] || K.NU.gata, 'warn'); return; }
    u = k; coada = []; pasul(); card(); marcheaza(); if (zboara) spre(); if (k === 'peel' || k === 'foa') Q.mes.hidden = true;
  };
  const atinge = la => { if (stare === 'lucru') { if (u === 'foa' && eStalp(la)) return; const i = coada.indexOf(la); if (i < 0) coada.push(la); else coada.splice(i, 1); semne.find(s => s.la === la)?.e.el.classList.toggle('is-rand', i < 0); return; } if (stare !== 'merge') return; if (u === 'foa' && eStalp(la)) taietor(la); else lucreaza({ u, la }); };

  /* lucrul: timpul intervenției merge de douăsprezece ori mai repede */
  const lucreaza = act => {
    const r = X.poate(j, act); if (r.nu) { zi(K.NU[r.nu], 'warn'); return; } piesa = null; stare = 'lucru'; const blocata = act.u === 'dep' && j.usa[act.la] === 'blocata', aproape = !(['cala', 'pana'].includes(act.u) || (liber && calm()));
    if (aproape) A.priveste(act.u, act.la, act.t, { ms: 520 }); L = { act, d: r.d, k: 0, s: PROBA && !window.proba.lent ? .05 : calm() ? .5 : Math.max(.9, r.d / 12), lu: null, dupa: aproape && !(PROBA && !window.proba.lent) && !calm() ? .42 : 0, blocata, rapid: 1 }; marcheaza(); Q.luc.hidden = false; scrie($('span', Q.luc), K.UNELTE[act.u][0]); $('u', Q.luc).style.width = '0'; $('[data-at=sari]', Q.luc).hidden = L.s < 2; d.classList.add('is-lucru'); A.porneste();
  };
  const cadru = dt => {
    if (stare !== 'lucru' || !L) return; if (L.dupa > 0) { L.dupa -= dt; return; } if (!L.lu) L.lu = A.lucru(L.act); const dk = Math.min(1 - L.k, dt / L.s * L.rapid); L.k += dk; intampla(X.trece(j, dk * L.d)); if (j.mort || !viu) return; L.lu.pas(L.k, dt); $('u', Q.luc).style.width = L.k * 100 + '%'; hud(); if (L.k >= .9999) termina();
  };
  const termina = () => {
    const l = L, tb = l.act.t != null ? j.tb[l.act.la[0]] : 0, n = j.jurnal.length, r = X.gata(j, l.act); if (j.jurnal[n]) Object.assign(j.jurnal[n], { blocata: l.blocata, tb, plafon: j.plafon }); l.lu.gata(r); L = null; stare = 'merge'; Q.luc.hidden = true; d.classList.remove('is-lucru'); hud(); const er = r.er.filter(e => e !== 'stop');
    if (er.length) { const e = er.find(x => x === 'butelie' || x === 'pretens') || er[0], g = K.GRES[e]; zi(`${r.f === 'bum' ? K.EV[e] : g[0]} ${g[1]}`, 'alert'); try { navigator.vibrate?.([60, 40, 60]); } catch { /* fără vibrații */ } } else if (r.f === 'buclaVie') zi(K.EV.buclaVie, 'warn'); else if (l.act.u === 'medic') zi('Paramedicul intră și ajunge la capul victimei.'); else zi(K.facut({ ...l.act, h: l.act.t }, { tb, plafon: j.plafon, blocata: l.blocata }) + '.', 'bun');
    if (j.scos || j.mort) { incheie(); return; } pasul();
    if (pas && urm && urm.u !== u) { u = ''; pasul(); } if (u && !bune(u).length) { u = ''; coada = []; pasul(); } card(); marcheaza();
    while (coada.length) { const la = coada.shift(); if (!X.poate(j, { u, la }).nu) { lucreaza({ u, la }); return; } }
    lang();
    if (u) setTimeout(() => { if (viu && stare === 'merge' && u && !T) spre(pas ? false : !['bat', 'bucla'].includes(u) && semne.length > 0 && altele() > 0 && ['cala', 'pana'].includes(u)); }, PROBA ? 0 : 520); else if (['foa', 'peel', 'dep', 'cil', 'geam', 'plaf', 'punct', 'bat', 'bucla', 'cheie'].includes(l.act.u)) setTimeout(() => { if (viu && stare === 'merge' && !u && !piesa) A.general(800, aici() < 0 ? 2.45 : .7); }, PROBA ? 0 : 1100);
  };
  const incheie = () => { if (stare === 'gata') return; stare = 'gata'; L = null; Q.luc.hidden = true; curata(); altele(); if (T) inchideTaietor(); d.classList.remove('is-lucru'); if (j.mort) zi(K.EV.stop, 'alert', 9); setTimeout(() => { if (!viu) return; inchide(); gata(j); }, PROBA ? 80 : 2600); };

  /* tăierea unui stâlp: alegi înălțimea, vezi ce este dedesubt, abia apoi tai */
  const verdict = () => { const { la, t } = T, s = j.stalp[la], cm = Math.round(Math.min(...X.zone(j, la).flatMap(([a, b]) => [Math.abs(t - a), Math.abs(t - b)])) * j.L[la[0]] * 100), z = X.lovit(j, la, t), nu = X.poate(j, { u: 'foa', la, t }).nu; if (nu) return ['w', K.NU[nu], false]; if (!s.peel) return ['w', 'Capitonajul este pus: nu știi ce tai.', true]; if (z) return ['a', z === 'butelie' ? 'Aici este butelia airbagului.' : 'Aici este pretensionatorul centurii.', true]; if (la[0] !== 'C' && !X.sus(j, la, t) && t >= j.tb[la[0]] * .8) return ['w', 'Tăietura de aici nu ajută: ori sus, ori la bază.', true]; return cm < 4 ? ['w', `La ${cm} cm de semnul roșu. Mută-te puțin.`, true] : ['b', cm < 40 ? `Loc bun, la ${cm} cm de semnul roșu.` : 'Loc bun.', true]; };
  const muta = t => { T.t = Math.round(Math.min(.97, Math.max(.03, t)) * 1000) / 1000; A.inel(T.la, T.t); const [l, tx, da] = verdict(), v = $('.at__tz', Q.card); v.dataset.l = l; scrie($('span', v), tx); $('use', v)?.setAttribute('href', $('use', v).getAttribute('href').replace(/#.*/, l === 'b' ? '#check' : '#alert-triangle')); const r = $('input', Q.card); if (+r.value !== Math.round(T.t * 1000)) r.value = Math.round(T.t * 1000); r.setAttribute('aria-valuetext', tx); $('[data-at=taie]', Q.card).disabled = !da; T.e.el.dataset.l = l; };
  const taietor = la => {
    curata(); altele(); const t = pas && urm?.la === la ? urm.t : la[0] === 'C' ? .5 : .75; T = { la, t, e: null }; T.e = A.pl.eticheta(html`${icon('scissors')}`, () => A.loc('foa', la, T.t).p, { cls: 'at__tm', ax: '1.75rem' }); A.priveste('foa', la, la[0] === 'C' ? .5 : .62, { d: 2.6 }); d.classList.add('are-taie');
    put(Q.card, html`<div class="at__t"><div><b>${Sus(K.stalp(la))}</b><p>Trage inelul pe stâlp sau mută cursorul.</p></div><p class="at__tz">${icon('check')}<span></span></p><label class="at__r"><span>${la[0] === 'C' ? 'aripă' : 'prag'}</span><input type="range" min="30" max="970" step="5" value="${Math.round(t * 1000)}" aria-label="Înălțimea tăieturii"><span>plafon</span></label><div class="btnrow btnrow--fill"><button type="button" class="btn btn--line" data-at="inapoi">Înapoi</button><button type="button" class="btn" data-at="taie">${icon('scissors')}Taie aici</button></div></div>`); muta(t); $('input', Q.card).focus({ preventScroll: true });
  };
  const inchideTaietor = () => { if (!T) return; T.e.scoate(); T = null; A.inel(); card(); };
  Q.card.addEventListener('input', e => { if (T && e.target.type === 'range') muta(+e.target.value / 1000); });

  /* degetul pe mașină: piesa atinsă, inelul de pe stâlp, tăietura liberă, lovitura */
  const PE = { usa: 'usa', geam: 'geam', stalp: 'stalp', aripa: 'aripa', sfert: 'sfert', prag: 'prag', roata: 'roata' }, numeste = tag => { const [, k, r] = tag.match(/^(usa|geam|stalp|aripa|sfert|prag|roata|arc)(.*)$/) || [0, tag, '']; if (k === 'arc') return ['roata', '']; if (k === 'geam') return [r === 'PB' || r === 'LN' ? 'geam' + r : 'geam', r]; if (k === 'stalp') return ['stalp' + r[0], r]; return [k, r]; };
  const TA = { peel: ['stalpA', 'stalpB', 'stalpC'], foa: ['stalpA', 'stalpB', 'stalpC'], dep: ['usa'], punct: ['geam', 'geamLN', 'geamPB'], geam: ['geamPB'], pana: ['roata'], plaf: ['plafon'], cil: ['bord'], medic: ['victima'], scoate: ['victima'], bucla: ['bucla'] };
  const locul = (k, f, r) => { if (!TA[k]?.includes(f)) return null; const la = k === 'plaf' ? 'plafon' : k === 'cil' ? 'S' : ['medic', 'scoate', 'bucla'].includes(k) ? k : f === 'geamLN' ? 'LN' : f === 'geamPB' ? 'PB' : r; return la && bune(k).includes(la) ? la : null; };
  const langa = e => { let b = 58, r = null; for (const s of semne) { if (s.e.el.hidden) continue; const q = s.e.el.getBoundingClientRect(), k = Math.hypot(e.clientX - q.left - q.width / 2, e.clientY - q.top - q.height / 2); if (k < b) { b = k; r = s.la; } } return r; };
  const atins = (h, e) => {
    if (u && !T) { const la = langa(e); if (la) { atinge(la); return; } } if (stare !== 'merge') return; if (!h) { if (piesa) { piesa = null; card(); } return; } if (u === 'lov') { A.loveste(h, putere); pasul(); return; } if (u === 'tai') return; if (T) { if (h.tag === 'stalp' + T.la && h.rest) muta(A.peStalp(T.la, h.rest)); return; }
    const [f, r] = numeste(h.tag), D = K.PIESE[f]; if (u) { const la = locul(u, f, r); if (la) { atinge(la); return; } } if (!D) return; const q = r ? (f === 'usa' ? Sus(K.USA[r] || D[0]) : f === 'geam' ? Sus(K.GEAM[r]) : /^stalp/.test(f) ? Sus(K.stalp(r)) : D[0]) : D[0];
    const l = D[2].filter(k => UN.includes(k)).map(k => [k, locul(k, f, r)]).filter(([k, la]) => (la || ['cala', 'bat', 'cil', 'foa'].includes(k)) && bune(k).length && (la || k !== 'foa' || (f === 'usa' && bune('foa').includes(r)))).map(([k, la]) => [k, la || (k === 'foa' ? r : '')]).filter(([k]) => !pas || urm?.u === k); piesa = [q, D[1], l]; if (u) { u = ''; coada = []; pasul(); marcheaza(); } card();
  };
  const pune = e => { const h = A.ce(e); return h?.rest ? h : null; };
  const apasat = e => { if (stare !== 'merge') return; if (T) { const h = A.ce(e); T.tras = h?.tag === 'stalp' + T.la; } if (u === 'tai') { const h = pune(e); linie = h ? { a: h.rest.clone(), p: h.p.clone(), n: h.n.clone(), b: null } : null; } };
  const trage = e => { if (T?.tras) { const h = A.ce(e); if (h?.tag === 'stalp' + T.la && h.rest) muta(A.peStalp(T.la, h.rest)); return true; } if (linie) { const h = pune(e); if (h) { linie.b = h.rest.clone(); linie.m = h.n; A.linie(linie.p, h.p); } return true; } return false; };
  const lasat = () => { if (T) T.tras = false; if (linie) { const l = linie; linie = null; A.linie(); if (l.b && l.a.distanceTo(l.b) > .04) { if (A.taie(l.a, l.b, l.n.add(l.m))) { A.zgomot.metal(.8); zi('Tăiat.', 'bun', 1.6); } else zi('Ajunge: ai făcut deja 24 de tăieturi pe mașina aceasta.', 'warn'); } } };

  /* butoane și taste */
  const lang = () => { if (!tasta || stare !== 'merge' || T) return; const s = semne.find(x => x.e.viz) || semne[0]; if (s) { if (!s.e.viz) A.latura(s.z, 1); let n = 0; const pune = () => { if (!viu || stare !== 'merge' || !semne.includes(s)) return; if (s.e.viz && s.e.el.style.transform && !s.e.el.hidden) s.e.el.focus({ preventScroll: true }); else if (n++ < 40) setTimeout(pune, 60); }; pune(); } else ($('.at__b.is-acum', Q.un) || $(`[data-u="${u || UN[0]}"]`, Q.un)).focus({ preventScroll: true }); };
  d.addEventListener('pointerdown', () => { tasta = false; }, true);
  on(d, 'click', '.at__e', (e, b) => atinge(b.dataset.la));
  on(d, 'click', '[data-u]', (e, b) => { alege(b.dataset.u); if (u) lang(); });
  on(d, 'click', '[data-at]', (e, b) => ({
    pauza, merge: porneste, iesi: () => { inchide(); iesi(); }, mut: () => { store.set('mut', !muted()); panou(stare); $('[data-at=mut]', d).focus(); },
    raze: () => { const v = b.getAttribute('aria-pressed') !== 'true'; b.setAttribute('aria-pressed', v ? 'true' : 'false'); Q.leg.hidden = !v; A?.raze(v); }, alta: () => { const s = semne.find(x => !x.e.viz); if (s) A.latura(s.z); }, sari: () => { if (L) L.rapid = 12; }, zoreste: () => { zorit = true; },
    arata: () => { if (urm?.u && urm.u !== 'asteapta') alege(urm.u); }, lasa: () => { piesa = null; card(); }, cu: () => { const k = b.dataset.k, la = b.dataset.la; piesa = null; if (u !== k) alege(k, { zboara: !la }); if (la && u === k) atinge(la); }, putere: () => { putere = +b.dataset.v; card(); $(`[data-v="${b.dataset.v}"]`, Q.card)?.focus(); },
    indiciu: () => { const a = X.urmeaza(j); if (!a || stare !== 'merge') return; j.indicii++; const [t, x] = K.DE[a.de]; zi(`${t}. ${x}`, '', 9); const q = $(`[data-u="${a.u}"]`, Q.un); if (q) { q.classList.add('is-acum'); setTimeout(() => q.classList.remove('is-acum'), 6000); } },
    iar: () => { inchide(); iesi('iar'); }, inapoi: () => { inchideTaietor(); marcheaza(); spre(); lang(); }, taie: () => { const { la, t } = T; if (pas && X.lovit(j, la, t)) { zi('Nu aici. Mută tăietura în afara semnului roșu.', 'alert'); return; } if (pas && urm && urm.u === 'foa' && X.sus(j, la, t) !== X.sus(j, la, urm.t)) { zi(X.sus(j, la, urm.t) ? 'Mai sus: deasupra liniei geamului.' : 'Mai jos: la baza stâlpului.', 'warn'); return; } inchideTaietor(); lucreaza({ u: 'foa', la, t }); },
  })[b.dataset.at]?.());
  const taste = e => { if (e.key === 'Enter' || e.key === ' ' || e.key === 'Tab') tasta = true; if (e.key !== 'Escape' || e.repeat) return; e.preventDefault(); if (stare === 'pauza') porneste(); else if (T) { inchideTaietor(); marcheaza(); spre(); } else if (piesa) { piesa = null; card(); } else if (u && stare === 'merge') alege(''); else pauza(); if (!d.contains(document.activeElement)) d.focus({ preventScroll: true }); }; document.addEventListener('keydown', taste, true); d.addEventListener('cancel', e => e.preventDefault()); d.addEventListener('contextmenu', e => e.preventDefault());

  /* ceasul: în timp real cât te gândești */
  let tc = performance.now(); ceas = setInterval(() => { const t = performance.now(), dt = Math.min(1, (t - tc) / 1000); tc = t; if (tm > 0 && stare !== 'pauza' && stare !== 'intro') { tm -= dt; if (tm <= 0) Q.mes.hidden = true; } if (stare !== 'merge' || liber || document.hidden) return; intampla(X.trece(j, dt * (zorit && j.medic === 1 ? 14 : 1))); if (viu) hud(); }, 200);
  const vis = () => { if (document.hidden) pauza(); }; document.addEventListener('visibilitychange', vis);
  const inchide = () => { if (!viu) return; viu = false; clearInterval(ceas); document.removeEventListener('visibilitychange', vis); document.removeEventListener('keydown', taste, true); trezit?.(); if (A) A.off(); if (d.open) d.close(); d.remove(); }; d.addEventListener('close', inchide);
  document.body.append(d); d.showModal(); panou('intro'); card(); pasul();
  import('../lib/simatelier.js').then(async S => { if (!viu) return; await new Promise(r => setTimeout(r, 30)); if (!viu) return; Q.st.replaceChildren(); A = S.atelier(Q.st, j, { col: CULORI[m.av], atins, trage, apasat, lasat, nume: M ? M.t : 'Mașina din atelier' }) || false; if (A) { A.pas = cadru; A.merge = () => stare === 'lucru'; A.pl.inainte(altele); if (PROBA) A.pl.r.setPixelRatio(.5); } panou('intro'); }).catch(e => { console.error(e); if (!viu) return; A = false; put(Q.st, html`<div class="load"><p>${navigator.onLine ? 'Mașina nu s-a putut încărca.' : 'Mașina nu a fost descărcată încă. Ai nevoie de internet prima dată.'}</p></div>`); panou('intro'); });
  if (PROBA) window.proba = { j, X, A: () => A, stare: () => stare, urm: () => X.urmeaza(j), T: () => T, u: () => u, alege, atinge, d };
  return { inchide };
}

/* ---------- raportul ---------- */
// aceeași unealtă de mai multe ori la rând stă pe un singur rând
const scurt = a => { const { u, la, h, tb } = a, s = K.loc(u, la); return u === 'cala' ? `${s.slice(12)}` : u === 'foa' && eStalp(la) ? `${s.slice(8)}${la[0] === 'C' ? '' : h > tb ? ', sus' : ', la bază'}` : u === 'foa' ? K.USA[la] : u === 'pana' ? s.replace('roata din ', '') : u === 'bat' ? la : u === 'peel' ? s.slice(8) : ['punct', 'dep'].includes(u) ? s : u === 'cil' ? 'bordul' : ''; };
const randuri = jr => { const o = []; for (const a of jr) { const l = o.at(-1); if (l && l.u === a.u) l.l.push(scurt(a)); else o.push({ u: a.u, t: a.t, l: [scurt(a)] }); } return html`<ol class="at__j">${o.map(r => html`<li><time>${mmss(r.t)}</time><span><b>${K.UNELTE[r.u][0]}</b>${r.l.some(Boolean) ? ' ' + r.l.join(' · ') : ''}</span></li>`)}</ol>`; };
// aceeași misiune, făcută fără greșeală, cu patru secunde de gândire la fiecare pas
export function reper(m, sm, j0) { const j = X.nou(m, sm); if (j0) { Object.assign(j.tb, j0.tb); Object.assign(j.L, j0.L); } for (let i = 0; i < 120 && !j.scos && !j.mort; i++) { const a = X.urmeaza(j); if (!a) break; if (a.u === 'asteapta') { X.trece(j, 4); continue; } X.trece(j, X.poate(j, a).d + 4); const n = j.jurnal.length; X.gata(j, a); j.jurnal[n].tb = a.t != null ? j.tb[a.la[0]] : 0; } return j; }

export default function (el, ctx) {
  let joc = null, F = store.get('atelier-liber', { tip: 'berlina', av: 'frontal', ev: false }); const inchide = () => { joc?.inchide(); joc = null; };
  const pagina = () => {
    const b = best(); put(el, html`<header class="band band--slim"><div><h1>Atelier de descarcerare</h1><p>O mașină lovită, un om înăuntru și uneltele echipei. Fiecare tăietură se vede, iar ceasul merge.</p></div></header>
      <div class="wrap"><ul class="ats">${K.MISIUNI.map(n => { const m = X.MIS[n.id]; return html`<li class="ats__c"><img src="img/atelier/m-${n.id}.webp" alt="" width="720" height="450"><div class="ats__t"><h2>${n.t}</h2><p>${n.d}</p><p class="ats__r"><span>${n.g}</span><span>${m.tinta} minute</span>${b[n.id] != null && html`<span>Cel mai bun: ${b[n.id]} p</span>`}</p></div><div class="btnrow btnrow--fill"><a class="btn" href="#/atelier/${n.id}/pas" aria-label="${n.t}, pas cu pas">Pas cu pas</a><a class="btn btn--line" href="#/atelier/${n.id}/singur" aria-label="${n.t}, fără ajutor">Fără ajutor</a></div></li>`; })}</ul>
      <section class="ats__l"><img src="img/atelier/m-liber.webp" alt="" width="720" height="450" loading="lazy"><form id="lib"><h2>Atelier liber</h2><p>Alegi mașina și accidentul, apoi tai, lovești și desfaci ce vrei. Fără ceas.</p><fieldset><legend>Mașina</legend><div class="seg seg--fill">${K.TIP.map(([k, t]) => html`<label><input type="radio" name="tip" value="${k}" ${F.tip === k ? raw('checked') : ''}>${t}</label>`)}</div></fieldset><fieldset><legend>Accidentul</legend><div class="seg seg--fill">${K.ACC.map(([k, t]) => html`<label><input type="radio" name="av" value="${k}" ${F.av === k ? raw('checked') : ''}>${t}</label>`)}</div></fieldset><label class="switch"><span>Mașină electrică</span><input type="checkbox" name="ev" ${F.ev ? raw('checked') : ''}></label><button class="btn btn--big btn--wide">Deschide atelierul</button></form></section>
      <section class="ats__p"><h2>Ordinea pe care o repeți</h2><ol class="steps">${K.PASI.map(([a, t]) => html`<li><b>${a}</b> ${t}</li>`)}</ol><p><a href="#/ghid/descarcerare/tehnici">Tehnicile, în ghid</a></p><p class="muted">Cât lucrează echipa, ceasul merge de 12 ori mai repede. Duratele și starea victimei sunt simplificate pentru antrenament.</p></section></div>`);
    $('#lib', el).onsubmit = e => { e.preventDefault(); const f = new FormData(e.target); F = { tip: f.get('tip'), av: f.get('av'), ev: f.has('ev') }; store.set('atelier-liber', F); location.hash = `#/atelier/liber/${F.tip}-${F.av}${F.ev ? '-ev' : ''}`; };
  };
  const raport = (id, mod, sm, j) => {
    const M = K.MISIUNI.find(x => x.id === id), g = X.nota(j), pas = mod === 'pas', b = best(), nou = !pas && !j.mort && (b[id] == null || g.p > b[id]), R = reper(j.m, sm, j), cap = [...new Set(j.erori.map(e => e.k))]; if (nou) { b[id] = g.p; store.set('atelier-niv', b); store.set('rec-atelier', Object.values(b).reduce((a, x) => a + x, 0)); }
    const rand = (t, p, x) => html`<li><b>${t}</b><span class="at__pt">−${p} p</span>${x && html`<p>${x}</p>`}</li>`, min = Math.ceil(j.t / 60 - j.m.tinta);
    put(el, html`<header class="band band--slim"><div><h1>${pas ? `${M.t}: gata în ${mmss(j.t)}` : `${g.p} din 100 de puncte`}</h1><p>${j.mort ? 'Victima a intrat în stop cardiac înainte să o scoți.' : pas ? 'Ai trecut prin toți pașii. Acum încearcă fără ajutor.' : `Victima este pe targă după ${mmss(j.t)}.`} ${pas || j.mort ? '' : nou ? 'Este cel mai bun rezultat al tău aici.' : b[id] != null ? `Cel mai bun: ${b[id]} p.` : ''}</p></div></header>
      <div class="wrap"><div class="btnrow lbr__b">${pas ? html`<a class="btn btn--big" href="#/atelier/${id}/singur">Fără ajutor</a><button type="button" class="btn btn--line btn--big" data-atr="iar">${icon('refresh')}Încă o dată</button>` : html`<button type="button" class="btn btn--big" data-atr="iar">${icon('refresh')}Încă o dată</button><a class="btn btn--line btn--big" href="#/atelier/${id}/pas">Pas cu pas</a>`}<a class="btn btn--line btn--big" href="#/atelier">Altă misiune</a></div>
      <div class="grid atr">${!pas && html`<div class="grid"><dl class="vals"><div class="val"><dt>Timp</dt><dd>${mmss(j.t)}</dd></div><div class="val"><dt>Reper</dt><dd>${j.m.tinta} <small>min</small></dd></div><div class="val"><dt>Victima</dt><dd>${Math.ceil(j.viata)} <small>%</small></dd></div><div class="val"><dt>Greșeli</dt><dd>${j.erori.length}</dd></div></dl>
        <section class="sheet"><h2>${g.p === 100 ? 'Fără nicio greșeală' : 'Ce te-a costat'}</h2>${g.p === 100 ? html`<p>Ordinea a fost bună, victima a ajuns la timp pe targă.</p>` : html`<ul class="at__e2">${cap.map(k => { const c = j.erori.filter(e => e.k === k).length, G = K.GRES[k]; return html`<li><b>${G[0]}${c > 1 ? ` De ${c} ori.` : ''}</b><span class="at__pt">−${X.GRESELI[k][0] * c} p</span><p>${G[1]} <a href="#/ghid/descarcerare/${G[2]}">${K.CAP[G[2]]}</a></p></li>`; })}${g.timp > 0 && rand('Timpul', g.timp, `Cu ${cate(min, 'un minut', 'minute')} peste reperul de ${j.m.tinta} minute.`)}${g.viata > 0 && rand('Starea victimei', g.viata, 'Fără paramedic lângă ea, starea scade de trei ori mai repede.')}${g.indicii > 0 && rand(cate(j.indicii, 'Un indiciu', 'indicii'), g.indicii)}</ul>`}</section></div>`}
        <section class="sheet"><h2>Ce ai făcut</h2>${j.jurnal.length ? randuri(j.jurnal) : html`<p>Nu ai apucat să lucrezi.</p>`}</section><section class="sheet"><h2>Ordinea recomandată</h2>${randuri(R.jurnal)}<p class="muted">Timpii includ patru secunde de gândire la fiecare pas.</p></section></div></div>`);
    scrollTo(0, 0); const h = $('h1', el); h.tabIndex = -1; h.focus({ preventScroll: true }); $('[data-atr=iar]', el).onclick = () => porneste(id, mod);
  };
  const porneste = (id, mod) => { inchide(); const sm = samanta(); joc = intra({ id, mod, m: X.MIS[id], sm }, { gata: j => raport(id, mod, sm, j), iesi: () => { location.hash = '#/atelier'; if (location.hash === '#/atelier') pagina(); } }); };
  const ruta = sub => {
    const [id, x] = (sub || '').split('/'); inchide(); if (id === 'liber') { const [tip, av, ev] = (x || '').split('-'); pagina(); if (!K.TIP.some(t => t[0] === tip) || !K.ACC.some(t => t[0] === av)) return; const m = { tip, av, ev: ev === 'ev', sev: 0, tinta: 0, plan: [] }, dn = () => { joc = intra({ id: 'liber', mod: 'liber', m, sm: samanta() }, { gata: () => {}, iesi: f => { if (f === 'iar') dn(); else location.hash = '#/atelier'; } }); }; dn(); return; }
    pagina(); if (X.MIS[id]) porneste(id, x === 'pas' ? 'pas' : 'singur');
  };
  ruta(ctx.sub); return { route: sub => { ruta(sub); scrollTo(0, 0); }, off: inchide };
}
