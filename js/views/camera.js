import { html, put, $, $$, icon, on, raw } from '../lib/dom.js';
import { store } from '../lib/store.js';
import { nr, mmss, cate } from '../lib/fmt.js';
import { good, bad, beep, buzz } from '../lib/sound.js';
import { nou, pas, puls, risc, acum, semne, CRAPATA } from '../lib/simfoc.js';
import { FENOMENE, MISIUNI, GRESELI } from '../content/camera.js';

const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const RIT = [[1, '×1'], [5, '×5'], [15, '×15']];

// două grafice mici, unul sub altul, cu același timp; citești valorile cu degetul sau cu mausul
function grafic(el) {
  put(el, html`<figure class="cf__gr"><figcaption><b>La plafon, °C</b><span id="grV"></span></figcaption><svg id="gr" role="img" aria-label="Temperatura la plafon și oxigenul, în timp"></svg></figure><ol class="cf__ev" id="grE"></ol>`);
  const S = $('#gr', el), V = $('#grV', el); let W = 360, D = [], ev = [], deg = null; const H1 = 118, H2 = 52, ST = 42, DR = 8, SUS = 8, GOL = 26, H = SUS + H1 + GOL + H2 + 20;
  const des = () => {
    const t1 = Math.max(120, D.at(-1)?.[0] || 0), X = t => ST + t / t1 * (W - ST - DR), Y = v => SUS + H1 - v / 1000 * H1, y2 = SUS + H1 + GOL, O = v => y2 + H2 - v / 21 * H2, pasT = [30, 60, 120, 300, 600].find(p => t1 / p <= 6) || 900, l = (i, f) => D.map((p, j) => `${j ? 'L' : 'M'}${X(p[0]).toFixed(1)} ${f(Math.min(1000, p[i])).toFixed(1)}`).join(''); let s = '';
    for (const v of [0, 500, 1000]) s += `<path class="gl" d="M${ST} ${Y(v)}H${W - DR}"/><text x="${ST - 6}" y="${Y(v) + 5}" text-anchor="end">${nr(v)}</text>`; for (const v of [0, 21]) s += `<path class="gl" d="M${ST} ${O(v)}H${W - DR}"/><text x="${ST - 6}" y="${O(v) + 5}" text-anchor="end">${v}</text>`; for (let t = pasT; t <= t1; t += pasT) s += `<text x="${X(t)}" y="${H - 3}" text-anchor="${X(t) > W - 24 ? 'end' : 'middle'}">${mmss(t)}</text>`;
    s += `<text class="et" x="${ST}" y="${y2 - 7}">Oxigen, %</text>`; if (D.length > 1) s += `<path class="lt" d="${l(1, Y)}"/><path class="lo" d="${l(2, O)}"/>`; for (const e of ev) s += `<path class="le" d="M${X(e.la)} ${SUS}V${y2 + H2}"/><circle class="pe" cx="${X(e.la)}" cy="${Y(Math.min(1000, e.T))}" r="5"/>`;
    const q = deg == null ? null : D.reduce((a, p) => (Math.abs(p[0] - deg) < Math.abs(a[0] - deg) ? p : a), D[0]); if (q) s += `<path class="lc" d="M${X(q[0])} ${SUS}V${y2 + H2}"/><circle class="pt" cx="${X(q[0])}" cy="${Y(Math.min(1000, q[1]))}" r="5"/><circle class="po" cx="${X(q[0])}" cy="${O(q[2])}" r="5"/>`; V.textContent = q ? `${mmss(q[0])}: ${nr(q[1], 0)} °C, oxigen ${nr(q[2], 0)} %` : ''; S.setAttribute('viewBox', `0 0 ${W} ${H}`); S.setAttribute('height', H); S.innerHTML = s;
  };
  const ro = new ResizeObserver(() => { const w = Math.round(S.getBoundingClientRect().width); if (w && w !== W) { W = w; des(); } }); ro.observe(S);
  const mut = e => { const b = S.getBoundingClientRect(), t1 = Math.max(120, D.at(-1)?.[0] || 0); deg = Math.max(0, Math.min(t1, (e.clientX - b.left - ST) / (b.width - ST - DR) * t1)); des(); }, gata = () => { if (deg != null) { deg = null; des(); } }; S.addEventListener('pointermove', mut); S.addEventListener('pointerdown', mut); S.addEventListener('pointerleave', gata); S.addEventListener('pointercancel', gata);
  return { pune: (d, e) => { D = d; if (e.length !== ev.length) put($('#grE', el), e.map(x => html`<li><b>${mmss(x.la)}</b> ${x.t}</li>`)); ev = [...e]; des(); }, off: () => ro.disconnect() };
}

