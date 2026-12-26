import { html, put, $, icon, on, seg, segs } from '../lib/dom.js';
import { store } from '../lib/store.js';
import { mmss, nr } from '../lib/fmt.js';
import { awake, ask } from '../lib/ui.js';
import { alarm, say, beep } from '../lib/sound.js';
import { R, MOD, acum, porneste, pauza, opreste, setMod, setBpm, setCont, ev } from '../lib/ritm.js';

export default function (el, ctx) {
  let off = null;
  const route = sub => { off?.(); el.replaceChildren(); const ex = sub === 'exercitiu'; put(el, html`<nav class="pagetabs" aria-label="Resuscitare"><a href="#/rcp" ${ex ? '' : 'aria-current=page'}>Resuscitare</a><a href="#/rcp/exercitiu" ${ex ? 'aria-current=page' : ''}>Exersează ritmul</a><a href="#/ghid/smurd/rcp">Ghidul</a></nav><div id="b"></div>`); off = ex ? exercitiu($('#b', el)) : unealta($('#b', el)); };
  route(ctx.sub); return { route, off: () => off?.() };
}

function unealta(el) {
  put(el, html`<div class="wrap wrap--read"><h1 class="sr">Resuscitare</h1><section class="sheet rcp">
    ${seg('mod', Object.entries(MOD).map(([k, m]) => [k, `${m.t} ${m.c}:${m.v}`]), R.mode, 'seg--fill')}
    <button type="button" class="inima" id="go"><span id="n"></span><small id="f"></small></button>
    <div class="vals vals--rcp"><div class="val"><span>De la început</span><b id="tt">00:00</b></div><div class="val" id="cb"><span>Până la analiză</span><b id="tc">2:00</b></div><div class="val"><span>Șocuri</span><b id="ts">0</b></div><div class="val" id="ab" hidden><span>De la adrenalină</span><b id="ta"></b></div></div>
    <div class="btnrow btnrow--fill" id="act"><button type="button" class="btn btn--line" data-e="soc">${icon('bolt')}Șoc administrat</button><button type="button" class="btn btn--line" data-e="fara">Fără șoc</button><button type="button" class="btn btn--line" data-e="adr">Adrenalină</button></div>
    <div class="btnrow btnrow--fill" id="end"><button type="button" class="btn btn--tone" data-rosc>${icon('heartbeat')}Are puls și respiră</button><button type="button" class="btn btn--line" data-stop>Oprește</button></div>
    <p id="cum" class="muted"></p></section>
    <section class="sheet"><h2>Reglaje</h2><label class="lab" for="bpm">Ritm: <b id="bv"></b> pe minut</label><input type="range" id="bpm" min="100" max="120" step="1" value="${R.bpm}"><label class="switch"><span><b>Compresiuni continue</b><br><span class="muted">Doar cu cale aeriană avansată montată: 10 ventilații pe minut, fără pauze.</span></span><input type="checkbox" id="cont" ${R.cont ? 'checked' : ''}></label></section>
    <p class="muted">Schimbați salvatorul la 2 minute, la analiza DEA. Pauzele dintre compresiuni rămân sub 10 secunde. Toate momentele se scriu singure în <a href="#/jurnal">jurnalul intervenției</a>.</p></div>`);
  const go = $('#go', el), n = $('#n', el), f = $('#f', el); let raf = 0, un = null, warned = 0;
  const cum = () => { const m = MOD[R.mode]; $('#cum', el).textContent = `${m.cum} Adâncime: ${m.cm}. Lasă pieptul să revină complet.${m.ini ? ' Începi cu 5 ventilații.' : ''}`; };
  const ui = () => { const a = store.get('rcp-activ'); go.classList.toggle('is-on', R.on); if (R.on) go.setAttribute('aria-label', 'Oprește metronomul'); else go.removeAttribute('aria-label'); $('#act', el).hidden = $('#end', el).hidden = !a; if (!R.on) { n.textContent = a ? 'Continuă' : 'Start'; f.textContent = a ? 'în pauză' : 'atinge ca să pornești'; go.style.setProperty('--k', 1); } if (R.on && !un) un = awake(); if (!R.on && un) { un(); un = null; } };
  const frame = () => {
    raf = requestAnimationFrame(frame); const a = store.get('rcp-activ'), now = Date.now();
    if (a) { $('#tt', el).textContent = mmss((now - a.start) / 1000); const c = 120 - (now - (R.ciclu || a.start)) / 1000, late = c <= 0; $('#tc', el).textContent = late ? 'Acum' : mmss(c + .99).replace(/^0/, ''); $('#cb', el).dataset.level = late ? 'alert' : c < 15 ? 'warn' : ''; $('#ts', el).textContent = a.socuri; $('#ab', el).hidden = !a.adrT; if (a.adrT) { const s = (now - a.adrT) / 1000; $('#ta', el).textContent = mmss(s); $('#ab', el).dataset.level = s > 180 ? 'warn' : ''; }
      if (late && R.on && warned !== R.ciclu) { warned = R.ciclu; alarm(); say('Analiză. Schimbați salvatorul.'); } }
    if (!R.on) return; const e = acum(); if (!e) return;
    if (e.k === 'v') { n.textContent = 'Ventilează'; f.textContent = e.n > 1 ? `încă ${e.n}` : 'ultima'; go.classList.add('is-v'); go.style.setProperty('--k', 1 + .05 * Math.sin(Math.min(1, e.dt) * Math.PI)); } else { n.textContent = e.n; f.textContent = R.cont ? 'compresiuni continue' : `din ${MOD[R.mode].c}`; go.classList.remove('is-v'); go.style.setProperty('--k', 1 - .09 * Math.max(0, 1 - e.dt * 6)); }
  };
  go.onclick = () => { if (R.on) pauza(); else porneste(); ui(); };
  segs(el, (k, v) => { setMod(v); cum(); }); on(el, 'click', '[data-e]', (e, b) => ev(b.dataset.e));
  $('[data-rosc]', el).onclick = () => { opreste('Are puls și respiră.'); ui(); reset(); }; $('[data-stop]', el).onclick = async () => { if (await ask('Oprești resuscitarea?', 'Timpul și evenimentele rămân în jurnal.', 'Oprește')) { opreste('Resuscitare oprită.'); ui(); reset(); } };
  const reset = () => { $('#tt', el).textContent = '00:00'; $('#tc', el).textContent = '2:00'; $('#ts', el).textContent = '0'; $('#cb', el).dataset.level = ''; $('#ab', el).hidden = true; };
  const bv = () => { $('#bv', el).textContent = R.bpm; }; $('#bpm', el).oninput = e => { setBpm(+e.target.value); bv(); }; $('#cont', el).onchange = e => setCont(e.target.checked);
  bv(); cum(); ui(); frame(); return () => { cancelAnimationFrame(raf); un?.(); };
}

