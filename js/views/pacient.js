import { html, put, $, $$, icon, on, seg, segs, stepper, steppers } from '../lib/dom.js';
import { store } from '../lib/store.js';
import { nr, mmss, ora } from '../lib/fmt.js';
import { askText, toast } from '../lib/ui.js';
import { log } from '../lib/jurnal.js';
import { audio } from '../lib/sound.js';

const TAB = [['', 'XABCDE'], ['glasgow', 'Glasgow'], ['arsuri', 'Arsuri'], ['oxigen', 'Oxigen'], ['ore', 'Ore și cronometre']];
export default function (el, ctx) {
  let off = null;
  const route = sub => {
    off?.(); off = null; el.replaceChildren(); const k = TAB.some(t => t[0] === sub) ? sub : '';
    put(el, html`<nav class="pagetabs" aria-label="Evaluarea pacientului">${TAB.map(([h, t]) => html`<a href="#/pacient${h && '/' + h}" ${h === k ? html`aria-current="page"` : ''}>${t}</a>`)}</nav><div id="b"></div>`);
    const c = $('[aria-current]', el); c.parentElement.scrollLeft = c.offsetLeft - 60; off = { '': xabcde, glasgow, arsuri, oxigen, ore: ore }[k]($('#b', el));
  };
  route(ctx.sub); return { route, off: () => off?.() };
}
const jbtn = (t = 'Notează în jurnal') => html`<button type="button" class="btn btn--line" data-j>${icon('clipboard-list')}${t}</button>`;
const jlog = (el, f, k = 'med') => { $('[data-j]', el).onclick = () => { log(k, f()); toast('Notat în jurnal', ['Vezi', () => { location.hash = '#/jurnal'; }]); }; };

/* ---------- XABCDE ---------- */
const X = [
  ['X', 'Hemoragie masivă', 'Sânge care țâșnește sau curge continuu, haine îmbibate, baltă pe jos.', ['Apasă direct și ferm pe plagă.', 'Dacă nu se oprește: umple plaga cu fașă hemostatică și apasă, apoi pansament compresiv.', 'La membre: garou la 5–7 cm deasupra plăgii, nu pe articulație. Strânge până se oprește sângele și scrie ora.'], 'ore'],
  ['A', 'Calea aeriană și coloana', 'Vorbește? Atunci calea aeriană e liberă. Ascultă: horcăit, gâlgâit, șuierat.', ['Traumă: ține capul în ax cu mâinile și ridică mandibula, fără să extinzi gâtul.', 'Fără traumă: extensia capului și ridicarea bărbiei.', 'Aspiră secrețiile, scoate ce se vede în gură.', 'Pipă Guedel doar la inconștient, fără reflex de vomă. Apoi guler cervical, dacă mecanismul o cere.']],
  ['B', 'Respirația', 'Privește, ascultă, simte cel mult 10 secunde. Normal la adult: 12–20 pe minut.', ['Verifică dacă pieptul se ridică egal pe ambele părți.', 'Oxigen pe mască cu rezervor, 10–15 l/min, dacă saturația e sub 94% sau starea e critică.', 'Plagă care „suge” aer: acoper-o cu pansament cu valvă sau las-o neacoperită; nu o închide ermetic.', 'Sub 10 sau peste 30 de respirații pe minut: pregătește balonul.'], 'oxigen'],
  ['C', 'Circulația', 'Puls, culoare, temperatură. Apasă unghia: culoarea revine în 2 secunde?', ['Caută sângerări ascunse: torace, abdomen, bazin, coapse, pe jos.', 'Bazin instabil sau mecanism puternic: centură pelvină, fără să apeși pe bazin.', 'Imobilizează femurul. Ține pacientul culcat și la cald.']],
  ['D', 'Starea neurologică', 'AVPU: alert, răspunde la voce, la durere, nu răspunde.', ['Pupile: egale? Reacționează la lumină?', 'Măsoară glicemia, dacă ai aparat.', 'Scorul Glasgow, notat cu ora.'], 'glasgow'],
  ['E', 'Expunere și căldură', 'Dezbracă atât cât e nevoie ca să vezi toate leziunile, și în spate.', ['Acoperă imediat cu folie izotermă și pătură. Hipotermia agravează sângerarea.', 'Întreabă de alergii, medicamente, boli, ultima masă și cum s-a întâmplat.'], 'arsuri'],
];
function xabcde(el) {
  const S = store.get('xabcde', {}) || {};
  put(el, html`<div class="wrap wrap--read"><div class="head"><h1>XABCDE</h1><button type="button" class="textbtn" data-reset>${icon('refresh')}Pacient nou</button></div><p>Rezolvi pericolul găsit la o literă înainte să treci la următoarea. Când starea se schimbă, reiei de la X.</p>
    <ol class="lit">${X.map(([l, t, v, f, k]) => html`<li class="sheet" data-l="${l}"><label class="lit__h"><b>${l}</b><span><strong>${t}</strong><small data-ts></small></span><input type="checkbox" ${S[l] ? 'checked' : ''} aria-label="${t}: verificat"></label><p>${v}</p><ul class="dots">${f.map(x => html`<li>${x}</li>`)}</ul>${k && html`<a class="btn btn--line btn--sm" href="#/pacient/${k}">${{ ore: 'Pornește ora garoului', oxigen: 'Cât ține butelia', glasgow: 'Calculează Glasgow', arsuri: 'Suprafața arsă' }[k]}</a>`}</li>`)}</ol>${jbtn()}</div>`);
  const ui = () => $$('[data-l]', el).forEach(li => { const t = S[li.dataset.l]; li.classList.toggle('is-ok', Boolean(t)); $('[data-ts]', li).textContent = t ? `verificat la ${ora(t)}` : ''; $('input', li).checked = Boolean(t); });
  on(el, 'change', '[data-l] input', (e, i) => { const l = i.closest('[data-l]').dataset.l; if (i.checked) S[l] = Date.now(); else delete S[l]; store.set('xabcde', S); ui(); });
  $('[data-reset]', el).onclick = () => { Object.keys(S).forEach(k => delete S[k]); store.set('xabcde', S); ui(); scrollTo({ top: 0 }); };
  jlog(el, () => { const d = X.filter(x => S[x[0]]); return d.length ? `Evaluare XABCDE: ${d.map(x => `${x[0]} ${ora(S[x[0]])}`).join(', ')}.` : 'Evaluare XABCDE începută.'; }); ui();
}

