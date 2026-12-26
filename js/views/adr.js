import { html, put, $, $$, icon, on, seg, segs } from '../lib/dom.js';
import { nr, metri } from '../lib/fmt.js';
import { store } from '../lib/store.js';
import { share, toast } from '../lib/ui.js';
import { log } from '../lib/jurnal.js';
import { load, find, cuNumar, numele, hinOf, kemler, CIFRE, CLS, ETI, romb, placa, placaInput, ghidDist, apaRea, REC, T3, VANT, eNoapte } from '../lib/adr.js';
import { legaPlaca } from '../lib/placa.js';

const DES = [['1202', 'Motorină'], ['1203', 'Benzină'], ['1965', 'GPL, amestec'], ['1978', 'Propan'], ['1971', 'Metan comprimat'], ['1972', 'Metan lichid (GNL)'], ['1005', 'Amoniac'], ['1017', 'Clor'], ['1789', 'Acid clorhidric'], ['1830', 'Acid sulfuric'], ['1824', 'Sodă caustică'], ['1791', 'Hipoclorit (clor lichid)'], ['3257', 'Bitum fierbinte'], ['1942', 'Azotat de amoniu'], ['1073', 'Oxigen lichid'], ['1977', 'Azot lichid'], ['2187', 'Dioxid de carbon lichid'], ['1049', 'Hidrogen'], ['1170', 'Etanol'], ['1230', 'Metanol'], ['1263', 'Vopsele'], ['3480', 'Baterii litiu-ion'], ['1950', 'Aerosoli'], ['3082', 'Periculos pentru mediu, lichid']];
const TITLU = { hf: 'Incendiu sau explozie', hh: 'Sănătate', s: 'Întâi de toate', p: 'Îmbrăcăminte de protecție', e: 'Izolare și evacuare', f: 'Stingere', l: 'Scurgere', a: 'Prim ajutor' };
const PRIM = ['Sună la 112 și spune personalului medical despre ce substanță e vorba.', 'Mută victima la aer curat, dacă o poți face fără să te expui.', 'Dacă nu respiră, nu face respirație gură la gură: folosește balon sau mască cu supapă unidirecțională.', 'Fără puls sau fără balon la îndemână: compresiuni toracice continue, cu verificarea pulsului la 2 minute.', 'Dacă respiră greu, dă oxigen.', 'Scoate și izolează hainele și încălțămintea contaminate.', 'Pielea sau ochii atinși: spală cu apă curgătoare cel puțin 20 de minute; la substanțe corozive, cel puțin 30.', 'Ține victima liniștită, la cald și sub observație. Efectele pot apărea mai târziu.'];

const lista = (db, ids) => html`<ul class="dots">${ids.map(i => html`<li>${db.G.s[i]}</li>`)}</ul>`;
const sect = (db, g, c, h) => { const b = db.G.g[g].b.find(x => x[0] === c); return b ? html`<section class="adrs">${h !== '' && html`<h3>${h || TITLU[c]}</h3>`}${b[1].map(([t, ids]) => html`${t && (h === '' ? html`<h3 class="h4">${t}</h3>` : html`<h4>${t}</h4>`)}${lista(db, ids)}`)}</section>` : ''; };

export default async function (el, ctx) {
  const db = await load(); let off = null;
  const route = (sub, q) => { off?.(); off = null; el.replaceChildren(); scrollTo(0, 0); $('#back').href = sub ? '#/adr' : '#/interventie'; const [a, b] = sub.split('/'); if (a === 'ghid') ghid(el, db, b); else if (a) off = fisa(el, db, a) || null; else off = cauta(el, db, q) || null; };
  route(ctx.sub, ctx.q);
  return { route, off: () => off?.() };
}