export default function (el, ctx) {
  let s = nou(), F = null, M = null, C, G = null, viu = true, cer = 0, merge = false, ritm = 5, hist = [[0, 20, 21]], gres = [], tM = 0, gata = false, mesaj = null, strip = '', faza = 0, tF = 0, ajut = false, ultPuls = -99, evN = 0, tG = 0, tinut = false;
  const best = () => store.get('camera-mis', {});
  put(el, html`<div class="po cf" data-tone="foc"><header class="po__h"><h1>Camera în flăcări</h1><label><span class="sr">Alege ce vrei să vezi sau misiunea</span><select class="inp" id="mis"><option value="">Experiment liber</option><optgroup label="Vezi fenomenul">${FENOMENE.map(f => html`<option value="${f.id}">${f.t}</option>`)}</optgroup><optgroup label="Misiuni">${MISIUNI.map(m => html`<option value="${m.id}">${m.t}</option>`)}</optgroup></select></label></header>
    <div class="po__st"><div class="po__r"><div id="radio" aria-live="polite"></div><p class="po__a" id="al" role="status" hidden></p></div>
      <div class="po__p"><div class="cf__s"><div class="cf__3" id="st"><div class="load">Se construiește camera…</div></div><dl class="cf__v" id="val"></dl><button type="button" class="cf__o" id="ved" aria-pressed="false">${icon('door')}<span>Din hol</span></button></div><div id="grD"></div></div></div>
    <div class="po__c"><div class="cf__c">
      <div class="cf__u"><span id="usaL">Ușa</span><div class="seg seg--fill" data-tone="ink" role="group" aria-labelledby="usaL">${[['0', 'Închisă'], ['.16', 'Crăpată'], ['1', 'Deschisă']].map(([v, t]) => html`<button type="button" data-u="${v}" aria-pressed="false">${t}</button>`)}</div></div>
      <div class="cf__a" data-tone="apa"><button type="button" class="btn btn--line" id="puls">${icon('droplet')}<span>Puls la plafon</span></button><button type="button" class="btn btn--tone" id="atac">${icon('target')}<span>Atac<small>ține apăsat</small></span></button></div>
      <div class="cf__t"><button type="button" class="btn btn--line" id="geam">${icon('hammer')}<span>Sparge fereastra</span></button><button type="button" class="btn btn--line" id="joc"></button><div class="seg" data-tone="ink" role="group" aria-label="Viteza timpului" id="rit">${RIT.map(([v, t]) => html`<button type="button" data-r="${v}" aria-pressed="false">${t}</button>`)}</div></div>
    </div></div>
    <div class="po__j"><div id="grM"></div><div id="jos" class="cf__j"></div></div></div>`);

  /* graficul stă sub cameră pe ecran lat și sub comenzi pe telefon */
  const mq = matchMedia('(min-width: 60em)'), cg = document.createElement('div'); cg.className = 'cf__g'; const aseaza = () => $(mq.matches ? '#grD' : '#grM', el).append(cg); aseaza(); G = grafic(cg); mq.addEventListener('change', aseaza);

  /* textele */
  const jos = () => { const b = best(); put($('#jos', el), html`${F && html`<section><h2>Ce urmărești</h2><ul class="dots">${F.semne.map(x => html`<li>${x}</li>`)}</ul><p><a href="#/ghid/stingere/${F.g}">${F.t} în ghid</a></p></section>`}
    <section><h2>Misiuni</h2><ul class="rows">${MISIUNI.map(m => html`<li><button type="button" class="row" data-mis="${m.id}"><span class="row__t"><b>${m.t}</b><span>${m.d}</span></span><span class="row__m">${b[m.id] != null ? b[m.id] + ' p' : ''}</span>${icon('chevron-right')}</button></li>`)}</ul></section>
    <section><h2>Vezi fenomenul</h2><ul class="rows">${FENOMENE.map(f => html`<li><button type="button" class="row" data-mis="${f.id}"><span class="row__t"><b>${f.t}</b><span>${f.d}</span></span>${icon('chevron-right')}</button></li>`)}</ul></section>
    <p class="muted">Model didactic simplificat pentru o cameră de 5 × 4 m. Arată cum se leagă aerul, fumul și temperatura; nu prezice un incendiu real.</p>`); };
  const spune = (t, l = 'warn', d = 4.5) => { mesaj = { t, l, r: d }; };
  const radio = () => {
    if (gata || strip === 'fin') return; let a, b, e = null;
    if (M) { e = M.scop.map(([t, f]) => [t, f(s, gres)]); if (ajut) { a = M.cum; b = ''; } else if (M.hol && C?.mod() === 'hol' && s.ud < .97 && s.jurnal.every(j => j.k !== 'bd')) [a, b] = tM < 6 ? [M.zi, ''] : semne(s); else { a = tM < 7 ? M.zi : acum(s)[0]; b = ''; } }
    else if (F && !F.gataE) { a = F.cap.find(c => c[0](s))[1]; b = ''; } else [a, b] = acum(s);
    const k = a + b + ajut + JSON.stringify(e); if (k === strip) return; strip = k;
    put($('#radio', el), html`<div class="po__o cf__m"><p><b>${a}</b>${b && html`<br>${b}`}</p>${M && html`<button type="button" class="textbtn" data-cum aria-expanded="${ajut ? 'true' : 'false'}">${ajut ? 'Ascunde' : 'Cum?'}</button>`}</div>${e && html`<ul class="cf__k">${e.map(([t, k], i) => { const pic = i === 0; return html`<li class="${pic ? (k ? '' : 'is-r') : k ? 'is-v' : ''}">${icon(pic ? (k ? 'circle' : 'x') : k ? 'check' : 'circle')}${t}</li>`; })}</ul>`}`);
  };
  const valori = () => { const ascuns = Boolean(C) && blocat() && s.usa < .5; if (cg.hidden !== ascuns) cg.hidden = ascuns; const L = ascuns ? [['Ușa, sus', nr(s.Tu, 0) + ' °C'], ['Pulsuri', nr(s.nP || 0)], ['Timp', mmss(tM)]] : [['Plafon', nr(s.T, 0) + ' °C'], ['Oxigen', nr(s.O, 0) + ' %'], ['Fum la', nr(s.z, 1) + ' m'], ['Timp', mmss(M ? tM : s.t)]]; const t = JSON.stringify(L); if (t === valori.t) return; valori.t = t; put($('#val', el), L.map(([a, b]) => html`<div><dt>${a}</dt><dd>${b}</dd></div>`)); };
  const comenzi = () => {
    const t = [s.usa, s.geam, merge, ritm, C?.mod(), gata, M?.id, s.jet > 0, F && !F.gataE].join(); if (t === comenzi.t) return; comenzi.t = t; $$('[data-u]', el).forEach(b => b.setAttribute('aria-pressed', Math.abs(+b.dataset.u - s.usa) < .02 ? 'true' : 'false')); const g = $('#geam', el); g.disabled = Boolean(s.geam); $('span', g).textContent = s.geam ? 'Fereastră spartă' : 'Sparge fereastra';
    put($('#joc', el), html`${icon(merge ? 'player-pause' : 'player-play')}<span>${merge ? 'Pauză' : s.t ? 'Continuă' : 'Pornește'}</span>`); $('#joc', el).classList.toggle('btn--line', merge || gata); $('#rit', el).hidden = Boolean(M || (F && !F.gataE)); $$('[data-r]', el).forEach(b => b.setAttribute('aria-pressed', +b.dataset.r === ritm ? 'true' : 'false')); const v = $('#ved', el), h = C?.mod() === 'hol'; v.setAttribute('aria-pressed', h ? 'true' : 'false'); $('span', v).textContent = h ? 'Secțiune' : 'Din hol'; v.hidden = blocat() || C === null; $('#atac', el).classList.toggle('is-on', s.jet > 0);
  };
  const blocat = () => Boolean(M?.hol && !gata && s.ud < .97 && s.jurnal.every(j => j.k !== 'bd'));
  const greseala = k => { if (!M || gata || gres.some(g => g.k === k)) return; gres.push({ k, t: GRESELI[k][0], p: GRESELI[k][1] }); bad(); };

  /* începutul unui fenomen, al unei misiuni sau experimentul liber */
  const porneste = id => {
    F = FENOMENE.find(f => f.id === id) || null; M = MISIUNI.find(m => m.id === id) || null; gres = []; tM = 0; gata = false; mesaj = null; strip = ''; faza = 0; tF = 0; ajut = false; ultPuls = -99; tinut = false; comenzi.t = valori.t = ''; if (F) F.gataE = false; $('#mis', el).value = id || '';
    if (M) { const q = M.start(); s = q.s; hist = q.h; ritm = 1; merge = true; } else { s = nou({ usa: F ? F.usa : 1 }); hist = [[0, 20, 21]]; ritm = 5; merge = Boolean(F); } evN = s.jurnal.length; C?.vedere(M?.hol ? 'hol' : 'sectiune', calm() ? 0 : 500); G.pune(hist, s.jurnal.map(j => ({ ...j, T: hist.reduce((a, p) => (Math.abs(p[0] - j.la) < Math.abs(a[0] - j.la) ? p : a), hist[0])[1] }))); jos(); radio(); valori(); comenzi(); C?.pl.cere(); porn();
  };
  const sfarsit = () => {
    gata = true; merge = false; tinut = false; s.jet = 0; const lent = Math.max(0, tM - M.norma - 3), pt = Math.min(30, Math.round(lent / 3)), p = Math.max(0, 100 - gres.reduce((a, g) => a + g.p, 0) - pt), b = best(), r = b[M.id] == null || p > b[M.id]; if (r) { b[M.id] = p; store.set('camera-mis', b); store.set('rec-camera', Object.values(b).reduce((a, x) => a + x, 0)); } (p >= 70 ? good : bad)();
    put($('#radio', el), html`<div class="po__e"><h2>${p} din 100 de puncte</h2><p>${r ? 'Cel mai bun rezultat al tău la această misiune.' : `Cel mai bun: ${b[M.id]} de puncte.`} Ai terminat în ${mmss(tM)}, cu ${cate(Math.max(5, Math.round(s.apa / 5) * 5), 'litru', 'litri')} de apă.</p>${gres.length > 0 && html`<ul class="dots">${gres.map(g => html`<li>${g.t} <b class="po__m">−${g.p} p</b></li>`)}</ul>`}${pt > 0 && html`<p>Ai depășit timpul bun de ${mmss(M.norma)}. <b class="po__m">−${pt} p</b></p>`}${!gres.length && !pt && html`<p>Fără greșeli și în timp.</p>`}<p>${M.cum} <a href="#/ghid/stingere/${M.g}">Vezi în ghid</a></p><div class="btnrow btnrow--fill"><button type="button" class="btn" data-mis="${M.id}">${icon('refresh')}Din nou</button><button type="button" class="btn btn--line" data-mis="${MISIUNI[(MISIUNI.indexOf(M) + 1) % MISIUNI.length].id}">Altă misiune</button></div></div>`); jos(); comenzi(); $('#radio', el).scrollIntoView({ block: 'center', behavior: calm() ? 'auto' : 'smooth' });
  };
  const finF = () => { F.gataE = true; merge = false; put($('#radio', el), html`<div class="po__e"><p><b>${F.fin}</b></p><div class="btnrow btnrow--fill">${F.liber ? html`<button type="button" class="btn" id="cont">${icon('droplet')}Încearcă pulsul</button>` : html`<button type="button" class="btn" data-mis="${F.mis}">${icon('target')}Oprește-l tu</button>`}<button type="button" class="btn btn--line" data-mis="${F.id}">${icon('refresh')}Din nou</button></div></div>`); strip = 'fin'; comenzi(); };

  /* un pas de timp: focul, regulile misiunii, scenariul fenomenului */
  const eveniment = j => { hist.push([s.t, s.T, s.O]); ritm = 1; if (j.k === 'fo') { beep(80, 700, .5, 'sawtooth'); buzz(200); greseala('fo'); if (M?.id === 'usa') gres = gres.filter(g => g.k !== 'fo'); } if (j.k === 'bd') { beep(52, 1100, .6, 'sawtooth'); buzz([400, 80, 400]); greseala(s.expLa === 'geam' ? 'bdg' : 'bd'); if (C?.mod() === 'hol') setTimeout(() => { if (viu) C.vedere('sectiune', calm() ? 0 : 900); }, 1500); } if (j.k === 'roll' && !M) beep(660, 90, .15, 'sine'); };
  const avans = dt => {
    s.jet = tinut ? (s.usa > .5 || (s.usa < .05 && s.geam) ? 1 : s.usa > .05 ? .35 : 0) : 0; pas(s, dt * ritm); if (s.jurnal.length > evN) { for (const j of s.jurnal.slice(evN)) eveniment(j); evN = s.jurnal.length; } if (s.t - hist.at(-1)[0] >= (s.t > 600 ? 5 : 2)) hist.push([s.t, s.T, s.O]);
    if (M && !gata) { tM += dt; if (M.id === 'fereastra' && s.usa > .5 && s.Q > 2600) greseala('tiraj'); if (s.geam && !M.id.startsWith('fer') && s.ud < .8 && s.jurnal.every(j => j.k !== 'bd')) greseala('geam'); if (s.jet && s.T > 300 && !s.fo && tM - ultPuls > 15) greseala('fara'); if (M.scop[1][1](s) && M.scop[2][1](s)) sfarsit(); }
    if (F && !F.gataE) { tF += dt; if (F.id === 'backdraft') { if (!s.usa) { ritm = s.t < 60 ? 6 : faza ? 8 : 13; if (faza === 0 && s.G >= .3) { faza = 1; tF = 0; C?.vedere('hol', calm() ? 0 : 900); } if (faza === 1 && tF > 7) { faza = 2; s.usa = 1; ritm = 1; C?.vedere('sectiune', calm() ? 0 : 800); } } else ritm = 1; } else ritm = s.T < 60 ? 6 : s.T < 300 ? 8 : s.roll < .4 ? 4 : 2; if (F.gata(s)) finF(); }
  };

  /* bucla de desen */
  let t0 = 0; const cadru = t => {
    cer = 0; if (!viu) return; const ms = t - (t0 || t), dt = Math.min(.1, ms / 1000); if (t0) C?.ritm?.(ms); t0 = t; if (merge) avans(dt); C?.pune(s, dt || .016, merge ? ritm : 1); C?.pl.cere(); if (mesaj) { mesaj.r -= dt; if (mesaj.r <= 0) mesaj = null; } const A = $('#al', el), q = mesaj; if (A.textContent !== (q?.t || '')) { A.textContent = q?.t || ''; A.hidden = !q; A.dataset.l = q?.l || ''; }
    radio(); valori(); comenzi(); if (t - tG > 320) { tG = t; G.pune([...hist, [s.t, s.T, s.O]], s.jurnal.filter(j => j.k !== 'inchis').map(j => ({ ...j, T: hist.reduce((a, p) => (Math.abs(p[0] - j.la) < Math.abs(a[0] - j.la) ? p : a), hist[0])[1] }))); } if (merge || mesaj || s.puls > 0 || s.exp > 0 || t < oprit) porn(); else t0 = 0;
  }; let oprit = 0; const porn = () => { if (!cer && viu) { cer = requestAnimationFrame(cadru); } }, inca = (d = 1600) => { oprit = performance.now() + d; porn(); };

  // pe ecrane scunde, titlul iese din ecran ca să încapă comenzile
  const sus = () => { if (!viu) return; scrollTo(0, matchMedia('(max-width: 59.99em) and (max-height: 47em)').matches ? $('.po__h', el).offsetHeight : 0); };
  const usa = v => { const v0 = s.usa; if (Math.abs(v - v0) < .02) return; s.usa = v; beep(v ? 240 : 180, 60, .14, 'square'); if (v > .5 && !M && s.ud < .97 && s.T > 60) spune('Intră aer pe jos: focul primește oxigen.'); if (v < .05 && s.T > 60 && !M) spune('Ai închis ușa: focul rămâne cu aerul din cameră.'); if (blocat() || (M?.hol && v > .5)) { C?.vedere(v > .5 ? 'sectiune' : 'hol', calm() ? 0 : 700); strip = ''; } inca(); };
  const offs = [on(el, 'click', '[data-u]', (e, b) => usa(+b.dataset.u)), on(el, 'click', '#geam', () => { s.geam = 1; beep(2100, 60, .2, 'square'); beep(1400, 120, .14, 'square'); inca(); }),
    on(el, 'click', '#puls', () => { if (gata) return; if (s.usa < .05) { spune(s.geam ? 'Jetul de la fereastră lucrează continuu: folosește atacul.' : 'Ușa este închisă. Crapă-o întâi.'); inca(); return; } const a = s.T, r = puls(s); s.nP = (s.nP || 0) + 1; ultPuls = tM; beep(1500, 50, .08, 'sine'); if (r === 'abur') { greseala('abur'); spune('Prea multe pulsuri la rând. Aburul coboară peste tine: așteaptă câteva secunde.', 'alert'); } else if (!(M?.hol && C?.mod() === 'hol' && s.usa < .5)) spune(r === 'cade' ? 'Cad picături: gazele de la plafon nu sunt fierbinți.' : `Puls scurt: plafonul scade de la ${nr(a, 0)} la ${nr(s.T, 0)} °C.`, 'info', 2.6); else spune(s.T > 170 ? 'Apa sfârâie și nu cade nimic: gazele sunt încă foarte fierbinți.' : 'Încep să cadă picături: gazele se răcesc.', 'info', 2.6); inca(); }),
    on(el, 'click', '#joc', () => { if (gata) return; merge = !merge; inca(); }), on(el, 'click', '[data-r]', (e, b) => { ritm = +b.dataset.r; if (!merge && !F) merge = true; inca(); }), on(el, 'click', '#ved', () => { C?.vedere(C.mod() === 'hol' ? 'sectiune' : 'hol'); strip = ''; inca(); }), on(el, 'click', '#cont', () => { strip = ''; ritm = 1; merge = true; inca(); }),
    on(el, 'click', '[data-cum]', () => { ajut = !ajut; radio(); }), on(el, 'change', '#mis', (e, b) => porneste(b.value)), on(el, 'click', '[data-mis]', (e, b) => { porneste(b.dataset.mis); sus(); })];
  const at = $('#atac', el), tine = v => { if (gata || (v && tinut)) return; if (v && s.usa < .05 && !s.geam) { spune('Ușa este închisă: jetul nu ajunge la foc.'); inca(); return; } tinut = v; if (v && !merge) merge = true; if (v && s.fo && s.Q > 1500 && !M) spune('Ardere generalizată: ține jetul continuu, din prag.', 'info', 3); inca(); };
  at.addEventListener('pointerdown', e => { at.setPointerCapture?.(e.pointerId); tine(true); }); ['pointerup', 'pointercancel', 'blur'].forEach(k => at.addEventListener(k, () => tine(false))); at.addEventListener('keydown', e => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); tine(true); } }); at.addEventListener('keyup', () => tine(false)); at.addEventListener('contextmenu', e => e.preventDefault());

  import('../lib/simcamera.js').then(({ camera }) => { if (!viu) return; const st = $('#st', el); st.replaceChildren(); C = camera(st, new URLSearchParams(location.search).has('proba') ? { sca: .3 } : {}); if (C && new URLSearchParams(location.search).has('proba')) C.ritm = null; if (C) { C.vedere(M?.hol ? 'hol' : 'sectiune', 0); strip = ''; } else st.parentNode.classList.add('is-gol'); comenzi.t = valori.t = ''; inca(400); }).catch(() => { if (!viu) return; C = null; put($('#st', el), html`<p class="cf__x">Modelul 3D nu s-a putut încărca. Graficul și comenzile merg și fără el.</p>`); $('.cf__s', el).classList.add('is-gol'); comenzi.t = ''; inca(400); });
  const ID = x => ([...FENOMENE, ...MISIUNI].some(m => m.id === x) ? x : ''); porneste(ID(ctx.sub)); if (ID(ctx.sub)) setTimeout(sus, 80); const vis = () => { t0 = 0; if (document.hidden) { tinut = false; if (merge && M) merge = false; } else inca(300); }; document.addEventListener('visibilitychange', vis);
  if (new URLSearchParams(location.search).has('proba')) el.proba = () => ({ s, gres, tM, gata, ritm, merge });
  return { route: x => { porneste(ID(x)); setTimeout(sus, 80); }, off: () => { viu = false; cancelAnimationFrame(cer); offs.forEach(f => f()); mq.removeEventListener('change', aseaza); document.removeEventListener('visibilitychange', vis); G.off(); C?.off(); } };
}
