import { html, put, $, $$, icon, on, seg, segs, stepper, steppers } from '../lib/dom.js';
import { store } from '../lib/store.js';
import { nr, mmss, ora } from '../lib/fmt.js';
import { sheet, ask, toast, awake } from '../lib/ui.js';
import { stare, citire, REZ } from '../lib/aer.js';
import { log } from '../lib/jurnal.js';
import { audio } from '../lib/sound.js';

const VOL = [[6, '6 l'], [6.8, '6,8 l'], [9, '9 l'], [13.6, '2 × 6,8 l']];
const EFORT = [[40, 'Ușor'], [50, 'Obișnuit'], [70, 'Greu'], [90, 'Foarte greu']];
const MIS = ['Căutare', 'Atac', 'Ventilare', 'Siguranță'];
const get = () => store.get('arac', []), set = a => store.set('arac', a);
const one = (id, fn) => { const a = get(), t = a.find(x => x.id === id); if (t) { fn(t); set(a); } return t; };

export default function (el) {
  put(el, html`<header class="band band--slim"><div><h1>Control ARAC</h1><p>Scrii presiunea la intrare. Ceasul îți spune când ceri presiunea, când începe retragerea și cât aer mai este.</p></div></header>
  <div class="wrap"><div class="btnrow noprint"><button type="button" class="btn btn--big" data-add>${icon('plus')}Intră un binom</button></div><div id="act" class="echipe"></div><div id="fin"></div>
  <details class="sheet det"><summary><h2>Cum se calculează</h2></summary><ul class="dots"><li>Aerul rămas este presiunea × volumul buteliei. Consumul pornește de la efortul ales și se corectează singur după fiecare presiune raportată prin radio.</li><li>Timpul afișat este până la ${REZ} bar, când pornește fluierul. Fluierul nu este semnalul de retragere: la fluier trebuie să fii deja afară sau aproape de ieșire.</li><li>Până ajungi la obiectiv, retragerea se calculează la jumătatea aerului folosibil. După „La obiectiv”, păstrezi pentru întoarcere dublul aerului consumat la dus.</li><li>Este o estimare. Manometrul și raportul binomului au prioritate.</li></ul></details>
  <div class="note note--info">${icon('users')}<p>Cât timp este cineva înăuntru, un binom de siguranță stă echipat afară, cu ARAC pregătit.</p></div></div>`);
  let sig = '';
  const card = t => html`<article class="echipa" data-id="${t.id}"><header><h2>${t.name}</h2><p>${[t.who, t.mis].filter(Boolean).join(' · ')}</p><button type="button" class="iconbtn" data-more aria-label="Mai multe pentru ${t.name}">${icon('dots-vertical')}</button></header>
    <p class="echipa__s" data-s role="status"></p>
    <div class="echipa__v"><div><span>Aer până la fluier</span><b data-left></b></div><div><span>Presiune estimată</span><b><i data-p></i><small> bar</small></b></div></div>
    <div class="mano" aria-hidden="true"><i data-bar></i><u style="left:${100 * REZ / t.p0}%"></u><u data-bk class="bk"></u></div>
    <dl class="echipa__d"><div><dt>Înăuntru</dt><dd data-in></dd></div><div><dt>Retragere la</dt><dd data-back></dd></div><div><dt>Ultima citire</dt><dd data-last></dd></div></dl>
    <div class="btnrow btnrow--fill"><button type="button" class="btn" data-read>${icon('gauge')}Presiune nouă</button>${t.obj ? '' : html`<button type="button" class="btn btn--line" data-obj>${icon('target')}La obiectiv</button>`}<button type="button" class="btn btn--line" data-out>${icon('door')}A ieșit</button></div></article>`;
  const draw = () => {
    const a = get(), inn = a.filter(t => !t.end), out = a.filter(t => t.end), k = JSON.stringify(a.map(t => [t.id, t.end, t.obj, t.name, t.who, t.mis]));
    if (k !== sig) {
      sig = k; put($('#act', el), inn.length ? html`${inn.map(card)}` : html`<p class="gol">Niciun binom înăuntru.</p>`);
      put($('#fin', el), out.length ? html`<section class="sheet"><div class="head"><h2>Au ieșit</h2><button type="button" class="textbtn" data-clear>Golește lista</button></div><table class="tbl tbl--num"><thead><tr><th>Binom</th><th>Interval</th><th>Aer</th></tr></thead><tbody>${out.map(t => html`<tr><th scope="row">${t.name}${t.who && html`<br><span class="muted" style="font-weight:400">${t.who}</span>`}</th><td>${ora(t.start)}–${ora(t.end)}<br>${mmss((t.end - t.start) / 1000)}</td><td>${t.p0} → ${t.pe ?? '?'} bar</td></tr>`)}</tbody></table></section>` : '');
    }
    const now = Date.now();
    inn.forEach(t => {
      const b = $(`[data-id="${t.id}"]`, el); if (!b) return; const s = stare(t, now), T = (q, v) => { const e = $(q, b); if (e.textContent !== v) e.textContent = v; };
      b.dataset.level = s.level; T('[data-left]', mmss(s.left)); T('[data-p]', nr(s.p)); T('[data-in]', mmss(s.inside)); T('[data-back]', `${nr(s.back)} bar${s.level ? '' : `, ora ${ora(now + s.toBack * 1000)}`}`); T('[data-last]', s.since < 60 ? 'acum' : `acum ${nr(s.since / 60)} min`);
      T('[data-s]', s.level === 'alert' ? 'Ieșire imediată' : s.level === 'warn' ? 'Începe retragerea' : s.since > 300 ? 'Cere presiunea prin radio' : 'În limite'); b.classList.toggle('cere', !s.level && s.since > 300);
      $('[data-bar]', b).style.width = 100 * s.p / t.p0 + '%'; $('[data-bk]', b).style.left = 100 * s.back / t.p0 + '%';
    });
  };
  const add = () => {
    audio(); const n = get().length + 1, last = store.get('arac-ultim', { v: 6.8, q: 50 });
    const s = sheet('Intră un binom', html`<form><div class="fields"><label class="lab">Nume<input class="inp" name="name" value="Binom ${n}" autocomplete="off"></label><label class="lab">Cine intră<input class="inp" name="who" placeholder="Popa, Dinu" autocomplete="off"></label></div>
      <div style="margin-top:1rem">${stepper({ id: 'p', label: 'Presiunea la intrare', hint: 'cea mai mică din binom', value: 300, min: 60, max: 330, step: 5, unit: 'bar' })}</div>
      <fieldset class="top1"><legend class="mini">Butelia</legend>${seg('v', VOL, last.v)}</fieldset><fieldset class="top1"><legend class="mini">Efort</legend>${seg('q', EFORT, last.q)}</fieldset><fieldset class="top1"><legend class="mini">Misiune</legend>${seg('mis', MIS.map(m => [m, m]), 'Căutare')}</fieldset>
      <button class="btn btn--big btn--wide" style="margin-top:1.25rem">${icon('player-play')}Pornește ceasul</button></form>`);
    const st = steppers(s.el), c = { v: last.v, q: last.q, mis: 'Căutare' }; segs(s.el, (k, v) => { c[k] = k === 'mis' ? v : +v; });
    $('form', s.el).onsubmit = e => {
      e.preventDefault(); const f = new FormData(e.target), t = Date.now(), p = st.get('p');
      const x = { id: t.toString(36), name: f.get('name').trim() || `Binom ${n}`, who: f.get('who').trim(), mis: c.mis, p0: p, v: c.v, q: c.q, start: t, reads: [{ t, p }] };
      set([...get(), x]); store.set('arac-ultim', { v: c.v, q: c.q }); log('arac', `${x.name}${x.who ? ` (${x.who})` : ''} intră cu ${p} bar. Misiune: ${c.mis.toLowerCase()}.`); s.close(); draw();
    };
  };
  const read = (id, obj) => {
    const t = get().find(x => x.id === id), e = Math.round(stare(t).p / 5) * 5, s = sheet(obj ? `${t.name}: la obiectiv` : `${t.name}: presiune nouă`, html`<form>${stepper({ id: 'p', label: 'Presiunea raportată', hint: 'cea mai mică din binom', value: Math.max(5, e), min: 0, max: Math.round(t.reads[t.reads.length - 1].p), step: 5, unit: 'bar' })}<div class="seg seg--fill top1">${[-50, -20, -10, 10].map(d => html`<button type="button" data-q="${d}">${d > 0 ? '+' : '−'}${Math.abs(d)}</button>`)}</div><button class="btn btn--big btn--wide" style="margin-top:1.25rem">Salvează</button></form>`);
    const st = steppers(s.el); on(s.el, 'click', '[data-q]', (ev, b) => st.set('p', st.get('p') + +b.dataset.q));
    $('form', s.el).onsubmit = ev => {
      ev.preventDefault(); const p = st.get('p');
      const u = one(id, x => { citire(x, p); if (obj) { x.obj = { t: Date.now(), p }; x.back = Math.min(x.p0, Math.max(REZ, Math.round(2 * (x.p0 - p)))); } });
      log('arac', `${u.name}: ${p} bar${obj ? `, la obiectiv. Retragere la ${u.back} bar.` : '.'}`); s.close(); sig = ''; draw();
    };
  };
  on(el, 'click', '[data-add]', add);
  on(el, 'click', '[data-read]', (e, b) => read(b.closest('[data-id]').dataset.id));
  on(el, 'click', '[data-obj]', (e, b) => read(b.closest('[data-id]').dataset.id, true));
  on(el, 'click', '[data-out]', async (e, b) => {
    const id = b.closest('[data-id]').dataset.id, t = one(id, x => { x.pe = Math.round(stare(x).p); x.end = Date.now(); });
    log('arac', `${t.name} a ieșit, după ${mmss((t.end - t.start) / 1000)}.`); draw(); toast(`${t.name} a ieșit`, ['Anulează', () => { one(id, x => { delete x.end; delete x.pe; }); draw(); }]);
  });
  on(el, 'click', '[data-more]', (e, b) => {
    const id = b.closest('[data-id]').dataset.id, t = get().find(x => x.id === id);
    const s = sheet(t.name, html`<table class="tbl tbl--num"><thead><tr><th>Ora</th><th>Presiune</th></tr></thead><tbody>${t.reads.map(r => html`<tr><td>${ora(r.t, true)}</td><td>${r.p} bar</td></tr>`)}</tbody></table><p>Consum calculat: ${nr(t.q)} l/min. Butelie: ${nr(t.v, 1)} l.</p><button type="button" class="textbtn" data-del style="color:var(--fire-t)">${icon('trash')}Șterge binomul</button>`);
    $('[data-del]', s.el).onclick = async () => { s.close(); if (await ask(`Ștergi ${t.name}?`, 'Dispare și din evidență. Mesajele din jurnal rămân.', 'Șterge', { danger: true })) { set(get().filter(x => x.id !== id)); draw(); } };
  });
  on(el, 'click', '[data-clear]', async () => { if (await ask('Golești lista?', 'Orele rămân în jurnalul intervenției.', 'Golește')) { set(get().filter(t => !t.end)); draw(); } });
  draw(); const t = setInterval(draw, 500), un = awake();
  return { off: () => { clearInterval(t); un(); } };
}
