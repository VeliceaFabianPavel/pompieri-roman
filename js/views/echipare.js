import { html, put, $, raw, icon, on, seg, segs } from '../lib/dom.js';
import { store } from '../lib/store.js';
import { nr, shuffle } from '../lib/fmt.js';
import { alarm, audio, good, bad } from '../lib/sound.js';
import { PIESE, picto, pompier } from '../lib/pompier.js';

const OBL = ['lenj', 'cizme', 'cost', 'cag', 'cent', 'man', 'cas', 'rad', 'flu'], NU = ['pul', 'ine', 'adi', 'aud', 'sap'], LOC = ['arac', 'top', 'hal', 'gea', 'cor'];
const ROL = {
  s1: { t: 'Servantul 1', ia: ['arac', 'top'], nv: ['cor'], alt: 'cordiță de salvare, mănuși electroizolante, cizme de cauciuc, costum anticaloric' },
  s2: { t: 'Servantul 2', ia: ['arac'], nv: ['gea'], alt: 'geanta pentru chei și feșe, mănuși electroizolante, cizme de cauciuc, costum anticaloric' },
  s3: { t: 'Servantul 3', ia: ['arac', 'hal'], nv: ['cor'], alt: 'cordiță de salvare, mănuși electroizolante, cizme de cauciuc, costum anticaloric' },
  cmd: { t: 'Comandantul', ia: ['arac', 'top'], nv: ['cor'], alt: 'cordiță de salvare, mănuși electroizolante, cizme de cauciuc, costum anticaloric' },
  sof: { t: 'Conducătorul auto', ia: [], nv: [], alt: 'ARAC, mănuși suplimentare, cizme de cauciuc' },
};
const sec = t => (Math.floor(t * 10) / 10).toFixed(1).replace('.', ',');
const ALCUI = { top: 'Toporașul îl iau servantul 1 și comandantul.', hal: 'Halliganul îl ia servantul 3.', gea: 'Geanta pentru chei și feșe o ia, la nevoie, servantul 2.', cor: 'Cordița nu este în dotarea ta aici.' };

export default function (el) {
  let rol = store.get('rol', 's1'), pus = [], t0 = 0, pen = 0, runda = 0, raf, ordine = [];
  const inceput = () => {
    const r = store.get('rec-echipare');
    put(el, html`<header class="band band--slim"><div><h1>Echipare contra cronometru</h1><p>Sună alarma. Pune pe tine tot ce este obligatoriu, apoi ia ce îți revine la fața locului.</p></div></header>
      <div class="wrap wrap--read"><section class="sheet"><h2>Ce funcție ai?</h2>${seg('rol', Object.entries(ROL).map(([k, v]) => [k, v.t]), rol)}<button type="button" class="btn btn--fire btn--big btn--wide" data-go>${icon('bell')}Alarma</button><p class="muted">O piesă greșită costă 2 secunde.${r != null ? ` Recordul tău: ${nr(r, 1)} secunde.` : ''}</p></section><p><a href="#/ghid/roluri/echipament">Vezi întâi lista de echipament</a></p></div>`);
  };
  const timp = () => (performance.now() - t0) / 1000 + pen;
  const ceas = () => { const b = $('#t', el); if (!b) return; b.textContent = sec(timp()); raf = requestAnimationFrame(ceas); };
  const start = () => { audio(); alarm(); pus = []; pen = 0; runda = 1; t0 = performance.now(); joc(shuffle([...OBL, ...NU])); };
  const joc = l => {
    put(el, html`<div class="joc"><div class="joc__h"><h1>${runda === 1 ? 'La alertare: ce pui pe tine?' : `${ROL[rol].t}, la fața locului: ce iei?`}</h1><b class="num"><span id="t">${sec(timp())}</span> s</b></div><div class="joc__o" id="om">${raw(pompier(pus))}</div><div class="joc__m" id="zi" aria-live="polite"></div><div class="joc__p ${runda === 2 ? 'joc__p--2' : ''}">${l.map(i => html`<button type="button" data-p="${i}" title="${PIESE[i].t}">${raw(picto(i))}<span>${PIESE[i].sc || PIESE[i].t}</span></button>`)}</div></div>`);
    cancelAnimationFrame(raf); zi(); ceas(); scrollTo(0, 0);
  };
  // câte piese ai pus și, dacă ai greșit, de ce
  const zi = (t, gresit) => { const L = runda === 1 ? OBL : ROL[rol].ia; put($('#zi', el), html`<p class="joc__n num">${L.filter(x => pus.includes(x)).length} din ${L.length}</p>${t && html`<p>${t}</p>`}${gresit && html`<p class="joc__e">+2 secunde</p>`}`); };
  const ia = (b, i) => {
    const ok = runda === 1 ? OBL.includes(i) : ROL[rol].ia.includes(i), nv = runda === 2 && ROL[rol].nv.includes(i);
    if (nv) { zi('Asta iei doar la nevoie, la ordin.'); b.disabled = true; return; }
    if (!ok) { pen += 2; bad(); b.disabled = true; zi(PIESE[i].nu || ALCUI[i], true); return; }
    good(); pus.push(i); b.classList.add('is-pus'); b.disabled = true; put($('#om', el), raw(pompier(pus))); zi();
    if (runda === 1) { ordine.push(i); if (OBL.every(x => pus.includes(x))) { if (ROL[rol].ia.length) { runda = 2; setTimeout(() => joc(shuffle(LOC)), 350); } else gata(); } } else if (ROL[rol].ia.every(x => pus.includes(x))) gata();
  };
  const gata = () => {
    const t = Math.round(timp() * 10) / 10, r = store.get('rec-echipare'), nou = r == null || t < r; if (nou) store.set('rec-echipare', t); cancelAnimationFrame(raf);
    const i = x => ordine.indexOf(x), sfat = i('cas') < i('cag') ? 'Ai pus casca înaintea cagulei. În realitate ai fi scos-o din nou.' : i('man') < Math.max(i('cizme'), i('cost'), i('cent')) ? 'Mănușile se pun la urmă: cu ele pe mâini nu mai închizi nimic.' : i('cizme') < i('lenj') || i('cost') < i('lenj') ? 'Costumul unic este primul strat, sub tot restul.' : '';
    ordine = []; runda = 0;
    setTimeout(() => { put(el, html`<div class="wrap wrap--read"><div class="gata"><div class="gata__o">${raw(pompier(pus))}</div><div><p class="muted">${ROL[rol].t}, echipat în</p><h1>${nr(t, 1)} secunde</h1>${pen > 0 && html`<p>Din care ${pen} pentru piese greșite.</p>`}<p><b>${nou ? 'Record nou.' : `Recordul rămâne ${nr(r, 1)} secunde.`}</b></p>${sfat && html`<p>${sfat}</p>`}<p>La nevoie mai iei: ${ROL[rol].alt}.</p><div class="btnrow"><button type="button" class="btn btn--big" data-go>${icon('refresh')}Încă o dată</button><button type="button" class="btn btn--line btn--big" data-alt>Altă funcție</button></div></div></div></div>`); scrollTo(0, 0); }, 420);
  };
  segs(el, (k, v) => { rol = v; store.set('rol', v); });
  on(el, 'click', '[data-go]', start); on(el, 'click', '[data-alt]', inceput); on(el, 'click', '[data-p]', (e, b) => ia(b, b.dataset.p));
  inceput(); return { off: () => cancelAnimationFrame(raf) };
}
