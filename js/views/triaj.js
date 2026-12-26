import { html, put, $, $$, icon, on, seg, segs } from '../lib/dom.js';
import { store } from '../lib/store.js';
import { mmss, shuffle, cate } from '../lib/fmt.js';
import { toast, ask } from '../lib/ui.js';
import { log } from '../lib/jurnal.js';
import { good, bad } from '../lib/sound.js';

export const COD = { rosu: ['Roșu', 'Imediat. Risc vital.'], galben: ['Galben', 'Urgent, dar poate aștepta.'], verde: ['Verde', 'Poate merge. Se reevaluează.'], negru: ['Negru', 'Decedat sau fără șanse cu mijloacele de acum.'] };
// întrebările, pas cu pas; valoarea este următorul pas sau codul
const START = {
  mers: ['Poate merge?', 'Strigă: „Cine poate merge, să vină la mine!”', 'verde', 'resp'],
  resp: ['Respiră?', 'Privește pieptul, ascultă.', 'frecv', 'cale'],
  cale: ['Respiră după ce îi eliberezi calea aeriană?', 'Ridică mandibula, scoate ce vezi în gură. O singură încercare.', 'rosu', 'negru'],
  frecv: ['Respiră mai des de 30 de ori pe minut?', 'Numără 15 secunde: peste 7 respirații înseamnă da.', 'rosu', 'puls'],
  puls: ['Are puls la încheietură?', 'Sau: culoarea unghiei revine în cel mult 2 secunde. Oprește sângerarea masivă.', 'ment', 'rosu'],
  ment: ['Execută o comandă simplă?', '„Strânge-mă de mână.” „Deschide ochii.”', 'galben', 'rosu'],
};
const JUMP = {
  mers: ['Poate merge?', 'Copilul purtat în brațe se evaluează de la pasul următor.', 'verde', 'resp'],
  resp: ['Respiră?', 'Privește pieptul, ascultă.', 'frecv', 'cale'],
  cale: ['Respiră după ce îi eliberezi calea aeriană?', 'Ridică mandibula, scoate ce vezi în gură.', 'rosu', 'pulsc'],
  pulsc: ['Are puls?', 'Caută pulsul la braț sau la gât, cel mult 10 secunde.', 'vent', 'negru'],
  vent: ['Respiră după 5 ventilații?', 'Dă 5 ventilații, apoi verifică din nou.', 'rosu', 'negru'],
  frecv: ['Respiră între 15 și 45 de ori pe minut?', 'Mai rar de 15 sau mai des de 45 înseamnă nu.', 'puls', 'rosu'],
  puls: ['Are puls la încheietură?', 'Oprește sângerarea masivă.', 'ment', 'rosu'],
  ment: ['Răspunde la voce sau se apără la durere?', 'Alert, la voce sau cu mișcare potrivită la durere înseamnă da.', 'galben', 'rosu'],
};

export default function (el, ctx) { return ctx.page.id === 'exercitiu-triaj' ? exercitiu(el) : unealta(el); }

function unealta(el) {
  let copil = false, path = ['mers']; const N = () => store.get('triaj', { rosu: 0, galben: 0, verde: 0, negru: 0 });
  put(el, html`<div class="wrap"><h1 class="sr">Triaj START</h1><div class="grid grid--main"><section class="sheet"><div class="head">${seg('c', [['a', 'Adult'], ['c', 'Copil, 1–8 ani']], 'a')}<button type="button" class="textbtn" data-back>${icon('arrow-back-up')}Un pas înapoi</button></div><div id="q" class="intreb" aria-live="polite"></div></section>
    <section class="sheet"><h2>Câte victime</h2><div class="numar" id="n"></div><div class="btnrow btnrow--fill"><button type="button" class="btn" data-j>${icon('clipboard-list')}Notează în jurnal</button><button type="button" class="btn btn--line" data-z>De la zero</button></div></section></div>
    <p class="muted">Cel mult 30–60 de secunde pentru fiecare victimă. La triaj faci doar trei gesturi: eliberezi calea aeriană, oprești sângerarea masivă, pui codul. <a href="#/exercitiu-triaj">Exersează cu zece victime</a>.</p></div>`);
  const num = () => { const n = N(), t = Object.values(n).reduce((a, b) => a + b, 0); put($('#n', el), html`${Object.keys(COD).map(k => html`<div class="cod cod--${k}"><button type="button" data-c="${k}" data-d="-1" aria-label="Scade ${COD[k][0]}">−</button><span><b>${n[k]}</b>${COD[k][0]}</span><button type="button" data-c="${k}" data-d="1" aria-label="Adaugă ${COD[k][0]}">+</button></div>`)}<p><b>Total: ${t}</b></p>`); };
  const step = () => {
    const c = path[path.length - 1], T = copil ? JUMP : START, b = $('#q', el);
    if (COD[c]) { put(b, html`<div class="rezcod cod--${c}"><b>Cod ${COD[c][0].toLowerCase()}</b><span>${COD[c][1]}</span></div><button type="button" class="btn btn--big btn--wide" data-next>Următoarea victimă</button>`); return; }
    const [q, h] = T[c]; put(b, html`<p class="muted">Pasul ${path.length}</p><h2>${q}</h2><p>${h}</p><div class="btnrow btnrow--fill"><button type="button" class="btn btn--big" data-a="2">Da</button><button type="button" class="btn btn--big btn--line" data-a="3">Nu</button></div>`);
  };
  segs(el, (k, v) => { copil = v === 'c'; path = ['mers']; step(); });
  on(el, 'click', '[data-a]', (e, b) => { const n = (copil ? JUMP : START)[path[path.length - 1]][+b.dataset.a]; path.push(n); if (COD[n]) { const c = N(); c[n]++; store.set('triaj', c); num(); } step(); $('#q button', el)?.focus({ preventScroll: true }); });
  on(el, 'click', '[data-next]', () => { path = ['mers']; step(); });
  $('[data-back]', el).onclick = () => { if (path.length < 2) return; const last = path.pop(); if (COD[last]) { const c = N(); c[last] = Math.max(0, c[last] - 1); store.set('triaj', c); num(); } step(); };
  on(el, 'click', '[data-c]', (e, b) => { const c = N(); c[b.dataset.c] = Math.max(0, c[b.dataset.c] + +b.dataset.d); store.set('triaj', c); num(); });
  $('[data-j]', el).onclick = () => { const n = N(); log('triaj', `Triaj: ${n.rosu} roșu, ${n.galben} galben, ${n.verde} verde, ${n.negru} negru.`); toast('Notat în jurnal', ['Vezi', () => { location.hash = '#/jurnal'; }]); };
  $('[data-z]', el).onclick = async () => { if (await ask('Pornești de la zero?', 'Numărătoarea de acum se șterge.', 'De la zero')) { store.del('triaj'); num(); } };
  num(); step();
}

