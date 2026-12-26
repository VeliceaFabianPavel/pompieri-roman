// Panourile hărții: semne, linii, zone, vânt, straturi, căutare, fișa.
import { html, put, $, $$, icon, on, seg, segs, stepper, steppers, plain } from '../dom.js';
import { store } from '../store.js';
import { toast, ask, copy } from '../ui.js';
import { nr, ora, metri, cate } from '../fmt.js';
import { SEMNE, GRUPE, LINII, ZONE, semnSvg, linieSvg, zonaSvg } from './semne.js';
import { coord, cardinal, NUMEV, PUNCTE } from './geo.js';
import { socoteli, tureText } from './socoteli.js';
import { curent, log } from '../jurnal.js';

const lista = (k, a) => a.map(([v, svg, t]) => html`<button type="button" data-al="${k}:${v}">${svg}<span>${t}</span></button>`);
const planif = A => html`<div class="sit__fel">${seg('fel', [['', 'Există acum'], ['p', 'Planificat']], A.plan1 ? 'p' : '')}</div>`;
const alege = (A, root, fn) => { segs(root, (n, v) => { if (n === 'fel') A.plan1 = v === 'p'; }); on(root, 'click', '[data-al]', (e, b) => fn(b.dataset.al.slice(b.dataset.al.indexOf(':') + 1))); };

