import { html, put, $, icon, on, seg, segs } from '../lib/dom.js';
import { store, poze, planuri } from '../lib/store.js';
import { toast, ask, save, pick } from '../lib/ui.js';
import { beep, audio } from '../lib/sound.js';

export default function (el) {
  put(el, html`<header class="band band--slim"><div><h1>Setări și offline</h1></div></header><div class="wrap wrap--read">
  <section class="sheet"><h2>Aspect</h2>
    <div><h3 class="mini">Culori</h3>${seg('tema', [['auto', 'Ca telefonul'], ['zi', 'Zi'], ['noapte', 'Noapte'], ['contrast', 'Contrast mare']], store.get('tema', 'auto'))}<p class="muted" style="margin-top:.5rem">Contrast mare se citește mai ușor în soare puternic.</p></div>
    <div><h3 class="mini">Mărimea literelor</h3>${seg('litera', [[1, 'Normală'], [1.15, 'Mare'], [1.3, 'Foarte mare']], store.get('litera', 1))}</div>
    <label class="switch"><span><b>Mod tablă</b><br><span class="muted">Text mare și fără meniuri, pentru proiector. Ieși cu Esc sau cu butonul din bara de sus.</span></span><input type="checkbox" data-k="tabla" ${store.get('tabla', false) ? 'checked' : ''}></label>
    <label class="switch"><span><b>Fără sunete</b><br><span class="muted">Oprește alarmele, metronomul și vocea.</span></span><input type="checkbox" data-k="mut" ${store.get('mut', false) ? 'checked' : ''}></label>
    <button type="button" class="btn btn--line" data-snd>${icon('volume')}Probează sunetul</button>
  </section>
  <section class="sheet"><h2>Fără internet</h2><p>După prima vizită, site-ul rămâne pe dispozitiv și merge și fără semnal. Pe hartă rămân zonele pe care le-ai deschis deja. Alte zone le descarci dinainte din hartă, de la butonul „Straturi”.</p><div id="off" aria-live="polite"></div></section>
  <section class="sheet"><h2>Datele tale</h2><p>Inventarul, jurnalele, planurile, fotografiile și recordurile stau doar pe acest dispozitiv. Nu se trimit nicăieri. Fă o copie înainte să schimbi telefonul sau ca să le dai unui coleg.</p>
    <div class="btnrow"><button type="button" class="btn" data-exp>${icon('download')}Salvează o copie</button><button type="button" class="btn btn--line" data-imp>${icon('upload')}Încarcă o copie</button></div>
    <button type="button" class="textbtn" data-del style="color:var(--fire-t)">${icon('trash')}Șterge tot de pe acest dispozitiv</button></section></div>`);
  segs(el, (n, v) => store.set(n, n === 'litera' ? +v : v));
  on(el, 'change', '[data-k]', (e, i) => store.set(i.dataset.k, i.checked));
  $('[data-snd]', el).onclick = () => { audio(); if (store.get('mut', false)) toast('Sunetele sunt oprite'); [523, 659, 784].forEach((f, i) => setTimeout(() => beep(f, 140, .3, 'sine'), i * 160)); };
  $('[data-exp]', el).onclick = async () => {
    const p = await poze.all().catch(() => []), b64 = b => new Promise(ok => { const r = new FileReader(); r.onload = () => ok(r.result); r.readAsDataURL(b); });
    const g = await Promise.all(p.map(async x => ({ ...x, img: x.img instanceof Blob ? await b64(x.img) : x.img })));
    save(`ghidul-pompierului-${new Date().toISOString().slice(0, 10)}.json`, JSON.stringify({ app: 'ghidul-pompierului', v: 1, date: store.all(), galerie: g, planuri: await planuri.all().catch(() => []) }), 'application/json'); toast('Copia a fost salvată');
  };
  $('[data-imp]', el).onclick = async () => {
    const [f] = await pick('.json,application/json'); if (!f) return;
    try {
      const d = JSON.parse(await f.text()); if (d.app !== 'ghidul-pompierului') throw 0;
      if (!await ask('Încarci copia?', 'Datele din fișier le înlocuiesc pe cele cu același nume de pe acest dispozitiv.', 'Încarcă')) return;
      Object.entries(d.date || {}).forEach(([k, v]) => store.set(k, v));
      for (const x of d.galerie || []) { const r = await fetch(x.img); await poze.put({ ...x, img: await r.blob() }); }
      for (const x of d.planuri || []) if (x?.id && x.d) await planuri.put(x); toast('Copia a fost încărcată');
    } catch { toast('Fișierul nu este o copie făcută cu acest site'); }
  };
  $('[data-del]', el).onclick = async () => { if (!await ask('Ștergi tot?', 'Se șterg inventarul, jurnalele, planurile, fotografiile și recordurile. Nu le poți recupera fără o copie salvată.', 'Șterge tot', { danger: true })) return; Object.keys(store.all()).forEach(k => store.del(k)); await poze.clear().catch(() => {}); await planuri.clear().catch(() => {}); toast('Datele au fost șterse'); };

  const off = $('#off', el);
  const draw = async () => {
    if (!('serviceWorker' in navigator)) { put(off, html`<p>Browserul acesta nu poate păstra site-ul pentru folosirea fără internet.</p>`); return; }
    const reg = await navigator.serviceWorker.getRegistration(), ks = 'caches' in window ? (await caches.keys()).filter(k => k.startsWith('gp-')) : [];
    let n = 0; for (const k of ks) n += (await (await caches.open(k)).keys()).length;
    const est = await navigator.storage?.estimate?.(); const mb = est ? Math.max(1, Math.round(est.usage / 1048576)) : 0;
    put(off, html`<div class="note ${reg?.active ? 'note--ok' : 'note--info'}">${icon(reg?.active ? 'check' : 'info-circle')}<div><p><b>${reg?.active ? 'Pregătit pentru lucru fără internet' : 'Se pregătește'}</b></p><p>${reg?.active ? `${n} fișiere păstrate, ${mb} MB.` : 'Lasă pagina deschisă câteva secunde, apoi revino aici.'}</p></div></div>
      ${window.gpInstall ? html`<button type="button" class="btn" data-inst>${icon('download')}Pune-l pe ecranul principal</button>` : matchMedia('(display-mode: standalone)').matches ? '' : html`<p class="muted">Ca să-l ai ca aplicație: pe iPhone, Distribuie, apoi „Adaugă la ecranul principal”. Pe Android, meniul browserului, apoi „Instalează aplicația”.</p>`}`);
    const b = $('[data-inst]', off); if (b) b.onclick = async () => { window.gpInstall.prompt(); await window.gpInstall.userChoice; window.gpInstall = null; draw(); };
  };
  draw(); const t = setInterval(draw, 4000); addEventListener('gp:install', draw);
  return { off: () => { clearInterval(t); removeEventListener('gp:install', draw); } };
}
