// Harta: MapLibre, straturile tactice, atingerile și mutarea obiectelor.
import { stil, F_SEMN, F_LINIE } from './stil.js';
import { litere } from './litere.js';
import { SEMNE, LINII, ZONE, CUL, semnImg, cheieSemn, pregateste } from './semne.js';
import { cerc, centru, unghi, lung, dist, mergi, patrat, inauntru } from './geo.js';
import { metri } from '../fmt.js';

let lib = null;
const lipici = (tag, o) => new Promise((ok, no) => { const e = Object.assign(document.createElement(tag), o); e.onload = ok; e.onerror = () => no(new Error('nu s-a încărcat ' + (o.src || o.href))); document.head.append(e); });
export async function incarca() {
  lib ||= Promise.all([lipici('link', { rel: 'stylesheet', href: 'vendor/maplibre/maplibre-gl.css' }), lipici('link', { rel: 'stylesheet', href: 'css/sitac.css' }), lipici('script', { src: 'vendor/maplibre/maplibre-gl.js' }), pregateste()]).then(() => { const g = window.maplibregl; g.setWorkerUrl(new URL('vendor/maplibre/worker.js', document.baseURI).href); g.addProtocol('litere', async q => ({ data: await litere(q.url) })); return g; });
  lib.catch(() => { lib = null; }); return lib;
}
const FC = f => ({ type: 'FeatureCollection', features: f });
const pct = (p, properties) => ({ type: 'Feature', geometry: { type: 'Point', coordinates: p }, properties });
const lin = (p, properties) => ({ type: 'Feature', geometry: { type: 'LineString', coordinates: p }, properties });
const pol = (p, properties) => ({ type: 'Feature', geometry: { type: 'Polygon', coordinates: [p] }, properties });
export const role = m => Math.max(1, Math.ceil(m * 1.1 / 20)); // role de 20 m, cu 10% rezervă pentru coturi
// altitudinea unui loc, citită din harta de relief
const placi = new Map();
export async function cota([x, y]) {
  const n = 2 ** 14, X = (x + 180) / 360 * n, Y = (1 - Math.asinh(Math.tan(y * Math.PI / 180)) / Math.PI) / 2 * n, k = `14/${Math.floor(X)}/${Math.floor(Y)}`;
  if (!placi.has(k)) placi.set(k, fetch(`https://s3.amazonaws.com/elevation-tiles-prod/terrarium/${k}.png`).then(r => { if (!r.ok) throw new Error('relief'); return r.blob(); }).then(b => createImageBitmap(b, { colorSpaceConversion: 'none', premultiplyAlpha: 'none' })).then(b => { const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(b, 0, 0); return g.getImageData(0, 0, 256, 256).data; }).catch(e => { placi.delete(k); throw e; }));
  const d = await placi.get(k), i = (Math.floor(Y % 1 * 256) * 256 + Math.floor(X % 1 * 256)) * 4; return d[i] * 256 + d[i + 1] + d[i + 2] / 256 - 32768;
}
const inchis = p => [...p, p[0]];
const zonaPct = o => (o.r ? cerc(o.c, o.r) : inchis(o.pt));

// ce scrie lângă un obiect
export function eticheta(o) {
  if (o.f === 's') { const s = SEMNE[o.s]; const n = o.n || (['veh'].includes(s.sh) || o.s === 'binom' ? s.t : ''); return o.nr > 1 ? `${n ? n + ' ' : ''}×${o.nr}` : n; }
  if (o.f === 'l') { const t = o.n || LINII[o.s].t; return LINII[o.s].apa ? `${t}, ${metri(Math.round(lung(o.pt)))}` : o.n ? t : ['prop', 'evac', 'rec', 'cas', 'acc', 'lim'].includes(o.s) ? t : ''; }
  if (o.f === 'z') return [o.n || (o.s === 'cau' ? ZONE[o.s].t : ''), o.r ? metri(o.r) : ''].filter(Boolean).join(', ');
  if (o.f === 'b') return [o.n, o.e > 1 ? `P+${o.e - 1}` : o.e ? 'Parter' : '', o.i?.length ? `arde ${o.i.map(x => (x ? 'et. ' + x : 'parterul')).join(', ')}` : ''].filter(Boolean).join(', ');
  return o.n || '';
}
export function numeObiect(o) { return o.f === 's' ? o.n || SEMNE[o.s].d || SEMNE[o.s].t : o.f === 'l' ? o.n || LINII[o.s].t : o.f === 'z' ? o.n || ZONE[o.s].t : o.f === 'b' ? o.n || 'Clădire' : o.n || 'Imagine'; }

