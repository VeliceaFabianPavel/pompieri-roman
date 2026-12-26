import { html, put, $, icon, on } from '../lib/dom.js';
import { poze } from '../lib/store.js';
import { data, cate } from '../lib/fmt.js';
import { sheet, toast, ask, pick, save, share } from '../lib/ui.js';

const TIP = ['Incendiu', 'Descarcerare', 'Prim ajutor', 'Substanțe periculoase', 'Înălțime sau apă', 'Instrucție', 'Altceva'];
const azi = () => new Date().toISOString().slice(0, 10);
// micșorează poza ca să încapă multe pe dispozitiv
async function mica(f, max = 1600) {
  const b = await createImageBitmap(f), k = Math.min(1, max / Math.max(b.width, b.height)), c = document.createElement('canvas'); c.width = Math.round(b.width * k); c.height = Math.round(b.height * k);
  c.getContext('2d').drawImage(b, 0, 0, c.width, c.height); b.close?.(); return new Promise((ok, no) => c.toBlob(x => (x ? ok(x) : no(new Error('poza'))), 'image/jpeg', .82));
}
const b64 = b => new Promise(ok => { const r = new FileReader(); r.onload = () => ok(r.result); r.readAsDataURL(b); });

export default async function (el, ctx) {
  let L = [], urls = new Map(), tip = '', id0 = ctx.sub;
  const url = x => { if (!urls.has(x.id)) urls.set(x.id, URL.createObjectURL(x.img)); return urls.get(x.id); };
  const citeste = async () => { try { L = (await poze.all()).sort((a, b) => (b.data || '').localeCompare(a.data || '')); } catch { L = null; } if (el.dataset.view === 'galerie') desen(); };
  const desen = () => {
    if (!L) { put(el, html`<div class="wrap wrap--read"><h1>Intervențiile noastre</h1><p>Browserul nu permite păstrarea fotografiilor, probabil din cauza modului privat. Deschide site-ul într-o fereastră obișnuită.</p></div>`); return; }
    const tipuri = TIP.filter(t => L.some(x => x.tip === t)), V = L.filter(x => !tip || x.tip === tip);
    put(el, html`<header class="band band--slim"><div><h1>Intervențiile noastre</h1><p>Fotografii și ce am învățat din ele. Rămân pe dispozitivul tău, nu ajung pe internet.</p></div></header><div class="wrap">
      <div class="btnrow"><button type="button" class="btn btn--tone" data-add>${icon('camera')}Adaugă fotografii</button>${L.length > 0 && html`<button type="button" class="btn btn--line" data-exp>${icon('file-export')}Trimite colecția</button>`}<button type="button" class="btn btn--line" data-imp>${icon('file-import')}Primește o colecție</button></div>
      ${tipuri.length > 1 && html`<div class="seg"><button type="button" data-tip="" aria-pressed="${tip ? 'false' : 'true'}">Toate</button>${tipuri.map(t => html`<button type="button" data-tip="${t}" aria-pressed="${t === tip ? 'true' : 'false'}">${t}</button>`)}</div>`}
      ${V.length ? html`<ul class="poze">${V.map(x => html`<li><button type="button" data-id="${x.id}"><img src="${url(x)}" alt="" loading="lazy"><span><b>${x.t || x.tip}</b>${[x.loc, x.data && data(x.data)].filter(Boolean).join(', ')}</span></button></li>`)}</ul>` : html`<div class="gol"><p>Nicio fotografie încă. Adaugă una de la ultima intervenție și scrie ce ai face altfel data viitoare.</p></div>`}
      <p class="muted">Fără fețe, fără numere de înmatriculare, fără date despre victime. Verifică regulile unității înainte să arăți cuiva.</p></div>`);
  };
  const formular = (x, img) => html`<form class="grid"><img class="poza" src="${img}" alt=""><div><p class="lab">Ce a fost</p><div class="seg">${TIP.map(t => html`<label><input type="radio" name="tip" value="${t}" ${t === (x.tip || TIP[0]) ? 'checked' : ''}>${t}</label>`)}</div></div><label class="lab">Titlu<input class="inp" name="t" value="${x.t || ''}" maxlength="90" placeholder="Incendiu la acoperiș"></label><div class="fields"><label class="lab">Locul<input class="inp" name="loc" value="${x.loc || ''}" maxlength="90"></label><label class="lab">Data<input class="inp" type="date" name="data" value="${x.data || azi()}"></label></div><label class="lab">Ce am învățat<textarea class="inp" name="lec" maxlength="1500" placeholder="Ce a mers bine? Ce am face altfel?">${x.lec || ''}</textarea></label><button class="btn btn--big">Salvează</button></form>`;
  const salveaza = (F, x) => ({ ...x, tip: F.tip.value, t: F.t.value.trim(), loc: F.loc.value.trim(), data: F.data.value, lec: F.lec.value.trim() });
  const adauga = async () => {
    const f = (await pick('image/*', true)).filter(x => x.type.startsWith('image/')); if (!f.length) return;
    for (let i = 0; i < f.length; i++) {
      let img; try { img = await mica(f[i]); } catch { toast('Poza nu a putut fi citită. Încearcă JPG sau PNG.'); continue; }
      const u = URL.createObjectURL(img), prev = L[0] || {};
      await new Promise(ok => { const s = sheet(f.length > 1 ? `Fotografia ${i + 1} din ${f.length}` : 'Fotografie nouă', formular(i ? { tip: prev.tip, loc: prev.loc, data: prev.data, t: prev.t } : {}, u), { onClose: ok }); $('form', s.el).onsubmit = async e => { e.preventDefault(); try { const x = salveaza(e.target, { id: 'p' + Date.now().toString(36) + i, img }); await poze.put(x); L.unshift(x); } catch { toast('Nu mai este loc pe dispozitiv.'); } s.close(); }; });
      URL.revokeObjectURL(u);
    }
    citeste();
  };
  const arata = id => {
    const V = L.filter(x => !tip || x.tip === tip), i = V.findIndex(x => x.id === id), x = V[i]; if (!x) return;
    const s = sheet(x.t || x.tip, html`<img class="poza" src="${url(x)}" alt="${x.t || x.tip}"><p class="muted">${[x.tip, x.loc, x.data && data(x.data)].filter(Boolean).join(', ')}</p>${x.lec && html`<h3>Ce am învățat</h3><p style="white-space:pre-line">${x.lec}</p>`}<div class="btnrow">${i > 0 && html`<button type="button" class="btn btn--line" data-m="${V[i - 1].id}">${icon('arrow-left')}Înapoi</button>`}${i < V.length - 1 && html`<button type="button" class="btn btn--line" data-m="${V[i + 1].id}">Următoarea${icon('arrow-right')}</button>`}</div><div class="btnrow"><button type="button" class="textbtn" data-ed>${icon('pencil')}Modifică</button><button type="button" class="textbtn" data-sh>${icon('share')}Trimite</button><button type="button" class="textbtn" data-del style="color:var(--fire-t)">${icon('trash')}Șterge</button></div>`, { wide: true });
    on(s.el, 'click', '[data-m]', (e, b) => { s.close(); arata(b.dataset.m); });
    $('[data-ed]', s.el).onclick = () => { s.close(); const e2 = sheet('Modifică', formular(x, url(x))); $('form', e2.el).onsubmit = async e => { e.preventDefault(); await poze.put(salveaza(e.target, x)); e2.close(); citeste(); }; };
    $('[data-sh]', s.el).onclick = () => share({ title: x.t || x.tip, text: [x.t || x.tip, [x.loc, x.data && data(x.data)].filter(Boolean).join(', '), x.lec].filter(Boolean).join('\n'), file: new File([x.img], `${x.data || 'interventie'}.jpg`, { type: 'image/jpeg' }) });
    $('[data-del]', s.el).onclick = async () => { s.close(); if (await ask('Ștergi fotografia?', 'Nu o mai poți recupera de pe acest dispozitiv.', 'Șterge', { danger: true })) { await poze.del(x.id); citeste(); } };
  };
  on(el, 'click', '[data-add]', adauga); on(el, 'click', '[data-id]', (e, b) => arata(b.dataset.id)); on(el, 'click', '[data-tip]', (e, b) => { tip = b.dataset.tip; desen(); });
  on(el, 'click', '[data-exp]', async () => { const g = []; for (const x of L) g.push({ ...x, img: await b64(x.img) }); const f = new File([JSON.stringify({ app: 'ghidul-pompierului', v: 1, galerie: g })], `interventii-${azi()}.json`, { type: 'application/json' }); if (matchMedia('(pointer: coarse)').matches) await share({ title: 'Intervențiile noastre', file: f }); else { save(f.name, f); toast('Fișierul a fost salvat. Trimite-l colegilor.'); } });
  on(el, 'click', '[data-imp]', async () => { const [f] = await pick('.json,application/json'); if (!f) return; try { const d = JSON.parse(await f.text()), a = (d.galerie || []).filter(x => /^data:image\//.test(x.img || '') && x.id); if (!a.length) throw 0; let n = 0; for (const x of a) { if (L.some(y => y.id === x.id)) continue; const [h, s] = x.img.split(','), bin = Uint8Array.from(atob(s), c => c.charCodeAt(0)); await poze.put({ id: String(x.id), t: String(x.t || ''), tip: TIP.includes(x.tip) ? x.tip : 'Altceva', loc: String(x.loc || ''), data: /^\d{4}-\d\d-\d\d$/.test(x.data) ? x.data : '', lec: String(x.lec || ''), img: new Blob([bin], { type: h.slice(5).split(';')[0] }) }); n++; } toast(n ? `Am adăugat ${cate(n, 'o fotografie', 'fotografii')}.` : 'Le aveai deja pe toate.'); citeste(); } catch { toast('Fișierul nu conține o colecție de fotografii.'); } });
  await citeste(); if (id0 && L) arata(id0);
  return { off: () => urls.forEach(u => URL.revokeObjectURL(u)) };
}
