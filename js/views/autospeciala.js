import { html, put, $, $$, icon, on, plain } from '../lib/dom.js';
import { store } from '../lib/store.js';
import { shuffle, cate, mmss, data, ora } from '../lib/fmt.js';
import { toast, sheet, ask, askText, share, save, pick, tick } from '../lib/ui.js';
import { good, bad } from '../lib/sound.js';
import { inLink, dinLink } from '../lib/legatura.js';
import { ZONE, FIXE, TIP_M, masini, curenta, alegeMasina, inventar, modificat, scrie, adaugaMasina, redenumeste, stergeMasina, deBaza, nume, explica, numeZona, scurtZona, bucati, curata, poza } from '../lib/inventar.js';
import { DATE, REGULI, NIVELE } from '../content/masini.js';
import { MATERIALE, ACCESORII } from '../content/materiale.js';

const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches, TOATE = [...MATERIALE, ...ACCESORII.filter(a => a.id !== 'altul')];
const desf = l => (l || []).flatMap(([c, n]) => Array(Math.min(n, 16)).fill(c)), cheie = o => o[0] + '|' + (o[2] || ''), cod = z => ({ CAB: 'Cab.', T: 'Sus', P: 'Spate' }[z] || z);
const clona = x => JSON.parse(JSON.stringify(x));