/* ---------- căutare ---------- */
function cauta(el, db, q) {
  put(el, html`<header class="band band--slim"><div><h1>Substanțe periculoase</h1><p>${nr(db.rows.length)} de poziții din ADR, cu ghidurile de intervenție ERG 2024 în română.</p></div></header>
  <div class="wrap"><div class="grid grid--main"><div>
    <label class="find">${icon('search')}<input class="inp" type="search" id="q" placeholder="Număr ONU sau denumire" value="${q?.get('q') || ''}" autocomplete="off" enterkeyhint="search"><button type="button" class="iconbtn find__x" aria-label="Șterge" hidden>${icon('x')}</button></label>
    <div id="res" class="top1" aria-live="polite"></div></div>
    <aside class="sheet"><h2>Cum citești placa</h2><div class="cum">${placa('X423', '1428', 'placa--l')}<ul class="dots"><li>Sus: numărul de pericol. Prima cifră arată pericolul principal.</li><li>O cifră dublată înseamnă pericol mai mare: 33 arde mai ușor decât 30.</li><li>X în față: reacționează periculos cu apa.</li><li>Jos: numărul ONU, același peste tot în lume.</li></ul></div>
      <table class="tbl"><tbody>${CIFRE.map(([c, t]) => html`<tr><th scope="row" class="cif">${c}</th><td>${t}</td></tr>`)}</tbody></table>
      <a class="btn btn--line" href="#/bleve">${icon('flame')}Butelii și cisterne GPL în foc</a></aside></div></div>`);
  const i = $('#q', el), x = $('.find__x', el), res = $('#res', el);
  const row = r => html`<li><a class="row" href="#/adr/${r.un}">${placa(hinOf(r), r.un, 'placa--s')}<span class="row__t"><b>${numele(r)}</b><span>${kemler(hinOf(r)) || CLS[r.cls] || ''}</span></span>${icon('chevron-right')}</a></li>`;
  const draw = () => {
    const v = i.value.trim(); x.hidden = !v; history.replaceState(history.state, '', v ? '#/adr?q=' + encodeURIComponent(v) : '#/adr');
    if (!v) { put(res, html`<h2 class="mini">Des întâlnite pe drum și în depozite</h2><ul class="rows rows--adr">${DES.map(([n, t]) => { const r = db.by.get(n); return html`<li><a class="row" href="#/adr/${n}">${placa(hinOf(r), n, 'placa--s')}<span class="row__t"><b>${t}</b></span></a></li>`; })}</ul>`); return; }
    // două sau trei cifre pot fi și numărul de sus de pe placă
    const h = v.toUpperCase().replace(/^COD\s+/, ''), k = /^(X\d|[2-9])\d{1,2}$/.test(h) ? kemler(h) : '', a = k ? cuNumar(db, h) : [], g = find(db, v, 60), f = g.length ? g : a.slice(0, 60), n = g.length ? a.length : 0;
    const sus = k ? html`<div class="note note--info">${icon('info-circle')}<div><p><b>${h} sus pe placă:</b> ${k}.</p>${n > 0 && !/^cod/i.test(v) && !h.startsWith('X') && html`<button type="button" class="btn btn--line" data-cod="${h}">Arată substanțele cu ${h} sus</button>`}</div></div>` : '';
    put(res, html`${sus}${f.length ? html`<ul class="rows">${f.map(row)}</ul>${f.length === 60 && html`<p class="muted top1">Sunt mai multe rezultate. Scrie încă un cuvânt.</p>`}` : html`<div class="note note--info">${icon('info-circle')}<div><p><b>Nimic pentru „${v}”</b></p><p>Încearcă numărul de pe placă sau o singură parte din denumire.</p></div></div>`}`);
  };
  res.onclick = e => { const b = e.target.closest('[data-cod]'); if (b) { i.value = 'cod ' + b.dataset.cod; draw(); scrollTo(0, 0); } };
  i.oninput = draw; x.onclick = () => { i.value = ''; draw(); i.focus(); }; i.onkeydown = e => { if (e.key === 'Enter') { const f = find(db, i.value, 1)[0]; if (f && /^\d{4}$/.test(i.value.trim())) location.hash = '#/adr/' + f.un; } };
  draw(); if (matchMedia('(min-width: 64em)').matches) i.focus();
}