/* ---------- Glasgow ---------- */
const G = {
  adult: { O: [[4, 'Deschide ochii spontan'], [3, 'La voce'], [2, 'La durere'], [1, 'Nu îi deschide']], V: [[5, 'Orientat, coerent'], [4, 'Confuz'], [3, 'Cuvinte nepotrivite'], [2, 'Sunete, fără cuvinte'], [1, 'Nimic']], M: [[6, 'Execută comenzi'], [5, 'Localizează durerea'], [4, 'Retrage la durere'], [3, 'Îndoaie anormal brațele'], [2, 'Întinde anormal brațele'], [1, 'Nu se mișcă']] },
  mic: { O: [[4, 'Deschide ochii spontan'], [3, 'La voce'], [2, 'La durere'], [1, 'Nu îi deschide']], V: [[5, 'Gângurește, zâmbește'], [4, 'Plânge, dar se liniștește greu'], [3, 'Plânge la durere'], [2, 'Geme la durere'], [1, 'Nimic']], M: [[6, 'Se mișcă normal, spontan'], [5, 'Retrage la atingere'], [4, 'Retrage la durere'], [3, 'Îndoaie anormal brațele'], [2, 'Întinde anormal brațele'], [1, 'Nu se mișcă']] },
};
function glasgow(el) {
  let cine = 'adult'; const S = { O: 4, V: 5, M: 6 };
  const T = { O: 'Ochi', V: 'Vorbire', M: 'Mișcare' };
  const draw = () => {
    put(el, html`<div class="wrap wrap--read"><h1>Scala Glasgow</h1>${seg('c', [['adult', 'Adult și copil mare'], ['mic', 'Copil sub 2 ani']], cine)}<div class="gcs" id="tot" role="status"></div><div class="grid grid--3">${Object.entries(G[cine]).map(([k, l]) => html`<fieldset class="sheet"><legend class="sr">${T[k]}</legend><h2>${T[k]}</h2><div class="optl">${l.map(([p, t]) => html`<label class="check"><input type="radio" name="${k}" value="${p}" ${S[k] === p ? 'checked' : ''}><span>${t}</span><b>${p}</b></label>`)}</div></fieldset>`)}</div>${jbtn()}<p class="muted">Scrie scorul pe componente și cu ora: contează cum se schimbă. Dacă pacientul este sedat, intubat sau are ochii umflați, notează asta lângă scor.</p></div>`);
    tot(); jlog(el, () => `Glasgow ${S.O + S.V + S.M} (O${S.O} V${S.V} M${S.M}).`);
  };
  const tot = () => { const t = S.O + S.V + S.M, [lv, m] = t <= 8 ? ['alert', 'Comă. Protejează calea aeriană și cere echipaj medical.'] : t <= 12 ? ['warn', 'Afectare moderată. Reevaluează la fiecare 5 minute.'] : t < 15 ? ['', 'Afectare ușoară. Reevaluează des.'] : ['', 'Normal.']; const b = $('#tot', el); b.dataset.level = lv; put(b, html`<b>${t}</b><span>O${S.O} V${S.V} M${S.M}<br>${m}</span>`); };
  draw(); segs(el, (k, v) => { cine = v; draw(); }); on(el, 'change', 'input[type=radio]', (e, i) => { S[i.name] = +i.value; tot(); });
}

