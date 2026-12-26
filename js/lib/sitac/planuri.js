// Planurile: salvare, trimitere, tipărire, evidența hidranților.
import { html, put, $, icon, on, raw } from '../dom.js';
import { store, planuri } from '../store.js';
import { toast, sheet, ask, pick, save, share, copy } from '../ui.js';
import { nr, ora, data, metri, cate } from '../fmt.js';
import { Plan, inLink, bun } from './plan.js';
import { SEMNE, LINII, ZONE, semnSvg, linieSvg, zonaSvg } from './semne.js';
import { cardinal, NUMEV } from './geo.js';
import { socoteli, tureText } from './socoteli.js';
import { ROLURI } from './panouri.js';
import { curent } from '../jurnal.js';

const fel = s => (s || 'plan').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40) || 'plan';
const rand = (id, ic, t, d) => html`<li><button type="button" class="row" data-do="${id}"><span class="row__ic">${icon(ic)}</span><span class="row__t"><b>${t}</b><span>${d}</span></span></button></li>`;

export function pPlan(root, A) {
  put(root, html`<ul class="rows">${rand('link', 'share', 'Trimite harta', 'Link, cod QR, imagine sau fișier')}${rand('imp', 'users', 'Lucrați împreună', 'Toți văd și modifică aceeași hartă')}${rand('tip', 'printer', 'Tipărește', 'Harta și fișa, pe o pagină A4')}${rand('timp', 'history', 'Derulează intervenția', 'Ce s-a schimbat, pas cu pas')}${rand('nou', 'plus', 'Hartă nouă', 'Cea de acum rămâne salvată')}</ul>
    <section class="sit__g"><div class="head"><h3>Hărți salvate</h3><button type="button" class="textbtn" data-do="fisier">${icon('file-import')}Deschide un fișier</button></div><div id="pl"></div></section>
    <section class="sit__g"><h3>Hidranții noștri</h3><p id="hn"></p><div class="btnrow"><button type="button" class="btn btn--line btn--sm" data-do="hosm">${icon('download')}Caută în zona de pe ecran</button><button type="button" class="btn btn--line btn--sm" data-do="hin">${icon('file-import')}Din fișier</button><button type="button" class="btn btn--line btn--sm" data-do="hex">${icon('file-export')}Trimite lista</button></div><p class="muted">Căutarea ia hidranții din OpenStreetMap. Fișierul poate fi CSV sau GeoJSON, de exemplu lista de la compania de apă.</p></section>`);
  const lista = async () => { const l = (await planuri.all().catch(() => [])).filter(p => p.nr || p.id === A.P.id).sort((a, b) => b.t - a.t); put($('#pl', root), l.length ? html`<ul class="rows">${l.map(p => html`<li class="rand"><button type="button" class="row" data-pl="${p.id}" ${p.id === A.P.id ? 'aria-current="true"' : ''}><span class="row__t"><b>${p.n || 'Fără nume'}</b><span>${p.id === A.P.id ? 'deschisă acum, ' : ''}${data(p.t)}, ${ora(p.t)}, ${cate(p.nr, 'un semn', 'semne')}</span></span></button><button type="button" class="iconbtn" data-sterge="${p.id}" aria-label="Șterge ${p.n || 'harta fără nume'}">${icon('trash')}</button></li>`)}</ul>` : html`<p class="muted">Tot ce desenezi se salvează singur aici.</p>`); };
  const hid = () => { $('#hn', root).textContent = A.hid.length ? `${cate(A.hid.length, 'un hidrant', 'hidranți')} în evidență, pe acest dispozitiv.` : 'Niciunul încă. Pune semnul „Hidrant” și rămâne pe toate hărțile.'; }; lista(); hid();
  on(root, 'click', '[data-pl]', async (e, b) => { if (b.dataset.pl === A.P.id) { A.inchide(); return; } const p = await Plan.deschide(b.dataset.pl); if (p) { A.deschide(p); A.inchide(); } });
  on(root, 'click', '[data-sterge]', async (e, b) => { if (!await ask('Ștergi harta?', 'Nu o mai poți recupera.', 'Șterge', { danger: true })) return; const id = b.dataset.sterge; await planuri.del(id); if (id === A.P.id) A.deschide(new Plan({ v: A.P.v })); lista(); });
  on(root, 'click', '[data-do]', async (e, b) => {
    const d = b.dataset.do;
    if (d === 'link') trimite(A); if (d === 'imp') A.impreuna(); if (d === 'tip') tipareste(A); if (d === 'timp') { A.inchide(); A.deruleaza(); }
    if (d === 'nou') { await A.acum(); A.deschide(new Plan({ v: A.P.v })); A.inchide(); toast('Hartă nouă. Cea veche este la „Hărți salvate”.'); }
    if (d === 'fisier') { const [f] = await pick('.json,application/json'); if (!f) return; try { const j = JSON.parse(await f.text()), p = j.ops ? new Plan(j) : Plan.dinScurt(j); if (p.obiecte().some(o => !bun(o))) throw 0; await A.acum(); A.deschide(p, true); A.inchide(); toast('Harta este deschisă.'); } catch { toast('Fișierul nu este o hartă de la noi.'); } }
    if (d === 'hosm') { b.disabled = true; const w = A.H.map.getBounds(), n0 = A.hid.length; if (A.H.map.getZoom() < 11) { toast('Apropie harta: zona de pe ecran este prea mare.'); b.disabled = false; return; } try { const r = await fetch('https://overpass-api.de/api/interpreter', { method: 'POST', body: new URLSearchParams({ data: `[out:json][timeout:20];node[emergency=fire_hydrant](${w.getSouth().toFixed(4)},${w.getWest().toFixed(4)},${w.getNorth().toFixed(4)},${w.getEast().toFixed(4)});out 2000;` }) }); if (!r.ok) throw 0; const j = await r.json(); adauga(A, j.elements.map(x => ({ c: [x.lon, x.lat], n: x.tags?.ref || '', t: x.tags?.['fire_hydrant:type'] === 'underground' ? 's' : 'p', osm: 1 }))); const k = A.hid.length - n0; toast(k ? `Am adăugat ${cate(k, 'un hidrant', 'hidranți')}.` : j.elements.length ? 'Îi aveai deja pe toți.' : 'OpenStreetMap nu are hidranți în zona asta.'); } catch { toast(navigator.onLine ? 'Căutarea nu a răspuns. Mai încearcă o dată.' : 'Ești fără internet.'); } b.disabled = false; hid(); }
    if (d === 'hin') { const [f] = await pick('.csv,.txt,.json,.geojson'); if (!f) return; const l = puncte(await f.text()), n0 = A.hid.length; adauga(A, l); const k = A.hid.length - n0; toast(k ? `Am adăugat ${cate(k, 'un hidrant', 'hidranți')}.` : l.length ? 'Îi aveai deja pe toți.' : 'Nu am găsit coordonate în fișier.'); hid(); }
    if (d === 'hex') { if (!A.hid.length) { toast('Nu ai niciun hidrant în evidență.'); return; } const f = new File([JSON.stringify({ type: 'FeatureCollection', features: A.hid.map(h => ({ type: 'Feature', geometry: { type: 'Point', coordinates: h.c }, properties: { emergency: 'fire_hydrant', nume: h.n || '', tip: h.t === 's' ? 'subteran' : 'suprateran', stare: h.q || 'bun', verificat: h.d || '', nota: h.x || '' } })) }, null, 1)], 'hidranti.geojson', { type: 'application/geo+json' }); if (matchMedia('(pointer: coarse)').matches) share({ title: 'Hidranți', file: f }); else save(f.name, f); }
  });
}
function adauga(A, l) { const chei = new Set(A.hid.map(h => h.c.map(x => x.toFixed(5)).join())); for (const h of l) { const k = h.c.map(x => x.toFixed(5)).join(); if (chei.has(k) || !h.c.every(Number.isFinite)) continue; chei.add(k); A.hid.push({ i: Math.random().toString(36).slice(2, 9), ...h }); } store.set('hidranti', A.hid); A.deseneaza(); }
function puncte(t) {
  try { const j = JSON.parse(t); return (j.features || j).map(f => { const c = f.geometry?.coordinates || f.c || [f.lng ?? f.lon, f.lat], p = f.properties || f; return { c: [+c[0], +c[1]], n: String(p.nume || p.name || p.ref || p.n || ''), t: /sub/i.test(p.tip || p['fire_hydrant:type'] || p.t || '') ? 's' : 'p', ...(p.stare === 'defect' ? { q: 'defect' } : {}), ...(p.nota ? { x: String(p.nota) } : {}) }; }).filter(h => h.c.every(Number.isFinite)); }
  catch {
    // tabel: coloanele se iau după numele din primul rând, iar fără nume se caută coordonatele în text
    const sep = t.includes(';') ? ';' : t.includes('\t') ? '\t' : ',', rd = t.split(/\r?\n/).filter(r => r.trim()), taie = r => r.split(sep).map(x => x.trim().replace(/^"|"$/g, ''));
    const cap = taie(rd[0] || '').map(x => x.toLowerCase()), col = re => cap.findIndex(x => re.test(x)), iN = col(/^(nume|name|nr|num[aă]r|ref|hidrant|adres)/), iX = col(/^(not|obs|detal)/), iS = col(/^(stare|func)/);
    return rd.map(r => {
      const n = (r.match(/-?\d{1,3}[.,]\d{3,}/g) || []).map(x => +x.replace(',', '.')), lat = n.find(x => x > 43 && x < 49), lng = n.find(x => x > 20 && x < 30); if (!lat || !lng) return null;
      const v = taie(r), ia = i => i >= 0 && v.length === cap.length ? v[i] : '', nume = ia(iN) || v.find(x => /[a-zăâîșț]/i.test(x)) || '', x = ia(iX);
      return { c: [lng, lat], n: nume.slice(0, 60), t: /sub/i.test(r) ? 's' : 'p', ...(/defect|nefunc|^nu/i.test(ia(iS)) ? { q: 'defect' } : {}), ...(x ? { x: x.slice(0, 200) } : {}) };
    }).filter(Boolean);
  }
}