/* ---------- fișa unei substanțe ---------- */
function fisa(el, db, un) {
  const r = db.by.get(un.padStart(4, '0'));
  if (!r) { put(el, html`<div class="wrap"><h1>Numărul ${un} nu există în listă</h1><p>Verifică cele patru cifre de jos ale plăcii.</p><a class="btn" href="#/adr">Caută din nou</a></div>`); return; }
  const G = db.G.g[r.g], d = ghidDist(db, r.g), et = [...new Set(r.v.flatMap(v => v.et))], h = hinOf(r), t3 = T3[+r.un], S = { cat: 'mica', cand: eNoapte() ? 'noapte' : 'zi', rec: t3 ? Object.keys(t3)[1] || Object.keys(t3)[0] : '', vant: 0, var: 0 };
  document.title = `${r.un} ${numele(r)} · Ghidul pompierului`;
  const apa = apaRea(r);
  put(el, html`<header class="fisa"><div class="fisa__h">${placa(h, r.un, 'placa--l')}<div><h1>${numele(r)}</h1><p class="fisa__k">${kemler(h) || CLS[r.cls] || ''}</p><div class="romburi">${et.map(e => html`<figure>${romb(e, 62)}<figcaption>${ETI[e]}</figcaption></figure>`)}</div></div></div></header>
  <div class="wrap">
    ${r.flag === 4 && html`<div class="note note--stop">${icon('alert-triangle')}<p><b>Transportul acestei substanțe este interzis de ADR.</b></p></div>`}
    ${apa && html`<div class="note note--stop">${icon('alert-triangle')}<div><p><b>${h.startsWith('X') ? 'Reacționează periculos cu apa. Folosește apă doar cu acordul unui specialist.' : 'Reacționează cu apa.'}</b></p>${r.gaze && html`<p>În contact cu apa poate produce gaze toxice: ${r.gaze.join(', ')}.</p>`}</div></div>`}
    <div class="grid grid--main"><section class="sheet" id="dist"></section>
    <aside class="sheet"><h2>Întâi de toate</h2>${lista(db, G.b.find(x => x[0] === 's')[1][0][1])}<div class="btnrow btnrow--fill"><button type="button" class="btn" data-harta>${icon('map-2')}Pune pe hartă</button><button type="button" class="btn btn--line" data-jur>${icon('clipboard-list')}Notează în jurnal</button><button type="button" class="btn btn--line" data-sh>${icon('share')}Trimite</button></div></aside></div>
    <section class="sheet"><div class="head"><h2>Ghidul ${r.g}</h2><a href="#/adr/ghid/${r.g}">${G.t}</a></div>
      <div class="seg" role="tablist" aria-label="Ce s-a întâmplat">${[['l', 'Curge'], ['f', 'Arde'], ['a', 'Sunt victime'], ['p', 'Ce îmbrac'], ['h', 'Ce pericole are']].map(([k, t], i) => html`<button type="button" role="tab" aria-selected="${i ? 'false' : 'true'}" data-g="${k}">${t}</button>`)}</div><div id="gh" role="tabpanel"></div></section>
    <details class="sheet det"><summary><h2>Date de transport</h2></summary>${r.ro.length > 1 && html`<p>Alte denumiri: ${r.ro.slice(1).join('; ')}.</p>`}${r.en.length > 0 && html`<p>În engleză: ${r.en.join('; ')}.</p>`}
      <div class="scrollx" tabindex="0" role="region" aria-label="Date de transport, tabel"><table class="tbl tbl--num"><thead><tr><th>Cod</th><th>Grupa de ambalare</th><th>Nr. pericol</th><th>Categoria</th><th>Tunel</th></tr></thead><tbody>${r.v.map(v => html`<tr><td>${v.cod || '–'}</td><td>${v.gr || '–'}</td><td>${v.hin || '–'}</td><td>${v.cat || '–'}</td><td>${v.tun || '–'}</td></tr>`)}</tbody></table></div><p class="muted">Clasa ${r.cls || '–'}${CLS[r.cls] ? `: ${CLS[r.cls].toLowerCase()}` : ''}. Litera de tunel arată prin ce tuneluri este interzisă trecerea.</p></details>
    <p class="muted">Surse: ADR 2023 și Emergency Response Guidebook 2024, tradus. Distanțele sunt pentru primele minute; ordinul comandantului și fișa de securitate a produsului au prioritate.</p></div>`);

  const box = $('#dist', el), vals = () => {
    if (t3 && S.cat === 'mare') { const x = t3[S.rec], k = 1 + S.vant + (S.cand === 'zi' ? 0 : 3); return { izo: x[0], jos: x[k] * 1000 }; }
    const t = r.dist?.[S.var]; if (!t) return null;
    const big = S.cat === 'mare'; return { izo: t[big ? 4 : 1], jos: (S.cand === 'zi' ? t[big ? 5 : 2] : t[big ? 6 : 3]) * 1000 };
  };
  const NUME = { '': 'Obișnuit', apa: 'Vărsat în apă', uscat: 'Vărsat pe uscat' };
  const drawD = () => {
    if (r.dist) {
      const v = vals(), peste = v.jos > 11000;
      put(box, html`<h2>Cât de departe</h2><div class="fields fields--s">${r.dist.length > 1 && html`<div><h3 class="mini">Situația</h3>${seg('var', r.dist.map((x, i) => [i, NUME[x[0]] ?? x[0][0].toUpperCase() + x[0].slice(1)]), S.var)}</div>`}<div><h3 class="mini">Cât curge</h3>${seg('cat', [['mica', 'Sub 200 l'], ['mare', 'Peste 200 l']], S.cat)}</div><div><h3 class="mini">Când</h3>${seg('cand', [['zi', 'Ziua'], ['noapte', 'Noaptea']], S.cand)}</div>
        ${t3 && S.cat === 'mare' && html`<div><h3 class="mini">Din ce curge</h3>${seg('rec', Object.keys(t3).map(k => [k, REC[k]]), S.rec)}</div><div><h3 class="mini">Vântul</h3>${seg('vant', VANT.map((x, i) => [i, x[0]]), S.vant)}<p class="muted" style="margin-top:.375rem">${VANT[S.vant][1]}</p></div>`}</div>
        <div class="vals vals--2"><div class="val val--big"><span>Izolează în cerc</span><b>${nr(v.izo)}<small> m</small></b></div><div class="val val--big"><span>Protejează oamenii pe direcția vântului</span><b>${peste ? 'peste 11' : nr(v.jos / 1000, 1)}<small> km</small></b></div></div>${schema(v.izo, v.jos)}
        <p class="muted">${S.cat === 'mica' ? 'Un butoi sau o butelie mică.' : 'O cisternă sau mai multe recipiente care curg deodată.'} Dacă arde cisterna: ${metri(d.foc)} în toate direcțiile.${r.dist.length > 1 && !NUME[r.dist[0][0]] ? ' Dacă nu știi zona de pericol, ia zona A.' : ''}</p>`);
    } else put(box, html`<h2>Cât de departe</h2><div class="vals vals--1"><div class="val val--big"><span>Izolează imediat, în toate direcțiile</span><b>${nr(d.izo)}<small> m</small></b>${d.solid ? html`<span>${d.solid} m dacă este solid</span>` : ''}</div>${d.mare ? html`<div class="val val--big"><span>Scurgere mare: evacuează ${d.vant ? 'pe direcția vântului' : 'în toate direcțiile'}</span><b>${nr(d.mare)}<small> m</small></b></div>` : ''}${d.foc ? html`<div class="val val--big"><span>Arde cisterna sau vagonul: retrage-te la</span><b>${nr(d.foc)}<small> m</small></b></div>` : ''}</div>${!d.mare && html`<p class="muted">La scurgere mare, mărește distanța pe direcția vântului cât e nevoie.</p>`}`);
  };
  drawD(); segs(box, (n, v) => { S[n] = ['var', 'vant'].includes(n) ? +v : v; drawD(); });

  const gh = $('#gh', el), drawG = k => { $$('[data-g]', el).forEach(b => b.setAttribute('aria-selected', b.dataset.g === k)); put(gh, k === 'l' ? sect(db, r.g, 'l', '') : k === 'f' ? sect(db, r.g, 'f', '') : k === 'a' ? html`<section class="adrs"><h3>Pentru orice substanță</h3><ul class="dots">${PRIM.map(t => html`<li>${t}</li>`)}</ul></section>${db.G.g[r.g].b.find(x => x[0] === 'a')[1].filter(x => x[0]).map(([t, ids]) => html`<section class="adrs"><h3>${t}</h3>${lista(db, ids)}</section>`)}` : k === 'p' ? sect(db, r.g, 'p', '') : html`${sect(db, r.g, 'hf')}${sect(db, r.g, 'hh')}`); };
  drawG('l'); on(el, 'click', '[data-g]', (e, b) => drawG(b.dataset.g));
  const text = () => { const v = vals(); return `UN ${r.un} ${numele(r)}${h ? `, nr. pericol ${h}` : ''}. ` + (v ? `Izolare ${v.izo} m, protecție pe vânt ${v.jos > 11000 ? 'peste 11' : nr(v.jos / 1000, 1)} km (${S.cat === 'mica' ? 'scurgere mică' : 'scurgere mare'}, ${S.cand === 'zi' ? 'ziua' : 'noaptea'}).` : `Izolare ${d.izo} m${d.mare ? `, scurgere mare ${d.mare} m` : ''}${d.foc ? `, incendiu la cisternă ${d.foc} m` : ''}.`) + (apa ? ' Reacționează cu apa.' : ''); };
  $('[data-jur]', el).onclick = () => { log('adr', text()); toast('Notat în jurnal', ['Vezi', () => { location.hash = '#/jurnal'; }]); };
  $('[data-sh]', el).onclick = () => share({ title: `UN ${r.un}`, text: text(), url: location.href });
  $('[data-harta]', el).onclick = () => { const v = vals(); store.set('sitac-adr', { un: r.un, nume: numele(r), hin: h, izo: v ? v.izo : d.izo, jos: v ? Math.min(v.jos, 11000) : d.vant ? d.mare : 0, foc: d.foc, la: Date.now() }); location.hash = '#/sitac'; };
}