/* ---------- arsuri ---------- */
const VARSTE = { adult: { t: 'Peste 10 ani', cap: 4.5, picior: 9 }, copil: { t: 'În jur de 5 ani', cap: 7, picior: 7.75 }, sugar: { t: 'Sub 1 an', cap: 9, picior: 6.75 } };

const CORP = { cap: 'M60 3c9 0 14 7 13.5 17-.500 9-4 14-6.5 17v8H53v-8c-2.5-3-6-8-6.5-17C46 10 51 3 60 3z', piept: 'M53 46h14c8 1 14 3 18 6l-1 40H36l-1-40c4-3 10-5 18-6z', abd: 'M36 93h48l2 28c-8 5-14 6-19 6H53c-5 0-11-1-19-6z', per: 'M53 128h14l-4 13h-6z', brat: 'M34 53c-7 3-9 11-10 22l-3 29-8 32c-2 8 7 11 10 3l9-32 4-24z', picior: 'M34 123c6 4 11 5 18 5l5 14-2 46-2 50c0 9-14 10-14 1l-3-52z' };
function arsuri(el) {
  let age = 'adult'; const S = {}, st = { palme: 0 };
  const Z = f => { const p = f ? 'fata' : 'spate', n = f ? 'în față' : 'în spate'; return [[`cap-${p}`, `Cap și gât, ${n}`, 'cap', 0], [`sus-${p}`, f ? 'Torace' : 'Spate, sus', 'piept', 0], [`jos-${p}`, f ? 'Abdomen' : 'Spate, jos', 'abd', 0], ...(f ? [['perineu', 'Perineu', 'per', 0]] : []), [`bs-${p}`, `Braț ${f ? 'drept' : 'stâng'}, ${n}`, 'brat', 0], [`bd-${p}`, `Braț ${f ? 'stâng' : 'drept'}, ${n}`, 'brat', 1], [`ps-${p}`, `Picior ${f ? 'drept' : 'stâng'}, ${n}`, 'picior', 0], [`pd-${p}`, `Picior ${f ? 'stâng' : 'drept'}, ${n}`, 'picior', 1]]; };
  const pct = k => { const V = VARSTE[age]; return /^cap/.test(k) ? V.cap : /^(sus|jos)/.test(k) ? 9 : k === 'perineu' ? 1 : /^b/.test(k) ? 4.5 : V.picior; };
  const fig = f => html`<figure><svg viewBox="0 0 120 252" class="corp" role="group" aria-label="${f ? 'Corpul văzut din față' : 'Corpul văzut din spate'}">${Z(f).map(([k, t, d, m]) => html`<path d="${CORP[d]}" ${m ? html`transform="matrix(-1 0 0 1 120 0)"` : ''} data-z="${k}" role="button" tabindex="0" aria-pressed="false"><title>${t}</title></path>`)}</svg><figcaption>${f ? 'Față' : 'Spate'}</figcaption></figure>`;
  put(el, html`<div class="wrap"><h1>Suprafața arsă</h1><div class="grid grid--main"><section class="sheet">${seg('a', Object.entries(VARSTE).map(([k, v]) => [k, v.t]), age)}<p>Atinge zonele arse. O atingere: toată zona. Două: jumătate. Trei: nimic.</p><div class="corpuri">${fig(true)}${fig(false)}</div><div style="max-width:20rem">${stepper({ id: 'palme', label: 'Zone mici, în palme de-ale pacientului', value: 0, min: 0, max: 30, step: 1, unit: '× 1%' })}</div><button type="button" class="textbtn" data-reset>${icon('refresh')}De la capăt</button></section>
    <div class="grid"><section class="sheet"><div class="gcs" id="tot" role="status"></div>${jbtn()}<p class="muted">Înroșirea simplă, fără bășici, nu se pune la socoteală.</p></section>
    <section class="sheet"><h2>Prim ajutor</h2><ol class="steps"><li>Oprește arderea. Scoate hainele care nu sunt lipite, inelele, ceasul.</li><li>Răcește cu apă curgătoare 20 de minute, cât mai repede; ajută și în primele 3 ore. Fără gheață.</li><li>Ține pacientul la cald. La copii și la arsuri întinse, oprește răcirea dacă tremură.</li><li>Acoperă cu folie alimentară sau pansament steril care nu se lipește. Nu sparge bășicile.</li><li>Pulbere chimică: scutur-o întâi, apoi spală mult.</li></ol><button type="button" class="btn btn--tone" data-rac>${icon('hourglass')}Pornește 20 de minute de răcire</button><p>Suspectează calea aeriană arsă dacă a fost în spațiu închis, are funingine la nas, voce răgușită sau sprâncene pârlite. Dă oxigen și cere echipaj medical.</p></section></div></div></div>`);
  const S2 = steppers(el, () => tot());
  const sum = () => Math.min(100, Object.entries(S).reduce((a, [k, v]) => a + pct(k) * v, 0) + S2.get('palme'));
  const tot = () => { const t = sum(), mare = t >= (age === 'adult' ? 15 : 10), b = $('#tot', el); b.dataset.level = t >= 30 ? 'alert' : mare ? 'warn' : ''; put(b, html`<b>${nr(t, 1)}<small>%</small></b><span>${!t ? 'Nicio zonă aleasă.' : mare ? 'Arsură întinsă: risc de șoc. Cere echipaj medical și anunță suprafața.' : 'Sub pragul de arsură întinsă. Fața, mâinile, articulațiile și perineul cer totuși spital.'}</span>`); };
  const flip = p => { const k = p.dataset.z, v = S[k] || 0; S[k] = v === 0 ? 1 : v === 1 ? .5 : 0; p.dataset.v = S[k]; p.setAttribute('aria-pressed', S[k] > 0); tot(); };
  on(el, 'click', '[data-z]', (e, p) => flip(p)); on(el, 'keydown', '[data-z]', (e, p) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); flip(p); } });
  segs(el, (k, v) => { age = v; tot(); }); $('[data-reset]', el).onclick = () => { Object.keys(S).forEach(k => delete S[k]); $$('[data-z]', el).forEach(p => { p.dataset.v = 0; p.setAttribute('aria-pressed', 'false'); }); S2.set('palme', 0); tot(); };
  $('[data-rac]', el).onclick = () => { audio(); pornit('Răcirea arsurii', 1200); toast('Au pornit 20 de minute', ['Vezi', () => { location.hash = '#/pacient/ore'; }]); };
  jlog(el, () => `Arsuri pe aproximativ ${nr(sum(), 1)}% din corp (${VARSTE[age].t.toLowerCase()}).`); tot();
}