/* ---------- trimitere ---------- */
export async function trimite(A) {
  const s = sheet('Trimite harta', html`<div class="load"><i></i></div>`), url = location.origin + location.pathname + '#/sitac?p=' + await inLink(A.P.scurt()), n = url.length, im = A.P.obiecte().some(o => o.f === 'i');
  let qr = null; try { const { qrcode } = await import('../../../vendor/qrcode.js'); const q = qrcode(0, 'L'); q.addData(url, 'Byte'); q.make(); qr = q; } catch { qr = null; }
  const N = qr?.getModuleCount() || 0, bune = N && N <= 125; let d = ''; if (bune) for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (qr.isDark(y, x)) d += `M${x} ${y}h1v1h-1z`;
  put(s.el, html`${bune ? html`<div class="qr">${raw(`<svg viewBox="-4 -4 ${N + 8} ${N + 8}" role="img" aria-label="Cod QR cu harta"><path d="M-4 -4h${N + 8}v${N + 8}h${-N - 8}z" fill="#fff"/><path d="${d}" fill="#000" shape-rendering="crispEdges"/></svg>`)}</div><p>Colegul de lângă tine deschide camera și citește codul. Harta este chiar în cod, nu trece prin niciun server.</p>` : html`<p>Harta are prea multe semne pentru un cod QR. Trimite linkul sau fișierul.</p>`}
    <div class="btnrow btnrow--fill"><button type="button" class="btn" data-s="link">${icon('link')}Trimite linkul</button><button type="button" class="btn btn--line" data-s="img">${icon('photo')}Trimite ca imagine</button><button type="button" class="btn btn--line" data-s="fis">${icon('file-export')}Trimite fișierul</button><button type="button" class="btn btn--line" data-s="cop">${icon('copy')}Copiază linkul</button></div>
    <p class="muted">${n > 8000 ? 'Linkul este lung și unele aplicații îl taie. Fișierul e mai sigur. ' : ''}${im ? 'Imaginile puse pe hartă merg doar în fișier. ' : ''}Cine îl primește vede situația de acum și o poate modifica la el. Pentru modificări în comun, folosește „Lucrați împreună”.</p>`);
  on(s.el, 'click', '[data-s]', async (e, b) => {
    const k = b.dataset.s, t = A.P.nume || 'Hartă SITAC'; if (k === 'cop') copy(url); if (k === 'link') share({ title: t, url });
    if (k === 'fis') { const f = new File([JSON.stringify(A.P.json())], `harta-${fel(A.P.nume)}.json`, { type: 'application/json' }); if (matchMedia('(pointer: coarse)').matches) share({ title: t, file: f }); else save(f.name, f); }
    if (k === 'img') { s.close(); const f = new File([await imagine(A)], `harta-${fel(A.P.nume)}.jpg`, { type: 'image/jpeg' }); if (matchMedia('(pointer: coarse)').matches) share({ title: t, file: f }); else save(f.name, f); }
  });
}
// harta cu titlu, oră, vânt și nord, ca să se înțeleagă și fără aplicație
async function imagine(A) {
  const b = await A.H.poza(.95), im = await createImageBitmap(b), k = Math.max(1, im.width / 900), H = Math.round(64 * k), c = document.createElement('canvas'), g = c.getContext('2d'); c.width = im.width; c.height = im.height + H; g.fillStyle = '#10171c'; g.fillRect(0, 0, c.width, H); g.drawImage(im, 0, H); g.fillStyle = '#fff'; g.textBaseline = 'middle';
  g.font = `800 ${27 * k}px "Sofia Sans Condensed", Arial`; g.fillText(A.P.nume || 'Hartă SITAC', 18 * k, H * .37, c.width * .7); g.font = `600 ${17 * k}px "Sofia Sans", Arial`; const v = A.P.vant; g.fillText(`${data(Date.now())}, ${ora(Date.now())}${v.s ? `. Vânt din ${NUMEV[cardinal(v.d)]}, ${nr(v.s, 1)} m/s` : ''}. © OpenStreetMap`, 18 * k, H * .75, c.width * .8);
  const u = -A.H.map.getBearing() * Math.PI / 180; g.translate(c.width - 40 * k, H / 2); g.rotate(u); g.beginPath(); g.moveTo(0, -22 * k); g.lineTo(11 * k, 16 * k); g.lineTo(0, 8 * k); g.lineTo(-11 * k, 16 * k); g.closePath(); g.fill(); return new Promise(ok => c.toBlob(ok, 'image/jpeg', .9));
}