export class Harta {
  constructor(el, { c, z, tema, baza }) {
    this.g = window.maplibregl; this.tema = tema; this.baza = baza; this.sel = null; this.obj = []; this.mod = 'nav'; this.on = {}; this.trei = false; this.vant = { d: 0, s: 0 }; this.img = {}; this.poze = new Map();
    this.map = new this.g.Map({ container: el, style: stil(tema, baza), center: c, zoom: z, maxZoom: 21.5, minZoom: 5, maxPitch: 75, attributionControl: false, dragRotate: false, pitchWithRotate: false, touchPitch: false, fadeDuration: 120, preserveDrawingBuffer: false, locale: { 'AttributionControl.ToggleAttribution': 'Sursele hărții', 'Map.Title': 'Hartă' }, clickTolerance: 6 });
    // biblioteca sare peste prima schimbare de mărime, iar pe telefon harta rămânea mai scurtă decât locul ei
    const masoara = () => { const p = this.map.getCanvas(); if (el.clientWidth && (Math.abs(el.clientWidth - p.clientWidth) > 1 || Math.abs(el.clientHeight - p.clientHeight) > 1)) this.map.resize(); };
    this.ochi = new ResizeObserver(() => requestAnimationFrame(() => { if (this.ochi) masoara(); })); this.ochi.observe(el);
    this.map.touchZoomRotate.disableRotation(); this.map.addControl(new this.g.AttributionControl({ compact: true }), 'bottom-left'); this.map.addControl(new this.g.ScaleControl({ maxWidth: 110 }), 'bottom-left');
    this.gata = new Promise(ok => { const go = () => { if (this.are) return; this.are = true; this.straturi(); this.gesturi(); ok(); }; if (this.map.isStyleLoaded()) go(); else { this.map.once('styledata', go); } });
    this.map.on('moveend', () => this.sol()); this.map.on('data', e => { if (e.sourceId === 'relief' && e.tile && !this.map.isMoving()) this.sol(); });
    this.map.on('error', e => { const m = String(e.error?.message || ''); if (!/Failed to fetch|NetworkError|AJAXError|Load failed|aborted/i.test(m)) console.warn('harta:', m); this.on.eroare?.(m); });
    this.map.on('styleimagemissing', e => { if (this.map.hasImage(e.id)) return; const im = this.imagine(e.id); if (im) this.map.addImage(e.id, im, { pixelRatio: 2 }); });
  }
  imagine(id) {
    if (SEMNE[id.split('|')[0]] && id.includes('|')) return semnImg(id);
    const c = document.createElement('canvas'), g = c.getContext('2d', { willReadFrequently: true }), [k, col] = id.split('#');
    if (k === 'sag') { c.width = c.height = 52; g.beginPath(); g.moveTo(26, 3); g.lineTo(48, 46); g.lineTo(26, 37); g.lineTo(4, 46); g.closePath(); g.lineJoin = 'round'; g.strokeStyle = '#fff'; g.lineWidth = 6; g.stroke(); g.fillStyle = '#' + col; g.fill(); return g.getImageData(0, 0, 52, 52); }
    if (k === 'bar') { c.width = 60; c.height = 20; g.fillStyle = '#fff'; g.fillRect(0, 2, 60, 16); g.fillStyle = '#' + col; g.fillRect(4, 5, 52, 10); return g.getImageData(0, 0, 60, 20); }
    if (k === 'sagm') { c.width = c.height = 26; g.strokeStyle = '#fff'; g.lineWidth = 4; g.lineCap = g.lineJoin = 'round'; g.beginPath(); g.moveTo(9, 6); g.lineTo(17, 13); g.lineTo(9, 20); g.stroke(); return g.getImageData(0, 0, 26, 26); }
    if (k === 'h1' || k === 'h2') { c.width = c.height = 24; g.strokeStyle = '#' + col; g.lineWidth = 3; g.globalAlpha = .75; const s = k === 'h1' ? -1 : 1; for (const o of [-24, 0, 24]) { g.beginPath(); if (s < 0) { g.moveTo(o - 2, 26); g.lineTo(o + 26, -2); } else { g.moveTo(o - 2, -2); g.lineTo(o + 26, 26); } g.stroke(); } return g.getImageData(0, 0, 24, 24); }
    return null;
  }
  straturi() {
    const m = this.map, gol = { type: 'geojson', data: FC([]) }; ['fum', 'zone', 'linii', 'hid', 'semne', 'ajutor', 'eu'].forEach(s => m.addSource('t-' + s, { ...gol, ...(s === 'hid' ? {} : { tolerance: .05, buffer: 256 }) }));
    const halo = this.tema === 'noapte' || this.baza === 'satelit' ? { 'text-color': '#fff', 'text-halo-color': 'rgba(8,14,18,.9)', 'text-halo-width': 1.8 } : { 'text-color': '#10171c', 'text-halo-color': '#fff', 'text-halo-width': 2 };
    this.halo = halo; const P = ['==', ['geometry-type'], 'Polygon'], L = ['==', ['geometry-type'], 'LineString'], add = (l, b) => m.addLayer(l, b), jos = 't-str';
    add({ id: 'x-fum', type: 'fill', source: 't-fum', paint: { 'fill-color': ['get', 'c'], 'fill-opacity': ['get', 'o'] } }, jos);
    add({ id: 'x-zf', type: 'fill', source: 't-zone', filter: P, paint: { 'fill-color': ['get', 'c'], 'fill-opacity': ['get', 'o'] } }, jos); add({ id: 'x-zh', type: 'fill', source: 't-zone', filter: ['all', P, ['has', 'h']], paint: { 'fill-pattern': ['get', 'h'], 'fill-opacity': .8 } }, jos);
    add({ id: 'x-zl', type: 'line', source: 't-zone', filter: ['all', P, ['!=', ['get', 'd'], 1]], layout: { 'line-join': 'round' }, paint: { 'line-color': ['get', 'c'], 'line-width': 3.5 } }); add({ id: 'x-zd', type: 'line', source: 't-zone', filter: ['all', P, ['==', ['get', 'd'], 1]], paint: { 'line-color': ['get', 'c'], 'line-width': 3.5, 'line-dasharray': [2.4, 1.6] } });
    add({ id: 'x-lb', type: 'line', source: 't-linii', filter: L, layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': '#fff', 'line-width': ['+', ['get', 'w'], 3], 'line-opacity': .9 } });
    add({ id: 'x-l0', type: 'line', source: 't-linii', filter: ['all', L, ['==', ['get', 'd'], 0]], layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': ['get', 'c'], 'line-width': ['get', 'w'] } });
    [[1, [2, 1.3]], [2, [4, 1.2, .8, 1.2]], [3, [1, 1]]].forEach(([k, a]) => add({ id: 'x-l' + k, type: 'line', source: 't-linii', filter: ['all', L, ['==', ['get', 'd'], k]], paint: { 'line-color': ['get', 'c'], 'line-width': ['get', 'w'], 'line-dasharray': a } }));
    add({ id: 'x-lm', type: 'symbol', source: 't-linii', filter: ['all', L, ['==', ['get', 'apa'], 1]], layout: { 'symbol-placement': 'line', 'symbol-spacing': 70, 'icon-image': 'sagm#', 'icon-size': ['*', .16, ['get', 'w']], 'icon-allow-overlap': true, 'icon-ignore-placement': true } });
    add({ id: 'x-la', type: 'symbol', source: 't-linii', filter: ['has', 'i'], layout: { 'icon-image': ['get', 'i'], 'icon-rotate': ['get', 'r'], 'icon-rotation-alignment': 'map', 'icon-allow-overlap': true, 'icon-ignore-placement': true, 'icon-size': ['get', 'q'] } });
    add({ id: 'x-zt', type: 'symbol', source: 't-zone', filter: ['has', 't'], layout: { 'text-field': ['get', 't'], 'text-font': F_LINIE, 'text-size': 17, 'text-anchor': 'bottom', 'text-offset': [0, -.35], 'text-allow-overlap': true }, paint: halo });
    add({ id: 'x-hid', type: 'symbol', source: 't-hid', minzoom: 13, layout: { 'icon-image': ['get', 'i'], 'icon-size': ['interpolate', ['linear'], ['zoom'], 13, .28, 16, .58], 'icon-allow-overlap': true, 'text-field': ['step', ['zoom'], '', 17, ['get', 't']], 'text-font': F_LINIE, 'text-size': 13, 'text-offset': [0, 1.1], 'text-anchor': 'top', 'text-optional': true }, paint: halo });
    add({ id: 'x-inel', type: 'circle', source: 't-semne', filter: ['==', ['get', 'sel'], 1], paint: { 'circle-radius': 27, 'circle-color': CUL.gal, 'circle-opacity': .55, 'circle-stroke-color': CUL.ink, 'circle-stroke-width': 2 } });
    const sc = k => ['max', ['get', 's0'], ['*', k, ['get', 'ks']]];
    add({ id: 'x-veh', type: 'symbol', source: 't-semne', filter: ['==', ['get', 'v'], 1], layout: { 'icon-image': ['get', 'i'], 'icon-rotate': ['get', 'r'], 'icon-rotation-alignment': 'map', 'icon-pitch-alignment': 'map', 'icon-allow-overlap': true, 'icon-ignore-placement': true, 'icon-size': ['interpolate', ['exponential', 2], ['zoom'], 10, ['*', .7, ['get', 's0']], 15, ['get', 's0'], 17, sc(.245), 18, sc(.49), 19, sc(.98), 20, sc(1.96), 21, sc(3.92), 22, sc(7.84)] } });
    add({ id: 'x-semn', type: 'symbol', source: 't-semne', filter: ['==', ['get', 'v'], 0], layout: { 'icon-image': ['get', 'i'], 'icon-allow-overlap': true, 'icon-ignore-placement': true, 'icon-size': ['interpolate', ['linear'], ['zoom'], 11, .5, 15, .82, 19, 1] } });
    add({ id: 'x-tx', type: 'symbol', source: 't-semne', filter: ['!=', ['get', 't'], ''], layout: { 'text-field': ['get', 't'], 'text-font': F_SEMN, 'text-size': ['case', ['==', ['get', 'v'], 2], 19, 15], 'text-variable-anchor-offset': ['case', ['==', ['get', 'v'], 2], ['literal', ['center', [0, 0]]], ['literal', ['top', [0, 1.45], 'bottom', [0, -1.45], 'left', [1.6, 0], 'right', [-1.6, 0]]]], 'text-justify': 'auto', 'text-max-width': 11, 'text-optional': true, 'text-allow-overlap': ['step', ['zoom'], false, 17.5, true] }, paint: halo });
    // numele liniilor se așază primele, iar cele ale mașinilor se mută pe altă parte dacă s-ar suprapune
    add({ id: 'x-lt', type: 'symbol', source: 't-linii', filter: ['all', L, ['!=', ['get', 't'], '']], layout: { 'symbol-placement': 'line-center', 'text-field': ['get', 't'], 'text-font': F_LINIE, 'text-size': 16, 'text-offset': [0, -1], 'text-max-angle': 60, 'text-allow-overlap': true }, paint: halo });
    add({ id: 'x-eu', type: 'circle', source: 't-eu', filter: ['has', 'eu'], paint: { 'circle-radius': 8, 'circle-color': '#1f7ae0', 'circle-stroke-color': '#fff', 'circle-stroke-width': 3 } }); add({ id: 'x-eur', type: 'fill', source: 't-eu', filter: P, paint: { 'fill-color': '#1f7ae0', 'fill-opacity': .14 } }, 'x-zf');
    add({ id: 'x-al', type: 'line', source: 't-ajutor', filter: L, layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': ['get', 'c'], 'line-width': 4, 'line-dasharray': [1.6, 1.4] } }); add({ id: 'x-am', type: 'circle', source: 't-ajutor', filter: ['==', ['get', 'k'], 'mij'], paint: { 'circle-radius': 6, 'circle-color': '#fff', 'circle-stroke-color': CUL.ink, 'circle-stroke-width': 1.5, 'circle-opacity': .85 } });
    add({ id: 'x-ap', type: 'circle', source: 't-ajutor', filter: ['==', ['get', 'k'], 'vf'], paint: { 'circle-radius': 9, 'circle-color': '#fff', 'circle-stroke-color': CUL.ink, 'circle-stroke-width': 3.5 } }); add({ id: 'x-at', type: 'symbol', source: 't-ajutor', filter: ['has', 't'], layout: { 'text-field': ['get', 't'], 'text-font': F_LINIE, 'text-size': 17, 'text-offset': [0, -1.1], 'text-anchor': 'bottom', 'text-allow-overlap': true, 'text-ignore-placement': true }, paint: halo });
  }
  // schimbă harta de bază fără să piardă semnele
  setBaza(b) { this.baza = b; const s = stil(this.tema, b); s.layers.forEach(l => { if (!this.map.getLayer(l.id) || ['umbre', 'cl3'].includes(l.id)) return; if (l.layout?.visibility) this.map.setLayoutProperty(l.id, 'visibility', l.layout.visibility); ['text-color', 'text-halo-color', 'background-color'].forEach(k => { if (l.paint?.[k]) this.map.setPaintProperty(l.id, k, l.paint[k]); }); }); const h = this.tema === 'noapte' || b === 'satelit' ? ['#fff', 'rgba(8,14,18,.9)'] : ['#10171c', '#fff']; ['x-lt', 'x-zt', 'x-hid', 'x-tx', 'x-at'].forEach(l => { this.map.setPaintProperty(l, 'text-color', h[0]); this.map.setPaintProperty(l, 'text-halo-color', h[1]); }); this.map.setPaintProperty('cl3', 'fill-extrusion-color', s.layers.find(l => l.id === 'cl3').paint['fill-extrusion-color']); this.set3D(this.trei, true); }
  set3D(on, tacut) {
    const m = this.map; this.trei = on; const plin = this.baza !== 'foaie';
    if (on) { if (plin) m.setTerrain({ source: 'relief', exaggeration: 1 }); else m.setTerrain(null); m.dragRotate.enable(); m.touchZoomRotate.enableRotation(); m.touchPitch.enable(); if (!tacut) m.easeTo({ pitch: 58, zoom: Math.max(m.getZoom(), 16.6), duration: 900 }); }
    else { m.setTerrain(null); m.dragRotate.disable(); m.touchZoomRotate.disableRotation(); m.touchPitch.disable(); if (!tacut) m.easeTo({ pitch: 0, bearing: 0, duration: 700 }); }
    m.setLayoutProperty('cl3', 'visibility', on && plin ? 'visible' : 'none'); m.setLayoutProperty('umbre', 'visibility', on && this.baza === 'harta' ? 'visible' : 'none');
  }
  // biblioteca păstrează altitudinea veche dacă relieful sosește în timpul mișcării; atunci camera ajunge sub pământ
  sol() { const m = this.map, t = m.transform; if (!m.terrain) return; const e = m.terrain.getElevationForLngLatZoom(t.center, t.tileZoom); if (Math.abs(e - t.elevation) > .5) { t.elevation = e; m._update(); } }
  // câți metri are un pixel de pe ecran
  mpp() { return 40075016.686 * Math.cos(this.map.getCenter().lat * Math.PI / 180) / (512 * 2 ** this.map.getZoom()); }
  // conturul clădirii de sub un punct
  cladire(p) {
    if (this.map.getZoom() < 14.5 || this.baza === 'foaie') return null; let b = null;
    for (const f of this.map.querySourceFeatures('om', { sourceLayer: 'building' })) { const g = f.geometry, l = g.type === 'Polygon' ? [g.coordinates] : g.type === 'MultiPolygon' ? g.coordinates : []; for (const x of l) if (inauntru(p, x[0]) && (!b || x[0].length > b.pt.length)) b = { pt: x[0], h: f.properties.render_height || 5 }; }
    return b;
  }
  colturi(o) { const a = o.w / 2, b = a * o.k, u = o.u || 0; return [[-a, b], [a, b], [a, -b], [-a, -b]].map(([x, y]) => mergi(o.c, Math.hypot(x, y), Math.atan2(x, y) * 180 / Math.PI + u)); }
  // imaginile puse peste hartă (plan de evacuare, schiță)
  imagini(obj) {
    const m = this.map, l = obj.filter(o => o.f === 'i' && this.img[o.im]), sunt = new Set(l.map(o => o.id)); for (const id of [...this.poze.keys()]) if (!sunt.has(id)) { m.removeLayer('i-' + id); m.removeSource('i-' + id); this.poze.delete(id); }
    for (const o of l) { const s = 'i-' + o.id, c = this.colturi(o), k = JSON.stringify(c); if (!this.poze.has(o.id)) { m.addSource(s, { type: 'image', url: this.img[o.im], coordinates: c }); m.addLayer({ id: s, type: 'raster', source: s, paint: { 'raster-fade-duration': 0 } }, 'x-fum'); } else if (this.poze.get(o.id) !== k) m.getSource(s).setCoordinates(c); m.setPaintProperty(s, 'raster-opacity', o.o ?? .8); this.poze.set(o.id, k); }
  }
  date(id, f) { this.map.getSource('t-' + id)?.setData(FC(f)); }
  // desenează toate obiectele planului
  arata(obj, sel = this.sel) {
    this.obj = obj; this.sel = sel; if (!this.are) return; const S = [], L = [], Z = [], ks = 1 / Math.cos(46.93 * Math.PI / 180) * Math.cos(this.map.getCenter().lat * Math.PI / 180);
    this.imagini(obj); const v0 = this.vant;
    for (const o of obj) {
      const s = o.id === sel ? 1 : 0, t = eticheta(o);
      if (o.f === 's' && (o.izo || o.jos)) { // distanțele din fișa substanței
        const z = (p, c, op, d, t) => { Z.push(pol(p, { id: o.id, c, o: op, d })); if (t) Z.push(pct(p.reduce((a, q) => (q[1] > a[1] ? q : a)), { id: o.id, t })); };
        if (o.jos) { if (v0.s > 0) z(patrat(o.c, o.jos, v0.d + 180), CUL.chim, .13, 1, `Protecție sub vânt, ${metri(o.jos)}`); else z(cerc(o.c, o.jos), CUL.chim, .06, 1, `Protecție, ${metri(o.jos)}, până știi vântul`); }
        if (o.arde && o.foc) z(cerc(o.c, o.foc), CUL.foc, .05, 1, `Arde: evacuare ${metri(o.foc)}`); if (o.izo) z(cerc(o.c, o.izo), CUL.foc, .16, 0, `Izolare, ${metri(o.izo)}`);
      }
      if (o.f === 's') { const d = SEMNE[o.s]; if (!d) continue; const v = d.sh === 'veh' ? 1 : d.sh === 'text' ? 2 : 0; S.push(pct(o.c, { id: o.id, v, i: v === 2 ? '' : cheieSemn(o), t, r: o.u || 0, sel: s, s0: v === 1 ? Math.max(.34, (d.L > 6 ? 42 : 32) / (d.L * 10)) : 1, ks: 1 / ks })); }
      if (o.f === 'l') {
        const d = LINII[o.s]; if (!d || o.pt.length < 2) continue; const n = o.pt.length, a = d.sag || d.bar;
        L.push(lin(o.pt, { id: o.id, c: d.c, w: d.w + (s ? 2 : 0), d: d.dash || (o.p ? 1 : 0), t, apa: d.apa ? 1 : 0 })); if (a) L.push(pct(o.pt[n - 1], { id: o.id, i: (d.sag ? 'sag' : 'bar') + d.c, r: unghi(o.pt[n - 2], o.pt[n - 1]), q: d.w > 5 ? 1 : .78 }));
      }
      if (o.f === 'z') { const d = ZONE[o.s]; if (!d) continue; const p = zonaPct(o); Z.push(pol(p, { id: o.id, c: d.c, o: s ? .26 : .15, d: o.p ? 1 : 0, ...(d.h ? { h: 'h' + d.h + d.c } : {}) })); if (t) Z.push(pct(o.r ? mergi(o.c, o.r, 0) : o.pt.reduce((a, q) => (q[1] > a[1] ? q : a)), { id: o.id, t })); }
      if (o.f === 'b') { const c = o.i?.length ? CUL.foc : CUL.ink; Z.push(pol(o.pt, { id: o.id, c, o: s ? .34 : .2, d: 0, ...(o.i?.length ? { h: 'h1' + c } : {}) })); if (t) Z.push(pct(centru(o.pt.slice(0, -1)), { id: o.id, t })); }
    }
    this.date('semne', S); this.date('linii', L); this.date('zone', Z); this.manere();
  }
  // punctele de tras ale liniei sau zonei alese
  manere() {
    const o = this.obj.find(x => x.id === this.sel), F = []; if (this.mod !== 'nav') return;
    if (o && (o.f === 'l' || (o.f === 'z' && !o.r))) { const p = o.pt, z = o.f === 'z'; for (let i = 0; i < p.length - (z ? 0 : 1); i++) { const b = p[(i + 1) % p.length]; if (p.length < 60) F.push(pct([(p[i][0] + b[0]) / 2, (p[i][1] + b[1]) / 2], { k: 'mij', j: i })); } p.forEach((q, i) => F.push(pct(q, { k: 'vf', j: i }))); }
    if (o && o.f === 's' && SEMNE[o.s]?.sh === 'veh') { const e = mergi(o.c, Math.max(SEMNE[o.s].L * .8, 46 * this.mpp()), o.u || 0); F.push(lin([o.c, e], { c: CUL.ink }), pct(e, { k: 'vf', j: -3 })); }
    if (o && o.f === 'z' && o.r) { const e = mergi(o.c, o.r, 90); F.push(lin([o.c, e], { c: CUL.ink }), pct(o.c, { k: 'vf', j: -1 }), pct(e, { k: 'vf', j: -2 })); }
    this.date('ajutor', F);
  }
  // linia pe care o desenezi acum
  ciorna(p, o = {}) { const F = []; if (p.length > 1) F.push(lin(o.inchis && p.length > 2 ? inchis(p) : p, { c: o.c || '#e6007e' })); p.forEach((q, i) => { if (!o.liber || i === 0 || i === p.length - 1) F.push(pct(q, { k: 'vf', j: i, ...(o.t && i === p.length - 1 ? { t: o.t } : {}) })); }); this.date('ajutor', F); }
  la(pt, w = 16) { // ce este sub deget
    const q = l => this.map.queryRenderedFeatures([[pt.x - w, pt.y - w], [pt.x + w, pt.y + w]], { layers: l.filter(x => this.map.getLayer(x)) }), apr = f => f.map(x => ({ x, d: Math.hypot(...(() => { const a = this.map.project(x.geometry.type === 'Point' ? x.geometry.coordinates : this.map.unproject(pt)); return [a.x - pt.x, a.y - pt.y]; })()) })).sort((a, b) => a.d - b.d)[0]?.x;
    const ales = this.obj.find(o => o.id === this.sel), h = apr(q(['x-ap'])) || apr(q(['x-am'])); if (h && this.sel) return { h: h.properties }; const s = apr(q(['x-semn', 'x-veh', 'x-tx'])); if (s) return { id: s.properties.id }; const d = apr(q(['x-hid'])); if (d) return { hid: d.properties.j }; const l = q(['x-la', 'x-lb'])[0] || q(['x-zl', 'x-zd', 'x-zt'])[0]; if (l) return { id: l.properties.id }; const u = this.map.unproject(pt); return ales?.f === 'i' && inauntru([u.lng, u.lat], this.colturi(ales)) ? { id: ales.id } : null;
  }
  gesturi() {
    const m = this.map; let t = null; const pct2 = e => e.point || e.points?.[0];
    m.on('click', e => { if (this.taci) { this.taci = false; return; } const p = [e.lngLat.lng, e.lngLat.lat]; this.on.atinge?.(p, this.mod === 'nav' ? this.la(e.point, matchMedia('(pointer: coarse)').matches ? 18 : 8) : null, e); });
    m.on('dblclick', e => { if (this.mod === 'trage' || this.mod === 'pune') { e.preventDefault(); this.on.dublu?.(); } }); m.on('contextmenu', e => this.on.lung?.([e.lngLat.lng, e.lngLat.lat], e));
    const start = e => {
      if (e.originalEvent?.touches?.length > 1 || e.originalEvent?.button > 0) return; const pt = pct2(e), at = e.lngLat;
      if (this.mod === 'liber') { e.preventDefault(); t = { liber: 1 }; this.on.liber?.([at.lng, at.lat], 'start'); return; }
      if (this.mod !== 'nav') return; const a = this.la(pt, e.type === 'touchstart' ? 20 : 8); if (!a) return; if (e.type === 'touchstart' && !a.h && a.id !== this.sel) return;
      const o = this.obj.find(x => x.id === (a.h ? this.sel : a.id)); if (!o || (!a.h && (o.f === 'b' || (o.f !== 's' && o.id !== this.sel)))) return; e.preventDefault(); t = { a, o, p0: [at.lng, at.lat], x: pt.x, y: pt.y };
    };
    const misca = e => {
      if (!t) { if (e.type === 'mousemove') m.getCanvas().style.cursor = this.mod === 'nav' ? (this.la(e.point, 8) ? 'pointer' : '') : 'crosshair'; return; } const p = [e.lngLat.lng, e.lngLat.lat], pt = pct2(e); if (e.originalEvent?.touches?.length > 1) { sfarsit(e, true); return; }
      if (t.liber) { this.on.liber?.(p, 'misca'); return; } if (!t.pornit && Math.hypot(pt.x - t.x, pt.y - t.y) < 5) return; t.pornit = true; m.getCanvas().style.cursor = 'grabbing'; t.nou = this.mutat(t, p); this.sel = t.o.id; this.arata(this.obj.map(x => (x.id === t.o.id ? t.nou : x)), t.o.id); this.on.trage?.(t.nou);
    };
    const sfarsit = (e, anulat) => { if (!t) return; const q = t; t = null; m.getCanvas().style.cursor = ''; if (q.liber) { this.taci = true; setTimeout(() => { this.taci = false; }, 60); this.on.liber?.(null, 'gata'); return; } if (q.pornit) { this.taci = true; setTimeout(() => { this.taci = false; }, 60); if (!anulat && q.nou) this.on.mutat?.(q.nou); else this.arata(this.obj.map(x => (x.id === q.o.id ? q.o : x))); } };
    m.on('zoomend', () => { if (this.sel) this.manere(); }); m.on('mousedown', start); m.on('touchstart', start); m.on('mousemove', misca); m.on('touchmove', misca); m.on('mouseup', sfarsit); m.on('touchend', sfarsit); m.on('touchcancel', e => sfarsit(e, true)); this.dez = () => { t = null; };
  }
  mutat({ a, o, p0 }, p) {
    const dx = p[0] - p0[0], dy = p[1] - p0[1], mut = q => [q[0] + dx, q[1] + dy];
    if (a.h) { if (a.h.j === -3) return { ...o, u: Math.round(unghi(o.c, p)) }; if (a.h.j === -2) return { ...o, r: Math.max(5, Math.round(dist(o.c, p) / (dist(o.c, p) > 200 ? 10 : 1)) * (dist(o.c, p) > 200 ? 10 : 1)) }; if (a.h.j === -1) return { ...o, c: p }; const pt = [...o.pt]; if (a.h.k === 'mij') pt.splice(a.h.j + 1, 0, p); else pt[a.h.j] = p; return { ...o, pt }; }
    return { ...o, ...(o.c ? { c: mut(o.c) } : {}), ...(o.pt ? { pt: o.pt.map(mut) } : {}) };
  }
  poza(q = .9) { return new Promise(ok => { this.map.once('render', () => { this.map.getCanvas().toBlob(b => ok(b), 'image/jpeg', q); }); this.map.triggerRepaint(); }); }
  inchide() { this.ochi.disconnect(); this.ochi = null; this.map.remove(); }
}