/* ---------- oxigen ---------- */
function oxigen(el) {
  const s = store.get('oxigen', { v: 5, p: 150, q: 15 });
  put(el, html`<div class="wrap wrap--read"><h1>Cât ține butelia de oxigen</h1><section class="sheet"><fieldset><legend class="mini">Butelia</legend>${seg('v', [[2, '2 l'], [3, '3 l'], [5, '5 l'], [10, '10 l'], [20, '20 l']], s.v)}</fieldset><fieldset><legend class="mini">Debitul</legend>${seg('q', [[2, '2'], [4, '4'], [6, '6'], [10, '10'], [15, '15 l/min']], s.q)}</fieldset>${stepper({ id: 'p', label: 'Presiunea pe manometru', value: s.p, min: 0, max: 300, step: 10, unit: 'bar' })}<div class="vals vals--2" id="o" role="status"></div>${jbtn()}<p class="muted">Se oprește la 10 bar, ca să rămână o rezervă în butelie.</p></section><section class="sheet"><h2>Siguranță</h2><ul class="dots"><li>Fără flacără, țigară sau grăsime pe racorduri.</li><li>La șoc electric, îndepărtează masca la cel puțin 1 metru de pieptul pacientului.</li><li>La intoxicație cu fum sau monoxid de carbon, dă debitul maxim pe mască cu rezervor, oricât arată pulsoximetrul: aparatul nu deosebește monoxidul de oxigen.</li></ul></section></div>`);
  const S = steppers(el, () => draw()), min = () => Math.max(0, (S.get('p') - 10) * s.v / s.q);
  const draw = () => { s.p = S.get('p'); store.set('oxigen', s); const m = min(); put($('#o', el), html`<div class="val val--big" data-level="${m < 10 ? 'alert' : m < 20 ? 'warn' : ''}"><span>Mai ține</span><b>${m >= 60 ? html`${Math.floor(m / 60)}<small> h </small>${nr(Math.floor(m % 60))}<small> min</small>` : html`${nr(Math.floor(m))}<small> min</small>`}</b></div><div class="val val--big"><span>Se termină la</span><b>${ora(Date.now() + m * 60000)}</b></div>`); };
  segs(el, (k, v) => { s[k] = +v; draw(); }); jlog(el, () => `Oxigen: butelie de ${s.v} l, ${s.p} bar, ${s.q} l/min, ajunge ${nr(Math.floor(min()))} minute.`); draw(); const t = setInterval(draw, 20000); return () => clearInterval(t);
}