/* ---------- tipărire ---------- */
export async function tipareste(A) {
  const P = A.P, o = P.obiecte(), r = socoteli(o, P.vant, A.hid), v = P.vant, u = URL.createObjectURL(await A.H.poza(.95)), j = curent(), cine = ROLURI.map(k => [k, P.camp('r:' + k)]).filter(x => x[1]), src = o.find(x => x.f === 's' && SEMNE[x.s]?.sursa)?.c || A.H.map.getCenter().toArray();
  const leg = [...new Set(o.filter(x => x.f === 's' && x.s !== 'text').map(x => x.s))].map(k => [semnSvg(k), SEMNE[k].d || SEMNE[k].t]).concat([...new Set(o.filter(x => x.f === 'l').map(x => x.s))].map(k => [linieSvg(k), LINII[k].t]), [...new Set(o.filter(x => x.f === 'z').map(x => x.s))].map(k => [zonaSvg(k), ZONE[k].t]));
  const rd = (a, b) => (b ? html`<tr><th scope="row">${a}</th><td>${b}</td></tr>` : ''), t = document.createElement('div'); t.className = 'tipar';
  put(t, html`<header><h1>${P.camp('ev') || 'Fișa SITAC'}</h1><p>${data(Date.now())}, ora ${ora(Date.now())}</p></header><div class="tipar__g"><div><img src="${u}" alt="Harta"><ul class="tipar__l">${leg.map(([s, n]) => html`<li>${s}${n}</li>`)}</ul>${j?.ev.length ? html`<h2>Mesaje</h2><table>${j.ev.slice(-10).map(e => rd(ora(e.t), e.x))}</table>` : ''}</div>
    <div><table>${rd('Adresa', P.camp('adr'))}${rd('Coordonate', `${src[1].toFixed(5)}, ${src[0].toFixed(5)}`)}${rd('Vânt', v.s ? `din ${NUMEV[cardinal(v.d)]}, ${nr(v.s, 1)} m/s` : 'nesetat')}${rd('Mijloace', Object.entries(r.forte).map(([a, n]) => (n > 1 ? `${n} × ${a}` : a)).join(', '))}${rd('Binoame', r.binoame || '')}${rd('Furtun', r.linii.map(l => `${l.n || 'Linie ' + l.s} ${metri(Math.round(l.m))}`).join(', '))}${rd('Apă', tureText(r))}${rd('Victime', r.victime ? `roșu ${r.vic.rosu}, galben ${r.vic.galben}, verde ${r.vic.verde}, negru ${r.vic.negru}` : '')}</table>${cine.length ? html`<h2>Cine conduce</h2><table>${cine.map(([a, b]) => rd(a, b))}</table>` : ''}${P.camp('mis') && html`<h2>Misiuni și ordine</h2><p class="tipar__m">${P.camp('mis')}</p>`}${r.semnale.length > 0 && html`<h2>De verificat</h2><ul>${r.semnale.map(x => html`<li>${x[1]}</li>`)}</ul>`}</div></div>`);
  document.body.append(t); document.documentElement.dataset.tipar = '1'; await $('img', t).decode().catch(() => {}); const gata = () => { t.remove(); URL.revokeObjectURL(u); delete document.documentElement.dataset.tipar; removeEventListener('afterprint', gata); }; addEventListener('afterprint', gata); print(); if (matchMedia('(pointer: coarse)').matches) setTimeout(() => { if (t.isConnected && !matchMedia('print').matches) gata(); }, 60000);
}
