import { html, put, $, icon, on, seg, segs } from '../lib/dom.js';
import { store } from '../lib/store.js';
import { nr } from '../lib/fmt.js';
import { sheet, toast, ask } from '../lib/ui.js';
import { scena } from '../lib/figuri.js';
import { FILME, CATEG, CURBE } from '../content/filme.js';

const X = t => 42 + t * 3.08, Y = c => 186 - c * .158; // rama: x 42–350, y 28–186 (1.000 °C)
const lin = p => { // curbă netedă, fără depășiri (interpolare monotonă)
  const n = p.length, d = p.slice(1).map((q, i) => (q[1] - p[i][1]) / (q[0] - p[i][0])), m = p.map((_, i) => (i === 0 ? d[0] : i === n - 1 ? d[n - 2] : d[i - 1] * d[i] <= 0 ? 0 : 2 * d[i - 1] * d[i] / (d[i - 1] + d[i])));
  return p.slice(1).reduce((s, q, i) => { const a = p[i], h = (q[0] - a[0]) / 3; return `${s}C${X(a[0] + h).toFixed(1)} ${Y(a[1] + m[i] * h).toFixed(1)} ${X(q[0] - h).toFixed(1)} ${Y(q[1] - m[i + 1] * h).toFixed(1)} ${X(q[0]).toFixed(1)} ${Y(q[1]).toFixed(1)}`; }, `M${X(p[0][0])} ${Y(p[0][1]).toFixed(1)}`);
};