/* ---------- ore ---------- */
export function pornit(t, lim) { const o = { id: 'o' + Date.now().toString(36), t, start: Date.now(), lim: lim || 0 }; store.set('ore', [...store.get('ore', []), o]); log('med', `${t}: pornit.`); return o; }
const SABLON = [['Garou', 0], ['Răcirea arsurii', 1200], ['Reevaluare la 5 minute', 300], ['Adrenalină', 180]];
function ore(el) {
  put(el, html`<div class="wrap wrap--read"><h1>Ore și cronometre</h1><p>Rămân pornite și când schimbi pagina sau închizi telefonul.</p><div class="btnrow btnrow--fill">${SABLON.map(([t, l]) => html`<button type="button" class="btn btn--line" data-t="${t}" data-lim="${l}">${icon(l ? 'hourglass' : 'clock')}${t}</button>`)}<button type="button" class="btn btn--line" data-alt>${icon('plus')}Altceva</button></div><div id="l" class="orel"></div></div>`);
  let sig = ''; const L = $('#l', el), get = () => store.get('ore', []);
  const draw = () => {
    const a = get(), k = a.map(o => o.id + (o.end || '')).join(); if (k !== sig) { sig = k; put(L, a.length ? html`${[...a].reverse().map(o => html`<article class="sheet" data-id="${o.id}"><div><h2>${o.t}</h2><p class="muted">de la ${ora(o.start)}${o.end ? ` până la ${ora(o.end)}` : ''}</p></div><b data-v></b>${o.end ? html`<button type="button" class="iconbtn" data-del aria-label="Șterge ${o.t}">${icon('trash')}</button>` : html`<button type="button" class="btn btn--line" data-end>Oprește</button>`}</article>`)}` : html`<p class="gol">Niciun cronometru pornit.</p>`); }
    const now = Date.now(); a.forEach(o => { const c = $(`[data-id="${o.id}"]`, L); if (!c) return; const s = ((o.end || now) - o.start) / 1000, late = o.lim && s >= o.lim && !o.end; $('[data-v]', c).textContent = o.lim && !o.end ? (late ? 'Gata' : mmss(o.lim - s + .99)) : mmss(s); c.dataset.level = late ? 'warn' : ''; });
  };
  on(el, 'click', '[data-t]', async (e, b) => { audio(); let t = b.dataset.t; if (t === 'Garou') { const u = await askText('Unde este garoul?', { label: 'Membrul', placeholder: 'coapsa stângă', yes: 'Pornește ora' }); if (u === null) return; if (u) t += ': ' + u; } pornit(t, +b.dataset.lim); draw(); });
  $('[data-alt]', el).onclick = async () => { audio(); const t = await askText('Ce cronometrezi?', { label: 'Nume', placeholder: 'De exemplu: evacuare', yes: 'Pornește' }); if (t) { pornit(t, 0); draw(); } };
  on(el, 'click', '[data-end]', (e, b) => { const a = get(), o = a.find(x => x.id === b.closest('[data-id]').dataset.id); o.end = Date.now(); store.set('ore', a); log('med', `${o.t}: oprit după ${mmss((o.end - o.start) / 1000)}.`); draw(); });
  on(el, 'click', '[data-del]', (e, b) => { store.set('ore', get().filter(x => x.id !== b.closest('[data-id]').dataset.id)); draw(); });
  draw(); const t = setInterval(draw, 500); return () => clearInterval(t);
}