export default function (el, ctx) {
  let viu = true, M = curenta(), inv = inventar(M.id), pl = null, K = null, porneste = null, zona = null, ob = null, modif = false, joc = null, et = [], pini = [], fel = null, offPag = null; const k = {}, tinta = {};
  const adr = z => `#/autospeciala${z ? '/' + z : ''}`, are = z => Boolean(ZONE.find(x => x[0] === z));

  /* ---------- mașina 3D ---------- */
  const acasa = () => ({ az: -2.4, inc: .22, tinta: [0, 1.45, 0], dist: 4.15 * (K ? K.L / 7.6 : 1) / Math.sin(Math.PI / 12) * .92 });
  const e3 = x => (x < .5 ? 4 * x ** 3 : 1 - (-2 * x + 2) ** 3 / 2);
  const misca = dt => { let mai = false; for (const z of Object.keys(tinta)) { const a = k[z] || 0, b = tinta[z]; if (a === b) { if (!b) { K.goleste(z); delete tinta[z]; } continue; } k[z] = calm() ? b : a < b ? Math.min(b, a + dt / .8) : Math.max(b, a - dt / .55); K.pana(z, e3(k[z])); if (z === zona || (joc && b)) K.lumina(z, k[z]); mai = true; } return mai; };
  const deschide = (z, arata = null, ms = 850) => {
    if (!K) return; for (const x of Object.keys(tinta)) if (x !== z) tinta[x] = 0; if (z) { if (!tinta[z]) K.umple(z, desf(inv[z])); tinta[z] = 1; K.alege(z, arata); } K.lumina(z, z ? k[z] || 0 : 0); pl.anim(misca); et.forEach(x => { x.viz = !z; }); $('.au', el)?.classList.toggle('is-zona', Boolean(z));
    const v = z ? K.vedere(z) : acasa(); pl.v.min = z ? 1.1 : 5; pl.du(z ? { az: v.az, inc: v.inc, tinta: v.tinta, dist: v.R / Math.sin(Math.PI / 12) * .92 } : v, ms);
    pini.forEach(p => p.scoate()); pini = z && K.pini[z] && !joc ? K.pini[z].map((p, i) => pl.eticheta(String(i + 1), p, { cls: 'pin', ay: '-100%' })) : [];
  };
  const pune = () => {
    et.forEach(x => x.scoate()); K?.scoate(); for (const x of Object.keys(k)) delete k[x]; for (const x of Object.keys(tinta)) delete tinta[x]; K = fel.camion(pl, M.tip); K.umple('T', desf(inv.T)); const { zone } = K;
    et = ZONE.map(([z]) => { const { c, n } = zone[z], V = pl.T.Vector3, p = z === 'CAB' ? new V(0, 3.2, -K.L / 2 + 1.3) : z === 'T' ? new V(0, K.H + .5, c[2]) : new V(c[0] + n[0] * .1, z === 'P' ? 1.9 : 1.85, c[2] + n[2] * .1), x = pl.eticheta(scurtZona(z), p, { cls: 'au__e', tag: 'button' }); x.el.dataset.z = z; x.el.setAttribute('aria-label', /^[SDPT]\d?$/.test(scurtZona(z)) ? `${scurtZona(z)}: ${numeZona(z)}` : numeZona(z)); x.nu = z === 'CAB' || z === 'T' ? null : new V(...n); x.pct = p; return x; });
    const v = acasa(); pl.pune(v); pl.acasa(v);
  };
  const porni = () => (porneste ||= (async () => {
    const [a, b] = await Promise.all([import('../lib/platou.js'), import('../lib/camion.js'), document.fonts?.load("800 40px 'Sofia Sans Condensed'").catch(() => 0)]); if (!viu) return; fel = b; const c = $('#pl', el); c.replaceChildren();
    pl = a.platou(c, { az: -2.4, inc: .22, dist: 14, min: 5, max: 34, umbre: true, unghi: 30, latime: 1.02, incMin: -.03, incMax: 1.25, nume: 'Autospeciala, model 3D', atins }); if (!pl) return; b.lumineaza(pl); const d = new pl.T.Vector3();
    pl.inainte(() => { for (const x of et) if (x.nu) { d.copy(pl.camera.position).sub(x.pct).normalize(); x.el.style.opacity = d.dot(x.nu) > .16 ? '' : 0; x.el.style.pointerEvents = d.dot(x.nu) > .16 ? '' : 'none'; } });
    pune(); if (zona) deschide(zona, ob && ob.split('|')[0], 0); if (joc) arataJoc();
  })().catch(e => { console.error(e); if (viu) put($('#pl', el), html`<div class="pl__fara">${icon('cube')}<p>Mașina 3D nu s-a putut încărca. Lista de mai jos merge și fără ea.</p></div>`); }));
  const atins = e => {
    const h = K?.lovit(e); if (joc) { if (h && !joc.gata) raspuns(h.zona); return; } if (!h) return; if (h.zona !== zona) { location.hash = adr(h.zona); return; }
    const o = h.ob && (inv[zona] || []).find(x => x[0] === h.ob); alegeOb(o ? cheie(o) : null);
  };
  // scoate în față un obiect din compartimentul deschis
  const alegeOb = c => {
    ob = c === ob ? null : c; if (modif) return; $$('[data-ob]', el).forEach(b => b.setAttribute('aria-pressed', b.dataset.ob === ob ? 'true' : 'false')); detalii(); const b = ob && $$('[data-ob]', el).find(x => x.dataset.ob === ob), l = b?.closest('.au__o'); if (l && l.scrollWidth > l.clientWidth + 4) l.scrollTo({ left: b.parentElement.offsetLeft - 16, behavior: calm() ? 'auto' : 'smooth' });
    if (!K || !zona) return; const q = ob && ob.split('|')[0]; K.alege(zona, q); const v = K.vedere(zona), m = q ? K.obiecte(zona).filter(x => x.userData.ob === q) : []; let t = v.tinta, d = v.R / Math.sin(Math.PI / 12) * .92; if (m.length && zona !== 'T') { const B = new pl.T.Box3(); m.forEach(x => B.expandByObject(x)); const c1 = B.getCenter(new pl.T.Vector3()); t = v.tinta.map((x, i) => x + (c1.toArray()[i] - x) * .55); d *= .74; } pl.du({ tinta: t, dist: d }, 450);
  };

  /* ---------- pagina ---------- */
  const cadru = () => {
    if ($('.au', el)) return; offPag?.(); offPag = null;
    put(el, html`<div class="nod au" data-tone="apa"><header class="nod__h"></header><div class="nod__p"><div class="nod__c" id="pl"><div class="load"><i></i></div></div></div><div class="nod__t" id="pan"></div></div>`);
  };
  const cap = x => put($('.nod__h', el), x), pan = x => put($('#pan', el), x);

  const cuprins = () => {
    cap(html`<div class="au__h"><h1>Autospeciala</h1><label><span class="sr">Mașina</span><select class="inp" id="mas">${masini().map(m => html`<option value="${m.id}" ${m.id === M.id ? html`selected` : ''}>${m.n}</option>`)}<option value="+">Altă mașină…</option></select></label></div>`);
    pan(html`<div class="nod__pas"><div class="au__c"><label class="find">${icon('search')}<input class="inp" type="search" placeholder="Unde este…?" aria-label="Caută un obiect din mașină" autocomplete="off"></label><div id="gasite" hidden></div></div></div>
      <ul class="rows au__l">${ZONE.map(([z, t]) => { const l = inv[z] || [], f = FIXE[z] || []; return html`<li><a class="row" href="${adr(z)}"><b class="au__z">${cod(z)}</b><span class="row__t"><b>${t}</b><span class="au__cu">${[...l.map(nume), ...f.map(x => x[0])].slice(0, 5).join(', ') || 'Gol'}</span></span><span class="row__m">${bucati(l) || ''}</span>${icon('chevron-right')}</a></li>`; })}</ul>
      <div class="btnrow btnrow--fill"><a class="btn btn--big" href="#/autospeciala/joc">${icon('target')}Joacă: unde este?</a><a class="btn btn--line btn--big" href="#/autospeciala/verificare">${icon('list-check')}Verificarea la schimb</a></div>
      <ul class="rows">${[['autospeciala/date', 'Date tehnice și reguli', 'Apă, debite, priza de putere, iarna', 'book-2'], ['pompa', 'Panoul pompei', 'Pornești pompa și dai apă, pe simulator', 'gauge'], ['apa', 'Cât ține apa', 'Litri, țevi și minutul în care rămâi fără', 'droplet'], ['teste/autospeciala', 'Test', 'Întrebări despre mașină și pompă', 'school']].map(([h, t, d, i]) => html`<li><a class="row" href="#/${h}"><span class="row__ic">${icon(i)}</span><span class="row__t"><b>${t}</b><span>${d}</span></span>${icon('chevron-right')}</a></li>`)}</ul>
      <section class="au__inv"><h2>Inventarul mașinii ${M.n}</h2><p>${modificat(M.id) ? `Este lista voastră: ${cate(ZONE.reduce((a, [z]) => a + bucati(inv[z]), 0), 'un obiect', 'obiecte')}.` : 'Aceasta este o listă orientativă. Intri într-un compartiment și o modifici după mașina voastră.'} Se păstrează pe acest dispozitiv.</p><div class="btnrow"><button type="button" class="btn btn--line" data-trimite>${icon('share')}Trimite lista</button><button type="button" class="btn btn--line" data-mai>${icon('settings')}Mașina și lista</button></div></section>`);
    const i = $('.find input', el), g = $('#gasite', el); i.oninput = () => { const q = plain(i.value); g.hidden = !q; $('.au__l', el).hidden = Boolean(q); if (q) put(g, gaseste(q)); };
  };
  const gaseste = q => {
    const w = q.split(' '), bun = t => w.every(x => (' ' + plain(t)).includes(' ' + x) || (x.length > 3 && plain(t).includes(x))), r = []; for (const [z] of ZONE) { for (const o of inv[z] || []) { const a = bun(nume(o)); if (a || bun(nume(o) + ' ' + explica(o[0]))) r.push([a ? 0 : 1, z, nume(o), o[1] > 1 ? cate(o[1], '', 'bucăți') : '', `?c=${o[0]}`, o[0]]); } for (const [t, d] of FIXE[z] || []) { const a = bun(t); if (a || bun(t + ' ' + d)) r.push([a ? 0 : 1, z, t, 'Montat fix', '', null]); } }
    r.sort((a, b) => a[0] - b[0]); if (r.length) return html`<ul class="rows">${r.slice(0, 8).map(([, z, t, d, c, id]) => html`<li><a class="row" href="${adr(z)}${c}"><b class="au__z">${cod(z)}</b><span class="row__t"><b>${t}</b><span>${[numeZona(z), d].filter(Boolean).join(', ')}</span></span>${id ? poza(id, false) : ''}</a></li>`)}</ul>`;
    const c = TOATE.filter(m => bun(m.t)).slice(0, 4); return html`<p class="muted">Nu este în lista mașinii ${M.n}.</p>${c.length > 0 && html`<ul class="rows">${c.map(m => html`<li><a class="row" href="#/materiale/${m.id}"><span class="row__t"><b>${m.t}</b><span>${m.scurt || m.d}</span></span>${icon('chevron-right')}</a></li>`)}</ul>`}`;
  };

  /* un compartiment */
  const detalii = () => { const d = $('#det', el); if (!d) return; const o = ob && (inv[zona] || []).find(x => cheie(x) === ob); d.hidden = !(inv[zona] || []).length; put(d, o ? html`<h2>${nume(o)}</h2><p>${explica(o[0]) || 'Obiect adăugat de voi.'}</p>${o[0] !== 'altul' && html`<a class="btn btn--line" href="#/materiale/${o[0]}">${icon('cube')}Fișa și modelul 3D</a>`}` : html`<p class="muted">Atinge un obiect ca să vezi la ce folosește.</p>`); };
  const compartiment = () => {
    const l = inv[zona] || [], f = FIXE[zona] || [], i = ZONE.findIndex(x => x[0] === zona), a = ZONE.at(i - 1)[0], b = ZONE[(i + 1) % ZONE.length][0];
    cap(html`<a class="textbtn" href="${adr('')}">${icon('arrow-left')}Toată mașina</a><h1>${/^[SD]/.test(zona) && html`<span class="au__z">${zona}</span>`}${numeZona(zona)}</h1>`);
    pan(html`<div class="nod__pas">${modif ? html`<ul class="au__m">${l.map((o, j) => html`<li><span>${poza(o[0], false)}<b>${nume(o)}</b></span><div class="au__n"><button type="button" class="iconbtn" data-muta="${j}" aria-label="Mută în alt compartiment: ${nume(o)}">${icon('arrows-move')}</button><button type="button" class="iconbtn" data-n="${j}" data-d="-1" aria-label="${o[1] > 1 ? 'Mai puține' : 'Scoate'}: ${nume(o)}">${icon(o[1] > 1 ? 'minus' : 'trash')}</button><b>${o[1]}</b><button type="button" class="iconbtn" data-n="${j}" data-d="1" aria-label="Mai multe: ${nume(o)}">${icon('plus')}</button></div></li>`)}</ul>${!l.length && html`<p class="au__c muted">Compartimentul este gol.</p>`}<div class="nod__b au__b au__b--2"><button type="button" class="btn btn--line" data-adauga>${icon('plus')}Adaugă</button><button type="button" class="btn" data-modif>${icon('check')}Gata</button></div>`
      : html`${l.length > 0 && html`<ul class="au__o">${l.map(o => html`<li><button type="button" data-ob="${cheie(o)}" aria-pressed="${cheie(o) === ob ? 'true' : 'false'}">${poza(o[0], false)}<b>${nume(o)}</b>${o[1] > 1 && html`<span>${o[1]}</span>`}</button></li>`)}</ul>`}<div id="det" class="au__d" aria-live="polite"></div>
      <div class="nod__b au__b"><a class="btn btn--line" href="${adr(a)}" aria-label="Compartimentul dinainte: ${numeZona(a)}">${icon('arrow-left')}</a><button type="button" class="btn btn--line" data-modif>${icon('pencil')}${l.length ? 'Modifică lista' : 'Adaugă obiecte'}</button><a class="btn" href="${adr(b)}" aria-label="Următorul compartiment: ${numeZona(b)}">${icon('arrow-right')}</a></div>`}</div>
      ${f.length > 0 && html`<section><h2>${zona === 'P' ? 'Ce găsești la pompă' : 'Montate fix'}</h2><ol class="au__f">${f.map(([t, d]) => html`<li><strong>${t}</strong> ${d}</li>`)}</ol></section>`}
      ${zona === 'P' && html`<a class="btn btn--big" href="#/pompa">${icon('gauge')}Lucrează la panoul pompei</a>`}`);
    if (!modif) detalii();
  };
  const schimba = (f, msg) => { const vechi = modificat(M.id) ? clona(inv) : null, n = clona(inv); f(n); for (const z of Object.keys(n)) n[z] = n[z].filter(o => o[1] > 0); inv = n; scrie(M.id, n); refa(); if (msg) toast(msg, ['Anulează', () => { scrie(M.id, vechi); inv = inventar(M.id); refa(); }]); };
  const refa = () => { if (!viu) return; if (zona) compartiment(); else if ($('.au', el) && !joc) cuprins(); if (K) { K.umple('T', desf(inv.T)); if (zona) { K.umple(zona, desf(inv[zona])); K.alege(zona, null); pl.cere(); } } };
  const adauga = () => {
    const z = zona, s = sheet(`Adaugă: ${numeZona(z)}`, html`<label class="find">${icon('search')}<input class="inp" type="search" placeholder="Caută în listă" aria-label="Caută în lista de materiale" autocomplete="off"></label><div id="cat"></div>`, { wide: true });
    const arata = () => { const q = plain($('input', s.el).value), w = q.split(' '), r = TOATE.filter(m => !q || w.every(x => plain(m.t).includes(x))), brut = $('input', s.el).value.trim(); put($('#cat', s.el), html`<ul class="au__cat">${r.map(m => { const n = (inv[z] || []).find(o => o[0] === m.id && !o[2])?.[1]; return html`<li><button type="button" data-c="${m.id}">${poza(m.id)}<b>${m.t}</b>${n && html`<span>${n}</span>`}</button></li>`; })}</ul><button type="button" class="btn btn--line btn--wide" data-alt>${icon('plus')}${q && !r.length ? `Adaugă „${brut}”` : 'Alt obiect, cu numele vostru'}</button>`); };
    arata(); $('input', s.el).oninput = arata; const pune1 = (c, t) => schimba(n => { const l = (n[z] ||= []), o = l.find(x => x[0] === c && (x[2] || '') === (t || '')); if (o) o[1]++; else l.push(t ? [c, 1, t] : [c, 1]); });
    s.el.onclick = async e => { const b = e.target.closest('[data-c], [data-alt]'); if (!b) return; if (b.dataset.c) { const y = s.box.scrollTop; pune1(b.dataset.c); arata(); s.box.scrollTop = y; return; } const q = $('input', s.el).value.trim(), t = q && !$('.au__cat li', s.el) ? q : await askText('Alt obiect', { label: 'Numele obiectului', yes: 'Adaugă' }); if (t) { pune1('altul', t.slice(0, 60)); $('input', s.el).value = ''; arata(); toast(`Adăugat: ${t}`); } };
  };
  const muta = j => { const o = inv[zona][j], din = zona, s = sheet(`Mută: ${nume(o)}`, html`<div class="seg seg--fill">${ZONE.filter(x => x[0] !== zona).map(([z, t]) => html`<button type="button" data-in="${z}">${t}</button>`)}</div>`); s.el.onclick = e => { const b = e.target.closest('[data-in]'); if (!b) return; s.close(); schimba(n => { n[din].splice(j, 1); const l = (n[b.dataset.in] ||= []), x = l.find(q => cheie(q) === cheie(o)); if (x) x[1] += o[1]; else l.push(o); }, `Mutat: ${numeZona(b.dataset.in)}`); }; };

  /* mașina și lista: nume, trimitere, fișier, revenire */
  const pachet = () => ({ n: M.n, t: M.tip, i: inv });
  const trimite = async () => { const url = location.origin + location.pathname + '#/autospeciala?i=' + await inLink(pachet()); share({ title: `Inventar ${M.n}`, text: `Inventarul mașinii ${M.n}`, url }); };
  const maiMult = () => {
    const s = sheet(M.n, html`<ul class="rows"><li><button type="button" class="row" data-f="nume">${icon('pencil')}<span class="row__t"><b>Schimbă numele</b></span></button></li><li><button type="button" class="row" data-f="desc">${icon('download')}<span class="row__t"><b>Salvează lista într-un fișier</b></span></button></li><li><button type="button" class="row" data-f="inc">${icon('upload')}<span class="row__t"><b>Încarcă o listă din fișier</b></span></button></li>${modificat(M.id) && html`<li><button type="button" class="row" data-f="reset">${icon('refresh')}<span class="row__t"><b>Revino la lista de pornire</b></span></button></li>`}${!deBaza(M.id) && html`<li><button type="button" class="row" data-f="sterge">${icon('trash')}<span class="row__t"><b>Șterge mașina</b></span></button></li>`}</ul>`);
    s.el.onclick = async e => {
      const f = e.target.closest('[data-f]')?.dataset.f; if (!f) return; s.close();
      if (f === 'nume') { const n = await askText('Numele mașinii', { label: 'De exemplu: AT 5503, Garda 2', value: M.n }); if (n) { redenumeste(M.id, n); M = curenta(); refa(); } }
      if (f === 'desc') save(`inventar-${plain(M.n).replace(/ /g, '-') || 'masina'}.json`, JSON.stringify(pachet(), null, 1), 'application/json');
      if (f === 'inc') { const [x] = await pick('.json,application/json'); if (x) { try { primeste(JSON.parse(await x.text())); } catch { toast('Fișierul nu conține un inventar.'); } } }
      if (f === 'reset' && await ask('Revino la lista de pornire', 'Modificările făcute la această mașină se șterg.', 'Revino')) { const v = clona(inv); scrie(M.id, null); inv = inventar(M.id); refa(); toast('Lista de pornire este la loc', ['Anulează', () => { scrie(M.id, v); inv = inventar(M.id); refa(); }]); }
      if (f === 'sterge' && await ask('Șterge mașina', `${M.n} și inventarul ei se șterg de pe acest dispozitiv.`, 'Șterge', { danger: true })) { stergeMasina(M.id); schimbaMasina(curenta().id); }
    };
  };
  const primeste = x => {
    const p = curata(x); if (!p?.buc) { toast('Nu am găsit niciun obiect în listă.'); return; }
    const s = sheet('Inventar primit', html`<p><b>${p.n}</b>, ${cate(p.buc, 'un obiect', 'obiecte')}.</p><div class="btnrow btnrow--fill"><button type="button" class="btn btn--line" data-r="0">Înlocuiește lista mașinii ${M.n}</button><button type="button" class="btn" data-r="1">Salvează ca mașină nouă</button></div>`);
    s.el.onclick = e => { const b = e.target.closest('[data-r]'); if (!b) return; s.close(); if (+b.dataset.r) { adaugaMasina(p.n, p.t, p.i); schimbaMasina(curenta().id); } else { scrie(M.id, p.i); inv = inventar(M.id); refa(); } toast('Inventar salvat'); };
  };
  const schimbaMasina = id => { alegeMasina(id); M = curenta(); inv = inventar(M.id); if (K && pl) pune(); cuprins(); };
  const masinaNoua = () => {
    let gata = false; const s = sheet('Altă mașină', html`<form><label class="lab">Numele<input class="inp" name="n" required maxlength="40" placeholder="AT 5503, Garda 2" autocomplete="off"></label><fieldset class="au__fs"><legend class="lab">Seamănă cu</legend>${TIP_M.map(([v, t]) => html`<label class="check"><input type="radio" name="t" value="${v}" ${v === M.tip ? html`checked` : ''}><span>${t}</span></label>`)}</fieldset><fieldset class="au__fs"><legend class="lab">Inventarul pornește de la</legend><label class="check"><input type="radio" name="i" value="m" checked><span>Lista mașinii ${M.n}</span></label><label class="check"><input type="radio" name="i" value="g"><span>Compartimente goale</span></label></fieldset><button class="btn btn--wide btn--big">Adaugă mașina</button></form>`, { onClose: () => { if (!gata) { const m = $('#mas', el); if (m) m.value = M.id; } } });
    $('form', s.el).onsubmit = e => { e.preventDefault(); const f = new FormData(e.target), n = f.get('n').trim(); if (!n) return; gata = true; adaugaMasina(n, f.get('t'), f.get('i') === 'g' ? Object.fromEntries(ZONE.map(([z]) => [z, []])) : clona(inv)); s.close(); schimbaMasina(curenta().id); toast('Mașină adăugată'); };
  };

  /* ---------- jocul „Unde este?” ---------- */
  const plan = (cls = '') => html`<div class="au__p ${cls}">${['CAB', 'D1', 'D2', 'D3', 'T', 'P', 'S1', 'S2', 'S3'].map(z => html`<button type="button" data-r="${z}" style="grid-area:${z}" aria-label="${numeZona(z)}">${{ CAB: 'Cabină', T: 'Acoperiș', P: 'Pompă' }[z] || z}</button>`)}</div>`;
  const joaca = () => {
    const l = []; for (const [z] of ZONE) for (const o of inv[z] || []) l.push([z, o]); const unice = l.filter(([, o]) => l.filter(([, x]) => cheie(x) === cheie(o)).length === 1 && o[0] !== 'altul');
    cap(html`<a class="textbtn" href="${adr('')}">${icon('arrow-left')}Toată mașina</a><h1>Unde este?</h1>`); if (unice.length < 5) { pan(html`<p>Lista mașinii ${M.n} are prea puține obiecte pentru joc. Adaugă câteva în compartimente.</p><a class="btn" href="${adr('')}">Compartimentele</a>`); return; }
    joc = { l: shuffle(unice).slice(0, 10), i: 0, b: 0, t: 0, t0: 0, gata: false, gresit: [] }; pan(html`<div class="nod__pas"><div class="au__c" id="q"></div></div>`); joc.ceas = tick(() => { const c = $('#ceas', el); if (c && joc) c.textContent = mmss((joc.t + (joc.gata || !joc.t0 ? 0 : performance.now() - joc.t0)) / 1000); }, 250); intreb();
  };
  const arataJoc = () => { if (joc?.gata && joc.l[joc.i]) deschide(joc.l[joc.i][0], joc.l[joc.i][1][0]); else deschide(null); };
  const intreb = () => {
    const q = $('#q', el), n = joc.l.length; if (joc.i >= n) { gataJoc(); return; } joc.gata = false; const o = joc.l[joc.i][1]; joc.t0 = performance.now(); arataJoc();
    put(q, html`<p class="au__s"><span>${joc.i + 1} din ${n}</span><span id="ceas" class="num">${mmss(joc.t / 1000)}</span></p><div class="au__q">${poza(o[0], false)}<p>Unde este<b>${nume(o)}?</b></p></div>${plan()}<div id="rasp" aria-live="polite"></div>`);
  };
  const raspuns = z => {
    if (!joc || joc.gata) return; const [bun, o] = joc.l[joc.i], ok = z === bun; joc.t += performance.now() - joc.t0; joc.gata = true; if (ok) { joc.b++; good(); } else { bad(); joc.gresit.push([bun, o]); } $$('[data-r]', el).forEach(b => { b.disabled = true; b.classList.toggle('is-bun', b.dataset.r === bun); b.classList.toggle('is-rau', !ok && b.dataset.r === z); }); arataJoc();
    put($('#rasp', el), html`<p class="au__r"><b>${ok ? 'Corect.' : `Este în alt loc: ${numeZona(bun).toLowerCase()}.`}</b></p><button type="button" class="btn btn--wide" data-urm>${joc.i + 1 < joc.l.length ? 'Următorul' : 'Rezultatul'}${icon('arrow-right')}</button>`); $('[data-urm]', el).focus({ preventScroll: true }); $('#rasp', el).scrollIntoView({ block: 'nearest', behavior: calm() ? 'auto' : 'smooth' }); const eu = joc, i = joc.i; if (ok) setTimeout(() => { if (viu && joc === eu && joc.i === i) mai(); }, 1700);
  };
  const mai = () => { if (!joc?.gata) return; joc.i++; intreb(); };
  const gataJoc = () => {
    const s = Math.round(joc.t / 100) / 10, r = store.get('rec-unde'), nou = !r || joc.b > r.b || (joc.b === r.b && s < r.s); if (nou) store.set('rec-unde', { b: joc.b, s }); joc.ceas?.(); const { b, l, gresit } = joc; joc = null; deschide(null); (b > 6 ? good : bad)(); const R = store.get('rec-unde');
    put($('#q', el), html`<h2>${b} din ${l.length} în ${mmss(s)}</h2><p>${nou ? 'Cel mai bun rezultat al tău.' : `Cel mai bun: ${R.b} din 10 în ${mmss(R.s)}.`}</p>${gresit.length > 0 && html`<h3 class="mini">De ținut minte</h3><ul class="rows">${gresit.map(([z, o]) => html`<li><a class="row" href="${adr(z)}?c=${o[0]}"><b class="au__z">${cod(z)}</b><span class="row__t"><b>${nume(o)}</b></span>${icon('chevron-right')}</a></li>`)}</ul>`}<div class="btnrow btnrow--fill"><button type="button" class="btn" data-nou>${icon('refresh')}Încă 10</button><a class="btn btn--line" href="${adr('')}">Compartimentele</a></div>`);
  };
  const jocOff = () => { joc?.ceas?.(); joc = null; };

  /* ---------- verificarea la schimb ---------- */
  const STARI = [[2, 'Lipsă'], [3, 'Defect'], [4, 'De completat']];
  const verifica = () => {
    const toate = () => store.get('verif', {}), V = { r: {}, x: {}, n: {}, cine: '', ...toate()[M.id] }, tine = () => store.set('verif', { ...toate(), [M.id]: V }), L = ZONE.map(([z]) => [z, inv[z] || []]).filter(x => x[1].length), id = (z, o) => z + '|' + cheie(o), tot = L.reduce((a, x) => a + x[1].length, 0) + NIVELE.length;
    const facute = () => L.reduce((a, [z, l]) => a + l.filter(o => V.r[id(z, o)]).length, 0) + NIVELE.filter(([n]) => V.n[n]).length, zGata = (z, l) => l.every(o => V.r[id(z, o)]);
    const probleme = () => [...L.flatMap(([z, l]) => l.filter(o => V.r[id(z, o)] > 1).map(o => `${scurtZona(z)}: ${nume(o)}, ${STARI.find(s => s[0] === V.r[id(z, o)])[1].toLowerCase()}${V.x[id(z, o)] ? ` (${V.x[id(z, o)]})` : ''}`)), ...NIVELE.filter(([n]) => V.n[n] === 2).map(([n, t]) => `Nu este în regulă: ${t.toLowerCase()}${V.x[n] ? ` (${V.x[n]})` : ''}`)];
    const raport = () => { const p = probleme(), f = facute(), t = Date.now(); return [`Verificare ${M.n}`, `${data(t)}, ora ${ora(t)}${V.cine ? `, ${V.cine}` : ''}`, '', p.length ? `Probleme (${p.length}):` : 'Nicio problemă.', ...p.map(x => '- ' + x), '', f === tot ? `Verificat tot: ${cate(tot, 'un punct', 'puncte')}.` : `Verificate ${f} din ${cate(tot, 'un punct', 'puncte')}.`].join('\n'); };
    const rand = (k2, t, n, st, tri) => html`<li class="au__v" data-k="${k2}"><div><span>${n > 1 && html`<b>${n} × </b>`}${t}</span><button type="button" class="iconbtn" data-ok aria-pressed="${st === 1 ? 'true' : 'false'}" aria-label="În regulă: ${t}">${icon('check')}</button><button type="button" class="iconbtn" data-pb aria-pressed="${st > 1 ? 'true' : 'false'}" aria-label="Problemă: ${t}">${icon('alert-triangle')}</button></div>${st > 1 && html`<div class="au__pb">${tri && html`<div class="seg seg--fill">${STARI.map(([v, s]) => html`<button type="button" data-st="${v}" aria-pressed="${st === v ? 'true' : 'false'}">${s}</button>`)}</div>`}<input class="inp" data-x value="${V.x[k2] || ''}" placeholder="Ce anume" aria-label="Ce anume: ${t}" maxlength="80"></div>`}</li>`;
    put(el, html`<header class="band band--slim" data-tone="apa"><div><h1>Verificarea la schimb</h1><p>${M.n}. Bifezi ce este în regulă, notezi ce lipsește și trimiți raportul.</p></div></header><div class="wrap wrap--read" data-tone="apa"><div class="au__pr" role="status"></div><div class="acc" id="lv"></div><section class="au__fin" id="fin"></section></div>`);
    let desch = L.find(([z, l]) => !zGata(z, l))?.[0] || 'niv';
    const prog = () => { const f = facute(), p = probleme().length; put($('.au__pr', el), html`<b>${f} din ${tot}</b><i><u style="width:${100 * f / tot}%"></u></i><span>${p ? cate(p, 'o problemă', 'probleme') : ''}</span>`); };
    const lista = () => { put($('#lv', el), html`${L.map(([z, l]) => { const g = l.filter(o => V.r[id(z, o)]).length, p = l.filter(o => V.r[id(z, o)] > 1).length; return html`<details data-z="${z}" ${desch === z ? html`open` : ''}><summary><b class="au__z">${cod(z)}</b><span>${numeZona(z)}</span><span class="au__g ${p ? 'is-pb' : g === l.length ? 'is-ok' : ''}">${p ? icon('alert-triangle') : g === l.length ? icon('check') : ''}${g}/${l.length}</span></summary><div class="acc__b"><ul>${l.map(o => rand(id(z, o), nume(o), o[1], V.r[id(z, o)], true))}</ul>${g < l.length && html`<button type="button" class="btn btn--line btn--wide" data-tot="${z}">${icon('check')}${g ? 'Restul este în regulă' : 'Tot este în regulă'}</button>`}</div></details>`; })}<details data-z="niv" ${desch === 'niv' ? html`open` : ''}><summary><b class="au__z">Niv.</b><span>Niveluri și funcționare</span><span class="au__g">${NIVELE.filter(([n]) => V.n[n]).length}/${NIVELE.length}</span></summary><div class="acc__b"><ul>${NIVELE.map(([n, t]) => rand(n, t, 1, V.n[n], false))}</ul></div></details>`); prog(); fin(); };
    const fin = () => { const f = facute(), h = store.get('verificari', []).filter(x => x.m === M.id); put($('#fin', el), html`<label class="lab">Cine a verificat<input class="inp" id="cine" value="${V.cine}" maxlength="60" autocomplete="off"></label><div class="btnrow btnrow--fill"><button type="button" class="btn btn--big" data-gata ${f ? '' : html`disabled`}>${icon('share')}Încheie și trimite raportul</button></div>${h.length > 0 && html`<h2>Verificări anterioare</h2><ul class="rows">${h.slice(0, 8).map(x => html`<li><button type="button" class="row" data-h="${x.t}"><span class="row__t"><b>${data(x.t)}, ${ora(x.t)}</b><span>${x.p ? cate(x.p, 'O problemă', 'probleme') : 'Nicio problemă'}</span></span>${icon('chevron-right')}</button></li>`)}</ul>`}`); $('#cine', el).oninput = e => { V.cine = e.target.value.trim(); tine(); }; };
    const pune1 = (k2, v) => { const niv = !k2.includes('|'), t = niv ? V.n : V.r; if (v) t[k2] = v; else delete t[k2]; if (v < 2) delete V.x[k2]; tine(); const z = niv ? 'niv' : k2.split('|')[0], l = L.find(x => x[0] === z)?.[1]; if (v === 1 && l && zGata(z, l)) desch = L.find(([a, b]) => !zGata(a, b))?.[0] || 'niv'; else desch = z; const vechi = z; lista(); if (desch !== vechi) $(`[data-z="${desch}"] summary`, el)?.scrollIntoView({ block: 'center', behavior: calm() ? 'auto' : 'smooth' }); };
    const k2 = b => b.closest('[data-k]').dataset.k, st = q => (q.includes('|') ? V.r[q] : V.n[q]);
    const offs = [on(el, 'click', '[data-ok]', (e, b) => pune1(k2(b), st(k2(b)) === 1 ? 0 : 1)), on(el, 'click', '[data-pb]', (e, b) => { const q = k2(b); pune1(q, st(q) > 1 ? 0 : 2); }), on(el, 'click', '[data-st]', (e, b) => pune1(k2(b), +b.dataset.st)), on(el, 'input', '[data-x]', (e, b) => { V.x[k2(b)] = b.value.trim(); tine(); }), on(el, 'click', 'summary', (e, b) => { const z = b.parentElement.dataset.z; desch = b.parentElement.open ? null : z; }),
      on(el, 'click', '[data-tot]', (e, b) => { const z = b.dataset.tot, l = L.find(x => x[0] === z)[1]; l.forEach(o => { V.r[id(z, o)] ||= 1; }); tine(); desch = L.find(([a, c]) => !zGata(a, c))?.[0] || 'niv'; lista(); $(`[data-z="${desch}"] summary`, el)?.scrollIntoView({ block: 'center', behavior: calm() ? 'auto' : 'smooth' }); }),
      on(el, 'click', '[data-gata]', async () => { const f = facute(); if (f < tot && !await ask('Verificare neterminată', `Mai sunt ${cate(tot - f, 'un punct', 'puncte')} de bifat. Raportul spune câte ai verificat.`, 'Trimite așa')) return; const t = raport(); store.set('verificari', [{ t: Date.now(), m: M.id, p: probleme().length, x: t }, ...store.get('verificari', [])].slice(0, 40)); const a = toate(); delete a[M.id]; store.set('verif', a); const cine = V.cine; Object.assign(V, { r: {}, x: {}, n: {}, cine }); desch = null; lista(); scrollTo(0, 0); share({ title: `Verificare ${M.n}`, text: t }); }),
      on(el, 'click', '[data-h]', (e, b) => { const x = store.get('verificari', []).find(q => q.t === +b.dataset.h), s = sheet('Raport', html`<pre class="au__rap">${x.x}</pre><button type="button" class="btn btn--wide" data-tr>${icon('share')}Trimite din nou</button>`); $('[data-tr]', s.el).onclick = () => share({ title: `Verificare ${M.n}`, text: x.x }); })];
    lista(); offPag = () => offs.forEach(f => f());
  };

  /* ---------- date tehnice ---------- */
  const date = () => { put(el, html`<header class="band band--slim" data-tone="apa"><div><h1>Date tehnice și reguli</h1><p>Valori orientative pentru cele două tipuri obișnuite. Pentru mașina voastră contează cartea ei tehnică.</p></div></header><div class="wrap" data-tone="apa"><table class="tbl tbl--stack"><thead><tr>${DATE.cap.map(t => html`<th scope="col">${t || html`<span class="sr">Caracteristica</span>`}</th>`)}</tr></thead><tbody>${DATE.rand.map(([t, ...v]) => html`<tr><th scope="row">${t}</th>${v.map((x, i) => html`<td data-l="${DATE.cap[i + 1]}">${x}</td>`)}</tr>`)}</tbody></table><div class="grid grid--2 au__reg">${REGULI.map(([t, l]) => html`<section class="sheet"><h2>${t}</h2><ul class="dots">${l.map(x => html`<li>${x}</li>`)}</ul></section>`)}</div><div class="btnrow"><a class="btn" href="#/pompa">${icon('gauge')}Panoul pompei</a><a class="btn btn--line" href="#/teste/autospeciala">${icon('school')}Test</a><a class="btn btn--line" href="${adr('')}">${icon('firetruck')}Compartimentele</a></div></div>`); };

  /* ---------- drumul între pagini ---------- */
  const offs = [on(el, 'click', '[data-z]', (e, b) => { if (!b.classList.contains('au__e')) return; if (joc) raspuns(b.dataset.z); else location.hash = adr(b.dataset.z); }), on(el, 'click', '[data-ob]', (e, b) => alegeOb(b.dataset.ob)), on(el, 'click', '[data-modif]', () => { modif = !modif; ob = null; if (K) K.alege(zona, null); compartiment(); if (modif && !(inv[zona] || []).length) adauga(); }), on(el, 'click', '[data-adauga]', adauga), on(el, 'click', '[data-muta]', (e, b) => muta(+b.dataset.muta)),
    on(el, 'click', '[data-n]', (e, b) => { const j = +b.dataset.n, d = +b.dataset.d, o = inv[zona][j]; schimba(n => { n[zona][j][1] = Math.min(99, o[1] + d); }, o[1] + d < 1 ? `Scos: ${nume(o)}` : null); $$(`[data-n="${j}"][data-d="${d}"]`, el)[0]?.focus({ preventScroll: true }); }), on(el, 'change', '#mas', (e, b) => { if (b.value === '+') masinaNoua(); else schimbaMasina(b.value); }), on(el, 'click', '[data-trimite]', trimite), on(el, 'click', '[data-mai]', maiMult), on(el, 'click', '#q [data-r]', (e, b) => raspuns(b.dataset.r)), on(el, 'click', '[data-urm]', mai), on(el, 'click', '[data-nou]', joaca)];
  const route = async (s, q) => {
    jocOff(); modif = false; const vechi = zona; zona = are(s) ? s : null; ob = null;
    if (s === 'verificare' || s === 'date') { offPag?.(); offPag = null; pl?.off(); pl = K = porneste = null; et = []; pini = []; (s === 'date' ? date : verifica)(); return; }
    cadru(); $('.au', el).classList.toggle('is-joc', s === 'joc'); if (zona) { const c = q?.get('c'), o = c && (inv[zona] || []).find(x => x[0] === c); compartiment(); if (o) { ob = cheie(o); $$('[data-ob]', el).forEach(b => b.setAttribute('aria-pressed', b.dataset.ob === ob ? 'true' : 'false')); detalii(); } } else if (s === 'joc') joaca(); else cuprins();
    if (K) { if (zona) { deschide(zona); if (ob) { const x = ob; ob = null; setTimeout(() => { if (viu && zona) alegeOb(x); }, 900); } } else if (!joc) deschide(null, null, vechi ? 850 : 500); } else porni();
    const i = q?.get('i'); if (i) { history.replaceState(history.state, '', '#/autospeciala'); try { primeste(await dinLink(i)); } catch { toast('Linkul cu inventarul este incomplet.'); } }
  };
  route(ctx.sub, ctx.q);
  return { route: (s, q) => { route(s, q); scrollTo(0, 0); }, off: () => { viu = false; jocOff(); offs.forEach(f => f()); offPag?.(); pl?.off(); } };
}