// cerc de izolare și pătratul de protecție de sub vânt
function schema(izo, jos) {
  const k = Math.max(25, Math.min(46, 100 * izo / Math.max(jos, 1))), s = 128;
  return html`<svg class="schema" viewBox="0 0 330 170" role="img" aria-label="Schemă: cerc de izolare de ${nr(izo)} metri în jurul scurgerii și un pătrat de protecție de ${nr(jos / 1000, 1)} kilometri pe direcția vântului"><rect x="62" y="${85 - s / 2}" width="${s * 1.5}" height="${s}" class="sc-p"/><circle cx="62" cy="85" r="${k}" class="sc-i"/><rect x="53" y="80" width="18" height="10" rx="1.5" class="sc-c"/><path d="M6 28h32l-7-6M38 28l-7 6" class="sc-v"/><text x="6" y="16">vânt</text><path d="M62 156H${62 + s * 1.5}M62 151v10M${62 + s * 1.5} 151v10" class="sc-l"/><text x="${62 + s * .75}" y="${85 + 5}" text-anchor="middle" class="sc-t">${jos > 11000 ? 'peste 11' : nr(jos / 1000, 1)} km</text><text x="328" y="14" text-anchor="end" class="sc-n">schemă, nu la scară</text></svg>`;
}

/* ---------- ghidul întreg ---------- */
function ghid(el, db, g) {
  const G = db.G.g[g]; if (!G) { location.hash = '#/adr'; return; }
  const un = db.rows.filter(r => r.g === g || r.g === g + 'P');
  put(el, html`<header class="band band--slim"><div><h1>Ghidul ${g}: ${G.t}</h1></div></header><div class="wrap wrap--read"><section class="sheet">${['s', 'e', 'l', 'f', 'a', 'p', 'hf', 'hh'].map(c => sect(db, g, c))}</section>
    <section class="sheet"><h2>Substanțe din acest ghid</h2><div class="seg">${un.slice(0, 60).map(r => html`<a href="#/adr/${r.un}" title="${numele(r)}">${r.un}</a>`)}</div>${un.length > 60 && html`<p class="muted">Primele 60 din ${un.length}. Pe celelalte le găsești prin căutare.</p>`}</section></div>`);
}
