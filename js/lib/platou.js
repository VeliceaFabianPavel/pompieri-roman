// Platoul 3D din pagini: un model pe care îl rotești cu degetul, cu mausul sau cu tastele. Desenează doar când se schimbă ceva.
import { T } from './modele.js';
import { html, put, icon, $ } from './dom.js';

const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
// o: az, inc = unghiurile camerei; dist = distanța; tinta = punctul privit; liber = platoul prinde și mișcarea pe verticală
export function platou(el, o = {}) {
  const v = { az: .5, inc: .25, dist: 20, tinta: [0, 0, 0], min: 4, max: 80, incMin: -1.3, incMax: 1.45, unghi: 30, nume: 'Model 3D', liber: false, butoane: true, umbre: false, ...o };
  let r; try { r = new T.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'low-power' }); } catch { r = null; }
  el.classList.add('pl'); if (!r) { put(el, html`<div class="pl__fara">${icon('cube')}<p>Browserul nu poate afișa modelul 3D. Explicațiile de lângă el rămân valabile.</p></div>`); return null; }
  const c = r.domElement; c.className = 'pl__c'; c.tabIndex = 0; c.setAttribute('role', 'img'); c.setAttribute('aria-label', `${v.nume}. Se rotește cu săgețile, iar cu plus și minus se apropie sau se depărtează.`); c.style.touchAction = v.liber ? 'none' : 'pan-y'; el.append(c);
  const et = document.createElement('div'); et.className = 'pl__e'; el.append(et);
  if (v.butoane) { const b = document.createElement('div'); b.className = 'pl__b'; put(b, html`<button type="button" class="iconbtn" data-z="-1" aria-label="Apropie">${icon('plus')}</button><button type="button" class="iconbtn" data-z="1" aria-label="Depărtează">${icon('minus')}</button><button type="button" class="iconbtn" data-z="0" aria-label="Vederea de la început">${icon('focus-2')}</button>`); el.append(b); b.onclick = e => { const k = e.target.closest('[data-z]'); if (k) (+k.dataset.z ? zoom(1 + k.dataset.z * .22) : du(v0, 420)); }; }
  const scena = new T.Scene(), camera = new T.PerspectiveCamera(v.unghi, 1, .1, 600), tinta = new T.Vector3(...v.tinta), P = new T.Vector3();
  let v0 = { az: v.az, inc: v.inc, dist: v.dist, tinta: [...v.tinta] }, W = 1, H = 1, cerut = 0, viu = true, bucla = null, viteza = 0, misc = null, foc = 1;
  if (v.umbre) { r.shadowMap.enabled = true; r.shadowMap.type = T.PCFSoftShadowMap; }
  const hemi = new T.HemisphereLight('#ffffff', '#98a2a9', 2.5), soare = new T.DirectionalLight('#fff7ea', 2.7), contra = new T.DirectionalLight('#dfe9ff', 1); scena.add(hemi, soare, contra, soare.target, contra.target);
  const etichete = new Set(), inainte = new Set();
  const aseaza = () => {
    const k = Math.cos(v.inc) * v.dist * foc; camera.position.set(tinta.x + Math.sin(v.az) * k, tinta.y + Math.sin(v.inc) * v.dist * foc, tinta.z + Math.cos(v.az) * k); camera.lookAt(tinta);
    const s = v.dist; soare.position.set(tinta.x + Math.sin(v.az - .7) * s * .7, tinta.y + s * .9, tinta.z + Math.cos(v.az - .7) * s * .7); soare.target.position.copy(tinta); contra.position.set(tinta.x - Math.sin(v.az) * s, tinta.y - s * .25, tinta.z - Math.cos(v.az) * s); contra.target.position.copy(tinta);
  };
  const deseneaza = t => {
    cerut = 0; if (!viu) return; const dt = Math.min(.05, (t - (deseneaza.t || t)) / 1000); deseneaza.t = t; let mai = false;
    if (misc) { const k = Math.min(1, Math.max(0, (t - misc.t) / misc.d)), q = k * k * (3 - 2 * k); for (const a of ['az', 'inc', 'dist']) v[a] = misc.a[a] + (misc.b[a] - misc.a[a]) * q; tinta.fromArray(misc.a.tinta.map((x, i) => x + (misc.b.tinta[i] - x) * q)); if (k < 1) mai = true; else misc = null; }
    if (viteza && !tras.size) { v.az += viteza * dt; viteza *= Math.exp(-dt * 5); if (Math.abs(viteza) < .02) viteza = 0; else mai = true; }
    if (bucla && bucla(dt, t) !== false) mai = true; else bucla = null;
    aseaza(); inainte.forEach(f => f()); r.render(scena, camera); v.dupa?.();
    for (const e of etichete) { P.copy(typeof e.p === 'function' ? e.p() : e.p).project(camera); const bun = e.viz && P.z < 1 && Math.abs(P.x) < 1.02 && Math.abs(P.y) < 1.02; e.el.hidden = !bun; if (bun) e.el.style.transform = `translate(${((P.x + 1) / 2 * W).toFixed(1)}px,${((1 - P.y) / 2 * H).toFixed(1)}px) translate(${e.ax},${e.ay})`; }
    if (mai) cere(); else deseneaza.t = 0;
  };
  const cere = () => { if (!cerut && viu) cerut = requestAnimationFrame(deseneaza); };
  const masoara = () => { const b = el.getBoundingClientRect(); if (!b.width || !b.height) return; W = b.width; H = b.height; r.setPixelRatio(Math.min(devicePixelRatio || 1, W * H > 9e5 ? 1.5 : 2)); r.setSize(W, H, false); camera.aspect = W / H; foc = v.latime && camera.aspect < v.latime ? v.latime / camera.aspect : 1; camera.updateProjectionMatrix(); cere(); };
  const zoom = k => { misc = null; v.dist = Math.min(v.max, Math.max(v.min, v.dist * k)); cere(); };
  // mută camera lin într-o altă poziție
  const du = (b, ms = 600) => { viteza = 0; const a = { az: v.az, inc: v.inc, dist: v.dist, tinta: tinta.toArray() }, n = { ...a, ...b }; const d = (n.az - a.az) % (2 * Math.PI); n.az = a.az + (d > Math.PI ? d - 2 * Math.PI : d < -Math.PI ? d + 2 * Math.PI : d); misc = { a, b: n, t: performance.now(), d: calm() ? 1 : Math.max(1, ms) }; cere(); };

  const tras = new Map(); let ciupit = 0, pornit = null, mutat = 0;
  c.addEventListener('pointerdown', e => { if (e.button > 0) return; tras.set(e.pointerId, [e.clientX, e.clientY]); c.setPointerCapture(e.pointerId); misc = null; viteza = 0; mutat = tras.size > 1 ? 99 : 0; pornit = [e.clientX, e.clientY]; ciupit = 0; v.apasat?.(e); });
  c.addEventListener('pointermove', e => {
    if (!tras.has(e.pointerId)) { if (v.trece && e.pointerType === 'mouse') v.trece(e); return; } const p = tras.get(e.pointerId), dx = e.clientX - p[0], dy = e.clientY - p[1]; tras.set(e.pointerId, [e.clientX, e.clientY]); mutat += Math.abs(dx) + Math.abs(dy);
    if (tras.size === 2) { const [a, b] = [...tras.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (ciupit) zoom(ciupit / d); ciupit = d; return; } if (tras.size > 2) return;
    if (v.tragere?.(e, dx, dy)) return; const k = 5.2 / Math.min(W, 620); v.az -= dx * k; v.inc = Math.min(v.incMax, Math.max(v.incMin, v.inc + dy * k * .8)); if (!calm()) viteza = viteza * .6 - dx * k * 24; cere();
  });
  const gata = e => { if (!tras.delete(e.pointerId)) return; ciupit = 0; if (performance.now() - (deseneaza.t || 0) > 90) viteza = 0; if (e.type === 'pointerup' && mutat < 9 && pornit) { viteza = 0; v.atins?.(e); } v.lasat?.(e); };
  ['pointerup', 'pointercancel'].forEach(k => c.addEventListener(k, gata)); c.addEventListener('contextmenu', e => e.preventDefault());
  c.addEventListener('wheel', e => { if (!e.ctrlKey && !v.liber && document.activeElement !== c) return; e.preventDefault(); zoom(Math.exp(e.deltaY * (e.ctrlKey ? .012 : .0014))); }, { passive: false });
  c.addEventListener('keydown', e => { const k = { ArrowLeft: [-.18, 0], ArrowRight: [.18, 0], ArrowUp: [0, .14], ArrowDown: [0, -.14] }[e.key]; if (k) { v.az += k[0]; v.inc = Math.min(v.incMax, Math.max(v.incMin, v.inc + k[1])); cere(); } else if (e.key === '+' || e.key === '=') zoom(.85); else if (e.key === '-') zoom(1.18); else if (e.key === '0') du(v0); else return; e.preventDefault(); });
  const ro = new ResizeObserver(masoara); ro.observe(el); masoara(); c.addEventListener('webglcontextrestored', cere);

  const raza = new T.Raycaster(), M2 = new T.Vector2();
  return {
    scena, camera, r, c, v, T, tinta, soare, hemi, contra, cere, zoom, du, masoara, lat: () => [W, H],
    acasa: x => { v0 = { ...v0, ...x }; }, vedere: () => ({ az: v.az, inc: v.inc, dist: v.dist, tinta: tinta.toArray() }), pune: x => { misc = null; if (x.tinta) tinta.fromArray(x.tinta); Object.assign(v, x, { tinta: undefined }); cere(); },
    anim: f => { bucla = f; deseneaza.t = 0; cere(); }, ruleaza: () => Boolean(bucla), inainte: f => { inainte.add(f); return () => inainte.delete(f); },
    // text legat de un punct din scenă; ax, ay spun de unde se prinde eticheta
    eticheta: (t, p, { cls = '', ax = '-50%', ay = '-50%', tag = 'span' } = {}) => { const s = document.createElement(tag); if (tag === 'button') s.type = 'button'; s.className = 'pl__t ' + cls; put(s, t); et.append(s); const e = { el: s, p: Array.isArray(p) ? new T.Vector3(...p) : p, viz: true, ax, ay, scoate: () => { s.remove(); etichete.delete(e); } }; etichete.add(e); cere(); return e; },
    loveste: (e, ob, rec = true) => { const b = c.getBoundingClientRect(); M2.set((e.clientX - b.left) / b.width * 2 - 1, 1 - (e.clientY - b.top) / b.height * 2); raza.setFromCamera(M2, camera); return raza.intersectObjects(ob, rec); },
    off: () => { viu = false; cancelAnimationFrame(cerut); ro.disconnect(); scena.traverse(x => { x.geometry?.dispose(); [x.material].flat().forEach(m => { m?.map?.dispose(); m?.dispose?.(); }); }); r.dispose(); r.forceContextLoss(); el.replaceChildren(); },
  };
}