export default function (el, ctx) {
  let k = 'aer', t = 30;
  const mele = () => store.get('filme', []);
  put(el, html`<div class="wrap"><h1>Filme pentru studiu</h1><section class="sheet"><div class="head"><h2>Curba incendiului</h2>${seg('k', Object.entries(CURBE).map(([a, c]) => [a, c.t]), k)}</div>
    <div class="curba"><div class="curba__s" id="d"></div><div class="curba__l"><div class="curba__g" id="g"></div><label class="sr" for="tt">Momentul incendiului</label><input type="range" id="tt" min="0" max="100" step="1" value="${t}"><p class="muted">Trage bulina. Curbă orientativă: timpii și temperaturile depind de cameră și de mobilă.</p></div><div class="curba__d" id="dd" aria-live="polite"></div></div>
    <details class="acc"><summary>Fazele, în tabel</summary><div class="acc__b" id="tb"></div></details></section>
    <div id="lista"></div></div>`);
  const la = x => { const p = CURBE[k].p; let i = 1; while (i < p.length - 1 && p[i][0] < x) i++; const [a, b] = [p[i - 1], p[i]]; return a[1] + (b[1] - a[1]) * (x - a[0]) / (b[0] - a[0]); };
  const faza = x => CURBE[k].f.filter(f => f.la <= x).pop();
  const grafic = () => {
    const alt = k === 'aer' ? 'inchis' : 'aer';
    put($('#g', el), html`<svg viewBox="0 0 360 214" role="img" aria-label="Temperatura la plafon în timp, ${CURBE[k].t.toLowerCase()}">${[0, 250, 500, 750, 1000].map(c => html`<path class="cg" d="M42 ${Y(c)}H350"/><text x="37" y="${Y(c) + 4}" text-anchor="end">${nr(c)}</text>`)}<text x="0" y="14">°C la plafon</text><text x="350" y="206" text-anchor="end">timp</text>
      <path class="cc" d="${lin(CURBE[alt].p)}"/><path class="cl" d="${lin(CURBE[k].p)}"/><path class="cx" id="cx" d=""/><text class="cn" x="${X(47)}" y="${Y(880)}" text-anchor="end">cu ușa deschisă</text><text class="cn" x="${X(57)}" y="${Y(90)}" text-anchor="middle">cu totul închis</text><circle class="cp" id="cp" r="7"/></svg>`);
    put($('#tb', el), html`<table class="tbl tbl--stack"><thead><tr><th>Faza</th><th>La plafon</th><th>Ce vezi</th><th>Ce faci</th></tr></thead><tbody>${CURBE[k].f.map((f, i, a) => { const m = a[i + 1] ? a[i + 1].la : 100; return html`<tr><th scope="row">${f.t}</th><td data-l="La plafon">${nr(Math.round(la(f.la) / 10) * 10)}–${nr(Math.round(la(m) / 10) * 10)} °C</td><td data-l="Ce vezi">${f.v}</td><td data-l="Ce faci">${f.c}</td></tr>`; })}</tbody></table>`); punct();
  };
  let fz; const punct = () => {
    const c = la(t), f = faza(t); $('#cp', el).setAttribute('cx', X(t)); $('#cp', el).setAttribute('cy', Y(c)); $('#cx', el).setAttribute('d', `M${X(t)} ${Y(1000)}V${Y(0)}`);
    const r = $('#tt', el); r.value = t; r.setAttribute('aria-valuetext', `${f.t}, ${Math.round(c / 10) * 10} grade`);
    if (fz !== k + f.la) { fz = k + f.la; put($('#d', el), html`${scena(f.s)}<div><p class="curba__t"><b></b><br>la plafon</p><h3>${f.t}</h3></div>`); put($('#dd', el), html`<p>${f.v}</p><p><b>Ce faci:</b> ${f.c[0].toLowerCase() + f.c.slice(1)}</p>`); }
    $('.curba__t b', el).textContent = nr(Math.round(c / 10) * 10) + ' °C';
  };
  segs(el, (n, v) => { k = v; fz = ''; grafic(); }); $('#tt', el).oninput = e => { t = +e.target.value; punct(); };
  const trage = e => { const r = $('#g svg', el).getBoundingClientRect(); t = Math.min(100, Math.max(0, Math.round(((e.clientX - r.left) / r.width * 360 - 42) / 3.08))); punct(); };
  $('#g', el).addEventListener('pointerdown', e => { e.preventDefault(); $('#g', el).setPointerCapture(e.pointerId); trage(e); }); $('#g', el).addEventListener('pointermove', e => { if (e.buttons || e.pointerType === 'mouse') trage(e); });

  const rand = f => html`<li><button type="button" class="row" data-f="${f.id}"><span class="row__ic">${icon('player-play')}</span><span class="row__t"><b>${f.t}</b><span>${f.d || ''}</span></span><span class="row__m">${f.ro ? html`<span class="tag">în română</span> ` : ''}${f.m || ''}</span></button></li>`;
  const lista = () => {
    const a = [...FILME, ...mele().map(f => ({ ...f, c: 'noi' }))];
    put($('#lista', el), html`${Object.entries(CATEG).map(([c, n]) => { const l = a.filter(f => f.c === c); return l.length ? html`<section class="filme"><h2>${n}</h2><ul class="rows rows--2 top1">${l.map(rand)}</ul></section>` : ''; })}<section class="filme"><button type="button" class="btn btn--line" data-add>${icon('plus')}Adaugă un film de pe YouTube</button><p class="muted">Filmele se redau de pe YouTube, deci au nevoie de internet. Se încarcă abia când apeși pe ele.</p></section>`);
  };
  const deschide = id => {
    const f = [...FILME, ...mele()].find(x => x.id === id); if (!f) return;
    const s = sheet(f.t, html`${navigator.onLine ? html`<div class="film"><iframe src="https://www.youtube-nocookie.com/embed/${f.id}?autoplay=1&rel=0&hl=ro" title="${f.t}" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe></div>` : html`<div class="note">${icon('wifi-off')}<p>Ești fără internet. Filmul se poate vedea doar online.</p></div>`}${f.u?.length ? html`<h3>La ce te uiți</h3><ul class="dots">${f.u.map(u => html`<li>${u}</li>`)}</ul>` : ''}<p class="muted">${f.s ? `Sursa: ${f.s}.` : ''} <a href="https://www.youtube.com/watch?v=${f.id}" target="_blank" rel="noopener">Deschide în YouTube</a></p>${mele().some(x => x.id === id) && html`<button type="button" class="textbtn" data-del style="color:var(--fire-t)">${icon('trash')}Șterge din listă</button>`}`, { wide: true });
    const d = $('[data-del]', s.el); if (d) d.onclick = async () => { s.close(); if (await ask('Ștergi filmul din listă?', f.t, 'Șterge', { danger: true })) { store.set('filme', mele().filter(x => x.id !== id)); lista(); } };
  };
  on(el, 'click', '[data-f]', (e, b) => deschide(b.dataset.f));
  on(el, 'click', '[data-add]', () => {
    const s = sheet('Adaugă un film', html`<form class="grid"><label class="lab">Adresa de pe YouTube<input class="inp" name="u" inputmode="url" placeholder="https://youtu.be/…" required></label><label class="lab">Titlul<input class="inp" name="t" required maxlength="90"></label><label class="lab">La ce ne uităm<input class="inp" name="q" maxlength="200"></label><button class="btn">Adaugă</button></form>`);
    $('form', s.el).onsubmit = e => { e.preventDefault(); const F = e.target, m = F.u.value.match(/(?:v=|youtu\.be\/|embed\/|shorts\/|live\/)([\w-]{11})/); if (!m) { toast('Adresa nu pare de pe YouTube.'); F.u.focus(); return; } if ([...FILME, ...mele()].some(x => x.id === m[1])) { toast('Filmul este deja în listă.'); return; } store.set('filme', [...mele(), { id: m[1], t: F.t.value.trim(), d: '', u: F.q.value.trim() ? [F.q.value.trim()] : [] }]); s.close(); lista(); toast('Adăugat'); };
  });
  grafic(); lista(); if (ctx.sub) deschide(ctx.sub);
  return { route: s => { if (s) deschide(s); } };
}