export function pSemne(root, A) {
  const des = store.get('semne-dese', []).filter(k => SEMNE[k]);
  put(root, html`<label class="find find--s"><span class="sr">Caută un semn</span>${icon('search')}<input class="inp" type="search" placeholder="Caută un semn" autocomplete="off"></label>${planif(A)}<div id="sl"></div><button type="button" class="btn btn--line btn--wide" data-img>${icon('photo')}Pune o imagine pe hartă</button><p class="muted">Bun pentru planul de evacuare fotografiat de pe perete: îl pui peste clădire și desenezi pe el.</p>`);
  const rand = k => [k, semnSvg(k), SEMNE[k].t], draw = q => {
    const g = q ? [['', Object.keys(SEMNE).filter(k => { const s = SEMNE[k]; return plain([s.t, s.d, s.k, s.x, GRUPE[s.g]].join(' ')).includes(q); })]] : [...(des.length ? [['Folosite des', des.slice(0, 8)]] : []), ...Object.entries(GRUPE).map(([k, t]) => [t, Object.keys(SEMNE).filter(x => SEMNE[x].g === k)])];
    put($('#sl', root), html`${g.map(([t, l]) => html`<section class="sit__g">${t && html`<h3>${t}</h3>`}${l.length ? html`<div class="semne">${lista('s', l.map(rand))}</div>` : html`<p class="muted">Niciun semn cu numele ăsta. Folosește „Text” și scrie ce ai nevoie.</p>`}</section>`)}`);
  };
  draw(''); $('input', root).oninput = e => draw(plain(e.target.value)); $('[data-img]', root).onclick = () => A.imagine();
  alege(A, root, k => { store.set('semne-dese', [k, ...des.filter(x => x !== k)].slice(0, 8)); A.pune(k); });
}
export function pLinii(root, A) {
  put(root, html`${planif(A)}<div class="sit__fel">${seg('cum', [['p', 'Punct cu punct'], ['d', 'Cu degetul']], store.get('linie-cum', 'p'))}</div><section class="sit__g"><h3>Furtun</h3><div class="semne">${lista('l', ['B', 'C'].map(k => [k, linieSvg(k), LINII[k].t]))}</div></section><section class="sit__g"><h3>Acțiuni și trasee</h3><div class="semne">${lista('l', Object.keys(LINII).slice(2).map(k => [k, linieSvg(k), LINII[k].t]))}</div></section><button type="button" class="btn btn--line btn--wide" data-m>${icon('ruler-measure')}Măsoară o distanță</button>`);
  segs(root, (n, v) => { if (n === 'cum') store.set('linie-cum', v); }); alege(A, root, k => A.trage('l', k, store.get('linie-cum', 'p') === 'd')); $('[data-m]', root).onclick = () => A.masoara();
}
export function pZone(root, A) {
  const raze = [50, 100, 150, 300, 800, 1600]; let r = store.get('zona-raza', 50), forma = store.get('zona-forma', 'c');
  const draw = () => { put(root, html`${planif(A)}<div class="sit__fel">${seg('forma', [['c', 'Cerc'], ['p', 'Contur'], ['d', 'Cu degetul']], forma)}</div>${forma === 'c' && html`<div class="sit__fel">${seg('raza', raze.map(x => [x, metri(x)]), r)}</div>${stepper({ id: 'r', label: 'Raza', value: r, min: 5, max: 12000, step: r >= 200 ? 50 : 5, unit: 'm' })}`}<section class="sit__g"><div class="semne">${lista('z', Object.keys(ZONE).map(k => [k, zonaSvg(k), ZONE[k].t]))}</div></section><p class="muted">Roșu: doar echipe protejate. Galben: decontaminare și sprijin. Verde: comandă, medical, mijloace în așteptare.</p>`); steppers(root, (k, v) => { r = v; store.set('zona-raza', v); $$('[data-seg=raza] button', root).forEach(b => b.setAttribute('aria-pressed', +b.dataset.v === v)); }); };
  draw(); segs(root, (n, v) => { if (n === 'forma') { forma = v; store.set('zona-forma', v); draw(); } if (n === 'raza') { r = +v; store.set('zona-raza', r); draw(); } });
  alege(A, root, k => (forma === 'c' ? A.cerc(k, r) : A.trage('z', k, forma === 'd')));
}
export function pVant(root, A) {
  const T = [[0, 'Calm'], [2, 'Slab'], [5, 'Moderat'], [9, 'Tare'], [14, 'Foarte tare']], loc = [7, 0, 1, 6, null, 2, 5, 4, 3]; let v = { ...A.P.vant };
  put(root, html`<button type="button" class="btn btn--wide" data-ia>${icon('wind')}Ia vântul de acum</button><p class="muted" id="vi">Prognoză Open-Meteo pentru locul de pe hartă. La fața locului poate bate altfel: uită-te la fum.</p>
    <h3>Dinspre ce parte bate</h3><div class="roza" role="group" aria-label="Direcția vântului">${loc.map(i => (i == null ? html`<b id="vs"></b>` : html`<button type="button" data-d="${i * 45}" aria-label="din ${NUMEV[i]}">${PUNCTE[i]}</button>`))}</div>
    <h3>Cât de tare</h3><div>${seg('vit', T, '')}</div>${stepper({ id: 's', label: 'Viteza', value: v.s, min: 0, max: 40, step: .5, unit: 'm/s' })}<label class="switch"><span>Arată încotro merge fumul</span><input type="checkbox" id="va" ${v.a !== 0 ? 'checked' : ''}></label><p class="muted">Conul este orientativ, nu un calcul de dispersie. Pentru substanțe periculoase contează distanțele din fișa substanței.</p>`);
  const st = steppers(root, (k, x) => { v.s = x; scrie(); });
  const arata = () => { $$('[data-d]', root).forEach(b => b.setAttribute('aria-pressed', v.s > 0 && cardinal(v.d) * 45 === +b.dataset.d)); $$('[data-seg=vit] button', root).forEach((b, i) => b.setAttribute('aria-pressed', v.s >= T[i][0] - (i ? 1 : 0) && (i === T.length - 1 || v.s < T[i + 1][0] - 1))); put($('#vs', root), html`<svg viewBox="0 0 48 48" aria-hidden="true" style="transform:rotate(${v.d + 180}deg)"><path d="M24 4l11 18h-7v22h-8V22h-7z" fill="currentColor"/></svg>`); $('#vs', root).style.opacity = v.s > 0 ? 1 : .2; };
  const scrie = () => { arata(); A.P.setCamp('vant', { ...v }); A.vantNou(); };
  arata(); on(root, 'click', '[data-d]', (e, b) => { v.d = +b.dataset.d; if (!v.s) { v.s = 2; st.set('s', 2, true); } scrie(); }); segs(root, (n, x) => { v.s = +x; st.set('s', v.s, true); scrie(); }); $('#va', root).onchange = e => { v.a = e.target.checked ? 1 : 0; scrie(); };
  $('[data-ia]', root).onclick = async e => {
    const b = e.currentTarget, c = A.H.map.getCenter(); b.disabled = true;
    try { const r = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${c.lat.toFixed(3)}&longitude=${c.lng.toFixed(3)}&current=temperature_2m,relative_humidity_2m,wind_speed_10m,wind_direction_10m,wind_gusts_10m&wind_speed_unit=ms`); if (!r.ok) throw 0; const w = (await r.json()).current; v = { ...v, d: Math.round(w.wind_direction_10m), s: Math.round(w.wind_speed_10m * 2) / 2 }; st.set('s', v.s, true); scrie(); $('#vi', root).textContent = `Acum: din ${NUMEV[cardinal(v.d)]}, ${nr(w.wind_speed_10m, 1)} m/s, rafale ${nr(w.wind_gusts_10m, 1)} m/s, ${nr(w.temperature_2m)} °C, umiditate ${w.relative_humidity_2m}%.`; }
    catch { toast(navigator.onLine ? 'Prognoza nu a răspuns. Pune vântul din butoane.' : 'Ești fără internet. Pune vântul din butoane.'); } b.disabled = false;
  };
}
export function pStraturi(root, A) {
  const B = [['harta', 'Hartă', 'Străzi, clădiri, numere'], ['satelit', 'Satelit', 'Imagine din avion, cu străzi'], ['foaie', 'Foaie goală', 'Fără fundal, merge fără internet']];
  put(root, html`<div class="baze" role="group" aria-label="Fundalul hărții">${B.map(([k, t, d]) => html`<button type="button" data-b="${k}" aria-pressed="${A.H.baza === k ? 'true' : 'false'}"><i class="baza--${k}"></i><b>${t}</b><span>${d}</span></button>`)}</div>
    <label class="switch"><span>Hidranții din evidența noastră</span><input type="checkbox" data-o="hid" ${A.vede.hid ? 'checked' : ''}></label><label class="switch"><span>Fumul și zonele de sub vânt</span><input type="checkbox" data-o="fum" ${A.vede.fum ? 'checked' : ''}></label>
    <section class="sit__g"><h3>Harta fără internet</h3><p id="off"></p><div class="btnrow"><button type="button" class="btn btn--line" data-off="ecran">${icon('download')}Păstrează zona de pe ecran</button><button type="button" class="btn btn--line" data-off="judet">${icon('download')}Tot județul Neamț</button></div><progress id="pr" max="1" value="0" hidden></progress></section>`);
  on(root, 'click', '[data-b]', (e, b) => { A.baza(b.dataset.b); $$('[data-b]', root).forEach(x => x.setAttribute('aria-pressed', x === b)); }); on(root, 'change', '[data-o]', (e, i) => { A.vede[i.dataset.o] = i.checked; store.set('harta-vede', A.vede); A.deseneaza(); });
  const g = $('#off', root), socot = () => { const n = bucati(A.H.map.getBounds().toArray().flat()); g.textContent = `Zona de pe ecran are ${cate(n.length, 'o bucată', 'bucăți')}, cam ${nr(mega(n), mega(n) < 10 ? 1 : 0)} MB. Rămâne pe dispozitiv și merge fără semnal.`; }; socot(); A.H.map.on('moveend', socot);
  on(root, 'click', '[data-off]', async (e, b) => {
    const jud = b.dataset.off === 'judet', L = bucati(jud ? [25.72, 46.68, 27.17, 47.33] : A.H.map.getBounds().toArray().flat()); if (!navigator.serviceWorker?.controller) { toast('Browserul nu păstrează încă fișiere. Deschide site-ul încă o dată și revino aici.'); return; }
    if (L.length > 500 && !await ask('Descarci harta?', `Sunt ${nr(L.length)} de bucăți, cam ${nr(mega(L))} MB. E bine să fii pe Wi-Fi.`, 'Descarcă')) return; const p = $('#pr', root); p.hidden = false; b.disabled = true; let ok = 0, i = 0;
    const tj = await fetch('https://tiles.openfreemap.org/planet').then(r => r.json()).catch(() => null); if (!tj) { toast('Harta nu a răspuns. Verifică internetul.'); b.disabled = false; p.hidden = true; return; }
    await Promise.all(Array.from({ length: 6 }, async () => { while (i < L.length && root.isConnected) { const [z, x, y] = L[i++]; try { const r = await fetch(tj.tiles[0].replace('{z}', z).replace('{x}', x).replace('{y}', y)); if (r.ok) ok++; } catch { /* mai încercăm cu următoarea */ } p.value = i / L.length; } }));
    b.disabled = false; toast(ok === L.length ? 'Harta este pe dispozitiv.' : `Am păstrat ${nr(ok)} din ${nr(L.length)} de bucăți. Mai încearcă o dată.`);
  });
}
// mărimi medii măsurate, în KB, de la apropierea 6 la 14: într-un oraș și pe tot județul
const KB = [[353, 393, 308, 208, 103, 41, 18, 12, 11], [353, 366, 302, 127, 42, 15, 12, 3, 3]];
const mega = L => L.reduce((t, [z]) => t + KB[L.length > 400 ? 1 : 0][z - 6], 0) / 1000;
function bucati([w, s, e, n]) { const o = [], X = (l, z) => Math.floor((l + 180) / 360 * 2 ** z), Y = (l, z) => Math.floor((1 - Math.asinh(Math.tan(l * Math.PI / 180)) / Math.PI) / 2 * 2 ** z); for (let z = 6; z <= 14; z++) for (let x = X(w, z); x <= X(e, z); x++) for (let y = Y(n, z); y <= Y(s, z); y++) o.push([z, x, y]); return o; }

export function pCauta(root, A) {
  const rec = store.get('locuri', []);
  put(root, html`<form><label class="find"><span class="sr">Adresă, loc sau coordonate</span>${icon('search')}<input class="inp" type="search" enterkeyhint="search" placeholder="Adresă, loc, coordonate" autocomplete="off"></label><button class="btn btn--wide">Caută</button></form><button type="button" class="btn btn--line btn--wide" data-eu>${icon('current-location')}Locul unde sunt eu</button><div id="rz">${rec.length > 0 && html`<h3>Ultimele căutate</h3>${randuri(rec)}`}</div><p class="muted">Căutare în OpenStreetMap. Merg și coordonate, de exemplu 46.9267, 26.9267.</p>`);
  let L = rec; const f = $('form', root), rz = $('#rz', root); if (!matchMedia('(pointer: coarse)').matches) $('input', f).focus();
  const du = l => { store.set('locuri', [l, ...rec.filter(x => x.n !== l.n)].slice(0, 6)); A.mergi(l.c, 17.2, l.n); };
  on(root, 'click', '[data-l]', (e, b) => du(L[b.dataset.l])); $('[data-eu]', root).onclick = () => { A.eu(true); A.inchide(); };
  f.onsubmit = async e => {
    e.preventDefault(); const q = $('input', f).value.trim(); if (!q) return; const c = coord(q); if (c) { du({ n: `${c[1].toFixed(5)}, ${c[0].toFixed(5)}`, d: 'Coordonate', c }); return; } put(rz, html`<p class="muted">Caut…</p>`);
    try { const m = A.H.map.getCenter(), r = await fetch(`https://nominatim.openstreetmap.org/search?format=jsonv2&limit=8&countrycodes=ro&accept-language=ro&viewbox=${[m.lng - .6, m.lat + .4, m.lng + .6, m.lat - .4].map(x => x.toFixed(3))}&q=${encodeURIComponent(q)}`); if (!r.ok) throw 0; L = (await r.json()).map(p => { const [n, ...d] = p.display_name.split(', '); return { n, d: d.filter(x => !/^\d{6}$|^România$/.test(x)).slice(0, 4).join(', '), c: [+p.lon, +p.lat] }; }); put(rz, L.length ? randuri(L) : html`<p>Nimic găsit. Încearcă doar strada și localitatea.</p>`); }
    catch { put(rz, html`<p>${navigator.onLine ? 'Căutarea nu a răspuns. Mai încearcă o dată.' : 'Ești fără internet. Poți scrie coordonate.'}</p>`); }
  };
}
const randuri = l => html`<ul class="rows">${l.map((x, i) => html`<li><button type="button" class="row" data-l="${i}"><span class="row__t"><b>${x.n}</b><span>${x.d}</span></span>${icon('chevron-right')}</button></li>`)}</ul>`;

/* ---------- fișa ---------- */
export const ROLURI = ['Comandantul intervenției', 'Șef POA', 'Șef PRM', 'Șef PRV', 'Responsabil PMA', 'DSM', 'OCZ', 'CAI', 'Poliție', 'Jandarmerie', 'Salvamont', 'Crucea Roșie'];
export function pFisa(root, A) {
  const P = A.P, inp = (k, t, o = {}) => html`<label class="lab">${t}${o.m ? html`<textarea class="inp" data-f="${k}" placeholder="${o.p || ''}">${P.camp(k)}</textarea>` : html`<input class="inp" data-f="${k}" value="${P.camp(k)}" placeholder="${o.p || ''}" autocomplete="off">`}</label>`;
  put(root, html`<div id="sm"></div>${inp('ev', 'Eveniment', { p: 'Incendiu la o locuință' })}<div>${inp('adr', 'Adresa')}<button type="button" class="textbtn" data-adr>${icon('map-pin')}Ia adresa de pe hartă</button></div><div id="so"></div>${inp('mis', 'Misiuni și ordine', { m: 1 })}
    <details class="acc"><summary>Cine conduce</summary><div class="acc__b grid">${ROLURI.map(r => inp('r:' + r, r))}</div></details>
    <section class="sit__g"><h3>Mesaje</h3><form class="rand" data-msg><input class="inp" placeholder="Focul este localizat" aria-label="Mesaj nou" autocomplete="off"><button class="btn" aria-label="Adaugă mesajul">${icon('plus')}</button></form><div id="ms"></div></section><button type="button" class="btn btn--wide" data-tip>${icon('printer')}Tipărește fișa</button>`);
  const mes = () => { const j = curent(); put($('#ms', root), j ? html`<ul class="mes">${j.ev.slice(-8).reverse().map(e => html`<li><b>${ora(e.t)}</b><span>${e.x}</span></li>`)}</ul><p><a href="#/jurnal">Tot jurnalul</a></p>` : html`<p class="muted">Mesajele ajung în jurnalul intervenției, cu ora.</p>`); }; mes();
  root.reimprospateaza = () => {
    const r = socoteli(P.obiecte(), P.vant, A.hid), c = A.H.map.getCenter(), sursa = P.obiecte().find(o => o.f === 's' && SEMNE[o.s]?.sursa)?.c || [c.lng, c.lat], v = P.vant;
    put($('#sm', root), html`${r.semnale.map(([k, t, id]) => html`<button type="button" class="semnal semnal--${k}" data-la="${id}">${icon(k === 'stop' ? 'alert-triangle' : 'info-circle')}<span>${t}</span></button>`)}`);
    put($('#so', root), html`<dl class="soc"><div><dt>Coordonate</dt><dd><button type="button" class="textbtn" data-gps>${sursa[1].toFixed(5)}, ${sursa[0].toFixed(5)}</button></dd></div><div><dt>Vânt</dt><dd>${v.s ? `din ${NUMEV[cardinal(v.d)]}, ${nr(v.s, 1)} m/s` : 'nesetat'}</dd></div><div><dt>Mijloace</dt><dd>${Object.entries(r.forte).map(([t, n]) => (n > 1 ? `${n} × ${t}` : t)).join(', ') || 'niciunul pe hartă'}</dd></div>${r.binoame > 0 && html`<div><dt>Binoame</dt><dd>${r.binoame}</dd></div>`}${r.linii.length > 0 && html`<div><dt>Furtun</dt><dd>${['B', 'C'].map(k => [k, r.linii.filter(l => l.s === k)]).filter(x => x[1].length).map(([k, l]) => `${k}: ${metri(Math.round(l.reduce((a, x) => a + x.m, 0)))}, ${cate(l.reduce((a, x) => a + x.role, 0), 'o rolă', 'role')}`).join('; ')}</dd></div>`}${r.apa > 0 && html`<div><dt>Apă</dt><dd>${tureText(r) || nr(r.apa) + ' l în cisterne'}</dd></div>`}${r.hid != null && html`<div><dt>Cea mai apropiată sursă</dt><dd>${metri(Math.round(r.hid))}, ${cate(r.hidRole, 'o rolă B', 'role B')}</dd></div>`}<div><dt>Victime</dt><dd>${r.victime ? html`<span class="vicr">${[['rosu', 'roșu'], ['galben', 'galben'], ['verde', 'verde'], ['negru', 'negru']].map(([k, t]) => html`<i class="vic--${k}"><span class="sr">${t}: </span>${r.vic[k]}</i>`)}</span>` : 'niciuna pe hartă'}</dd></div></dl>`);
  }; root.reimprospateaza();
  on(root, 'input', '[data-f]', (e, i) => { P.setCamp(i.dataset.f, i.value); if (i.dataset.f === 'ev') A.numeNou(); }); on(root, 'click', '[data-gps]', (e, b) => copy(b.textContent)); on(root, 'click', '[data-la]', (e, b) => { const id = b.dataset.la; if (id === 'vant') A.panou('vant'); else if (SEMNE[id]) A.pune(id); else { A.inchide(); A.alege(id, true); } });
  $('[data-msg]', root).onsubmit = e => { e.preventDefault(); const i = $('input', e.target); if (!i.value.trim()) return; log('sitac', i.value.trim()); i.value = ''; mes(); }; $('[data-tip]', root).onclick = () => A.tipareste();
  $('[data-adr]', root).onclick = async () => { const o = P.obiecte().find(x => x.f === 's' && SEMNE[x.s]?.sursa)?.c, c = A.H.map.getCenter(), [x, y] = o || [c.lng, c.lat]; try { const r = await fetch(`https://nominatim.openstreetmap.org/reverse?format=jsonv2&zoom=18&accept-language=ro&lat=${y.toFixed(6)}&lon=${x.toFixed(6)}`); if (!r.ok) throw 0; const a = (await r.json()).address || {}, t = [[a.road, a.house_number].filter(Boolean).join(' '), a.city || a.town || a.village || a.municipality, a.county].filter(Boolean).join(', '); if (!t) throw 0; P.setCamp('adr', t); $('[data-f=adr]', root).value = t; } catch { toast(navigator.onLine ? 'Adresa nu a răspuns. Scrie-o de mână.' : 'Ești fără internet. Scrie adresa de mână.'); } };
}
