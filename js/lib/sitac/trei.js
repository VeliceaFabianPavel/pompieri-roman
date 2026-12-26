// Stratul 3D al hărții: mijloacele ca modele, focul și fumul, etajele care ard. Se încarcă doar când apeși 3D.
import { T, geoSemn, lumini } from '../modele.js';
import { SEMNE, CUL } from './semne.js';
import { plat, centru, dist } from './geo.js';

const calm = matchMedia('(prefers-reduced-motion: reduce)');
export async function porneste(H) {
  const map = H.map, scena = new T.Scene(), cam = new T.Camera(), masini = new T.Group(), focuri = new T.Group(); lumini(scena); scena.add(masini, focuri); let o0 = map.getCenter().toArray(), rend = null, obiecte = [], vant = { d: 0, s: 0 }, viz = true, tm = 0;
  const mat = new T.MeshLambertMaterial({ vertexColors: true }), matP = new T.MeshLambertMaterial({ vertexColors: true, transparent: true, opacity: .5 }), inelG = new T.RingGeometry(.86, 1, 40).rotateX(-Math.PI / 2), inelM = new T.MeshBasicMaterial({ color: '#ffcc2e', transparent: true, opacity: .95, side: T.DoubleSide });
  const flama = new T.ConeGeometry(.5, 1, 7, 3, true).translate(0, .5, 0), bulgare = new T.IcosahedronGeometry(1, 1), F = ['#e2330b', '#ff6a13', '#ffab1a', '#ffe27a'].map(c => new T.MeshBasicMaterial({ color: c, transparent: true, opacity: .9, side: T.DoubleSide, depthWrite: false }));
  const h = c => (map.terrain ? map.queryTerrainElevation(c) || 0 : 0), loc = (g, c, up = 0) => { const [x, y] = plat(o0, c); g.position.set(x, h(c) - h(o0) + up, -y); };
  const scara = L => Math.max(1, 30 * H.mpp() / L);
  const strat = {
    id: 'x-trei', type: 'custom', renderingMode: '3d',
    onAdd(m, gl) { rend = new T.WebGLRenderer({ canvas: m.getCanvas(), context: gl, antialias: true }); rend.autoClear = false; },
    render(gl, matrix) {
      if (!viz || !rend) return; const t = performance.now() / 1000, M = window.maplibregl.MercatorCoordinate.fromLngLat(o0, h(o0)), s = M.meterInMercatorCoordinateUnits(); animatie(t);
      cam.projectionMatrix = new T.Matrix4().fromArray(matrix).multiply(new T.Matrix4().makeTranslation(M.x, M.y, M.z).scale(new T.Vector3(s, -s, s)).multiply(new T.Matrix4().makeRotationX(Math.PI / 2))); cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert(); rend.resetState(); rend.render(scena, cam); rend.resetState();
    },
  };
  map.addLayer(strat);
  map.addSource('t-et', { type: 'geojson', data: { type: 'FeatureCollection', features: [] } }); map.addLayer({ id: 'x-et', type: 'fill-extrusion', source: 't-et', paint: { 'fill-extrusion-color': ['get', 'c'], 'fill-extrusion-base': ['get', 'b'], 'fill-extrusion-height': ['get', 'h'], 'fill-extrusion-opacity': .95 } }, 'x-trei');
  const vatra = (c, up, k, farafum) => { // focul: flăcări și fum, la mărimea k în metri
    const g = new T.Group(), fl = [], fu = []; for (let i = 0; i < 11; i++) { const m = new T.Mesh(flama, F[i % 4]), r = i ? .28 + (i % 3) * .16 : 0, a = i * 2.4; m.position.set(Math.cos(a) * r * k, 0, Math.sin(a) * r * k); m.userData = { b: (1.5 - r) * k * (.75 + (i % 4) * .1), w: k * (.62 - (i % 4) * .1), f: i * 1.7 }; fl.push(m); g.add(m); }
    if (!farafum) for (let i = 0; i < 16; i++) { const m = new T.Mesh(bulgare, new T.MeshLambertMaterial({ color: '#3a4248', transparent: true, opacity: 0, depthWrite: false })); m.userData = { f: i / 16, a: i * 2.1 }; fu.push(m); g.add(m); } loc(g, c, up); g.userData = { fl, fu, k }; focuri.add(g);
  };
  function animatie(t) {
    if (calm.matches) t = 3.3; const a = (vant.d + 180) * Math.PI / 180, vx = Math.sin(a) * vant.s, vz = -Math.cos(a) * vant.s;
    for (const g of focuri.children) { const { fl, fu, k } = g.userData; for (const m of fl) { const { b, w, f } = m.userData, n = .78 + .22 * Math.sin(t * 9 + f) * Math.sin(t * 5.3 + f * 2); m.scale.set(w * 1.6, b * n, w * 1.6); m.rotation.set(vz * .03, t * 1.3 + f, -vx * .03); } for (const m of fu) { const e = (t * .11 + m.userData.f) % 1, z = k * (.45 + e * 2.2); m.position.set(Math.cos(m.userData.a) * k * .2 + vx * e * k * .95, k * (1.1 + e * 5.6), Math.sin(m.userData.a) * k * .2 + vz * e * k * .95); m.scale.setScalar(z); m.material.opacity = .5 * Math.min(1, e * 6) * (1 - e) ** 1.2; } }
  }
  function aseaza() {
    masini.clear(); focuri.children.forEach(g => g.userData.fu.forEach(m => m.material.dispose())); focuri.clear(); if (!viz) return; const c = map.getCenter().toArray(); if (Math.hypot(...plat(o0, c)) > 3000) o0 = c; const et = [];
    for (const o of obiecte) {
      const s = o.f === 's' && SEMNE[o.s]; if (s?.sh === 'veh') { const m = new T.Mesh(geoSemn(o.s, s), o.p ? matP : mat), k = scara(s.L); loc(m, o.c); m.rotation.y = -(o.u || 0) * Math.PI / 180; m.scale.setScalar(k); masini.add(m); if (o.id === H.sel) { const i = new T.Mesh(inelG, inelM); loc(i, o.c, .25); i.scale.setScalar(s.L * k * .68); masini.add(i); } }
      if (s && ['foc', 'expl'].includes(o.s) && !o.p) { const b = H.cladire(o.c); vatra(o.c, b ? b.h : 0, Math.max(3.4, 13 * H.mpp())); }
      if (o.f === 'b') { const n = H.tema === 'noapte', c2 = centru(o.pt.slice(0, -1)), r = Math.max(...o.pt.map(p => Math.hypot(...plat(c2, p)))), k = 1 + .35 / r, pt = o.pt.map(p => [c2[0] + (p[0] - c2[0]) * k, c2[1] + (p[1] - c2[1]) * k]), arde = new Set(o.i || []); for (let e = 0; e < (o.e || 1); e++) et.push({ type: 'Feature', geometry: { type: 'Polygon', coordinates: [pt] }, properties: { c: arde.has(e) ? CUL.foc : e % 2 ? (n ? '#4a5a65' : '#e9edef') : (n ? '#40505a' : '#d5dce0'), b: e * 3, h: e * 3 + 2.9 } }); for (const e of arde) for (let i = 1; i < pt.length; i++) { const a = pt[i - 1], b = pt[i], m = dist(a, b); if (m > 4) for (let j = 0; j < Math.min(3, Math.floor(m / 4)); j++) { const q = (j + .5) / Math.min(3, Math.floor(m / 4)); vatra([a[0] + (b[0] - a[0]) * q, a[1] + (b[1] - a[1]) * q], e * 3 + 1, 1.5, true); } }
        if (arde.size) { const e = Math.max(...arde); vatra(c2, e === (o.e || 1) - 1 ? (o.e || 1) * 3 : e * 3 + 1, Math.max(3.6, Math.min(r * .5, 9))); } }
    }
    map.getSource('t-et')?.setData({ type: 'FeatureCollection', features: et }); clearInterval(tm); tm = 0; if (focuri.children.length && !calm.matches) tm = setInterval(() => { if (!document.hidden) map.triggerRepaint(); }, 60); map.triggerRepaint();
  }
  const zoom = () => aseaza(); let rt = 0; const relief = e => { if (e.sourceId === 'relief' && e.tile) { clearTimeout(rt); rt = setTimeout(aseaza, 250); } }; map.on('zoomend', zoom); map.on('data', relief);
  return {
    arata(ob, v) { obiecte = ob; vant = v || vant; if (viz) aseaza(); },
    vizibil(on) { viz = on; map.setPaintProperty('x-veh', 'icon-opacity', on ? 0 : 1); map.setLayoutProperty('x-et', 'visibility', on ? 'visible' : 'none'); aseaza(); },
    opreste() { clearInterval(tm); clearTimeout(rt); viz = false; map.off('zoomend', zoom); map.off('data', relief); },
  };
}