/* ---------- exercițiu de ritm ---------- */
function exercitiu(el) {
  put(el, html`<div class="wrap wrap--read"><h1>Exersează ritmul</h1><p>Apasă pe manechin sau pe tasta spațiu, ca la compresiuni. Ținta: 100–120 pe minut, fără să te uiți la cifre.</p><section class="sheet rcp"><button type="button" class="inima" id="t"><span id="n">Apasă</span><small id="f">30 de compresiuni</small></button><div class="cadran" aria-hidden="true"><i id="ac"></i><span style="left:10%">80</span><span style="left:35%">100</span><span style="left:60%">120</span><span style="left:85%">140</span></div><p class="lead" id="m" role="status" style="text-align:center"></p></section></div>`);
  const t = $('#t', el), n = $('#n', el), f = $('#f', el), m = $('#m', el); let a = [], done = 0;
  const hit = () => {
    const now = performance.now(); if (now - done < 900) return; if (a.length && now - a[a.length - 1] > 2500) a = [];
    a.push(now); beep(760, 40, .2, 'sine'); t.style.setProperty('--k', .92); setTimeout(() => t.style.setProperty('--k', 1), 90); n.textContent = a.length; f.textContent = 'din 30';
    if (a.length > 3) { const w = a.slice(-7), r = 60000 * (w.length - 1) / (w[w.length - 1] - w[0]); $('#ac', el).style.left = Math.max(0, Math.min(100, (r - 72) * 1.25)) + '%'; m.textContent = r < 100 ? 'Mai repede' : r > 120 ? 'Mai rar' : 'Bine, ține ritmul'; }
    if (a.length >= 30) {
      const d = a.slice(1).map((x, i) => 60000 / (x - a[i])), ok = d.filter(r => r >= 97 && r <= 123).length, avg = 60000 * 29 / (a[29] - a[0]), best = store.get('rec-ritm', 0), pr = Math.round(100 * ok / 29);
      if (pr > best) store.set('rec-ritm', pr); done = now; a = []; n.textContent = pr + '%'; f.textContent = 'în ritm bun';
      m.textContent = `Media: ${nr(avg)} pe minut. ${pr >= 80 ? 'Foarte bine.' : avg < 100 ? 'Ai mers prea rar.' : avg > 120 ? 'Ai mers prea repede.' : 'Media e bună, dar ritmul a variat.'} Apasă ca să reiei.`;
    }
  };
  const key = e => { if (e.code === 'Space' && !e.repeat) { e.preventDefault(); hit(); } };
  t.addEventListener('pointerdown', hit); addEventListener('keydown', key); return () => removeEventListener('keydown', key);
}