/* ---------- exercițiu: afli doar ce verifici, iar fiecare verificare costă secunde ---------- */
const POV = ['Bărbat, circa 40 de ani, căzut lângă roată.', 'Femeie, circa 30 de ani, întinsă lângă trotuar.', 'Tânăr, circa 20 de ani, cu fractură deschisă la gambă.', 'Femeie, circa 60 de ani, cu fața plină de sânge.', 'Bărbat în vârstă, pe scaunul din spate.', 'Șoferul, scos din mașină și întins pe asfalt.', 'Bărbat, circa 50 de ani, palid și transpirat.', 'Bărbat, circa 35 de ani, lovit la abdomen.', 'Pasager găsit la 10 metri de mașină.', 'Femeie, circa 45 de ani, scoasă din fum.', 'Persoană fără acte, cu haine arse.', 'Tânără, circa 18 ani, cu o plagă la coapsă.'];
const MERG = ['Femeie, circa 25 de ani, se plimbă printre mașini.', 'Adolescent, stă în picioare și se ține de braț.', 'Bărbat, circa 45 de ani, vine spre tine și cere ajutor.', 'Femeie, circa 60 de ani, așezată pe bordură.'];
const VER = [['mers', 'Poate merge?', 2], ['resp', 'Respiră?', 4], ['cale', 'Eliberez calea aeriană', 6], ['frecv', 'Număr respirațiile', 15], ['puls', 'Puls la încheietură', 5], ['ment', 'Comandă simplă', 4]];
function victima(cod) {
  const r = (a, b) => a + Math.floor(Math.random() * (b - a + 1)), v = { mers: false, resp: true, cale: null, f: r(12, 28), puls: true, ment: true };
  if (cod === 'verde') v.mers = true; else if (cod === 'negru') { v.resp = false; v.cale = false; v.puls = false; v.ment = false; }
  else if (cod === 'rosu') { const w = r(0, 3); if (w === 0) { v.resp = false; v.cale = true; v.ment = false; } else if (w === 1) v.f = r(32, 44); else if (w === 2) v.puls = false; else v.ment = false; }
  return v;
}
const raspuns = (v, k) => ({ mers: v.mers ? 'Da, merge.' : 'Nu poate merge.', resp: v.resp ? 'Respiră.' : 'Nu respiră.', cale: v.resp ? 'Calea aeriană era liberă.' : v.cale ? 'Începe să respire.' : 'Tot nu respiră.', frecv: v.resp || v.cale ? `${v.f} pe minut.` : 'Nu respiră.', puls: v.puls ? 'Pulsul se simte.' : 'Fără puls la încheietură.', ment: v.ment ? 'Execută comanda.' : 'Nu execută comanda.' }[k]);
const cod = v => (v.mers ? ['verde', 'poate merge'] : !v.resp ? (v.cale ? ['rosu', 'respiră doar după eliberarea căii aeriene'] : ['negru', 'nu respiră nici după eliberarea căii aeriene']) : v.f > 30 ? ['rosu', `respiră de ${v.f} de ori pe minut`] : !v.puls ? ['rosu', 'nu are puls la încheietură'] : !v.ment ? ['rosu', 'nu execută comenzi'] : ['galben', 'nu merge, dar respirația, pulsul și răspunsul sunt bune']);
const NEED = v => (v.mers ? ['mers'] : !v.resp ? ['mers', 'resp', 'cale'] : v.f > 30 ? ['mers', 'resp', 'frecv'] : !v.puls ? ['mers', 'resp', 'frecv', 'puls'] : ['mers', 'resp', 'frecv', 'puls', 'ment']);
function exercitiu(el) {
  let L, i, T, ok, seen, rez;
  const start = () => { const c = shuffle(['rosu', 'rosu', 'rosu', 'galben', 'galben', 'galben', 'verde', 'verde', 'negru', Math.random() < .5 ? 'rosu' : 'galben']), p = shuffle(POV), m = shuffle(MERG); L = c.map((x, k) => ({ p: x === 'verde' ? m.pop() : p[k], v: victima(x) })); i = T = ok = 0; rez = []; next(); };
  const intro = () => { const r = store.get('rec-triaj'); put(el, html`<header class="band"><div><h1>Exercițiu de triaj</h1><p>Zece victime. Afli doar ce verifici, iar fiecare verificare costă timp. Pune codul corect fără verificări în plus.</p></div></header><div class="wrap wrap--read">${r != null && html`<p>Cel mai bun rezultat: <b>${r} din 10</b></p>`}<div class="btnrow"><button type="button" class="btn btn--tone btn--big" data-go>${icon('player-play')}Începe</button><a class="btn btn--line btn--big" href="#/triaj">Vezi întâi algoritmul</a></div></div>`); };
  const next = () => { if (i >= L.length) return end(); seen = []; draw(); };
  const draw = (fin) => {
    const x = L[i]; put(el, html`<div class="wrap wrap--read"><div class="head"><h1 class="mini" style="margin:0">Victima ${i + 1} din 10</h1><b class="num">${mmss(T)}</b></div><section class="sheet"><p class="lead"><b>${x.p}</b></p>${seen.length > 0 && html`<ul class="vaz">${seen.map(k => html`<li><span>${VER.find(z => z[0] === k)[1]}</span><b>${raspuns(x.v, k)}</b></li>`)}</ul>`}
      ${fin ? html`<div class="rezcod cod--${fin.c[0]}"><b>${fin.ok ? 'Corect: ' : 'Era '}${COD[fin.c[0]][0].toLowerCase()}</b><span>${fin.c[1][0].toUpperCase() + fin.c[1].slice(1)}.${fin.plus ? ` Ai făcut ${cate(fin.plus, 'o verificare în plus', 'verificări în plus')}.` : fin.lipsa ? ' Ai ghicit: lipsea o verificare.' : ''}</span></div><button type="button" class="btn btn--big btn--wide" data-next>${i < 9 ? 'Următoarea victimă' : 'Vezi rezultatul'}</button>`
        : html`<div class="btnrow btnrow--fill">${VER.map(([k, t, s]) => html`<button type="button" class="btn btn--line" data-v="${k}" ${seen.includes(k) ? 'disabled' : ''}>${t}<small>${s} s</small></button>`)}</div><h2 class="mini" style="margin-top:1.25rem">Codul</h2><div class="coduri">${Object.keys(COD).map(k => html`<button type="button" class="cod--${k}" data-cod="${k}">${COD[k][0]}</button>`)}</div>`}</section></div>`);
  };
  const end = () => { const best = store.get('rec-triaj'); if (best == null || ok > best) store.set('rec-triaj', ok); put(el, html`<div class="wrap wrap--read"><h1>${ok} din 10 corecte</h1><p class="lead">Timp de triaj: ${mmss(T)}, în medie ${Math.round(T / 10)} secunde de victimă. ${ok === 10 && T <= 330 ? 'Excelent.' : ok >= 8 ? 'Bine. Încearcă să tai din verificări.' : 'Mai ia o dată algoritmul, apoi reia.'}</p><section class="sheet"><table class="tbl"><thead><tr><th>Victima</th><th>Codul tău</th><th>Corect</th></tr></thead><tbody>${rez.map(r => html`<tr><td>${r.p}</td><td><span class="pat cod--${r.a}"></span>${COD[r.a][0]}</td><td>${r.a === r.c[0] ? 'Da' : html`${COD[r.c[0]][0]}: ${r.c[1]}`}</td></tr>`)}</tbody></table></section><div class="btnrow"><button type="button" class="btn btn--big" data-go>Reia</button><a class="btn btn--line btn--big" href="#/triaj">Algoritmul</a></div></div>`); scrollTo(0, 0); };
  on(el, 'click', '[data-go]', start); on(el, 'click', '[data-next]', () => { i++; next(); });
  on(el, 'click', '[data-v]', (e, b) => { const k = b.dataset.v; seen.push(k); T += VER.find(z => z[0] === k)[2]; draw(); });
  on(el, 'click', '[data-cod]', (e, b) => { const x = L[i], c = cod(x.v), a = b.dataset.cod, need = NEED(x.v), o = a === c[0]; T += 3; if (o) { ok++; good(); } else bad(); rez.push({ p: x.p, a, c }); draw({ c, ok: o, plus: seen.filter(k => !need.includes(k)).length, lipsa: o && need.some(k => !seen.includes(k)) }); $('[data-next]', el).focus({ preventScroll: true }); });
  intro();
}
