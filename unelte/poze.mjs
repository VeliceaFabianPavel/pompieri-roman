// Face pozele din modelele 3D: materialele în img/obiecte, uneltele și mașinile atelierului în img/atelier. Se rulează doar când schimbi un model:
//   node unelte/poze.mjs [id,id]
// Are nevoie de Playwright cu Chromium (npm i -g playwright, NODE_PATH=$(npm root -g)).
import { createServer } from 'node:http';
import { createRequire } from 'node:module';
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';
const R = fileURLToPath(new URL('..', import.meta.url)), { chromium } = createRequire(import.meta.url)('playwright'), TIP = { '.js': 'text/javascript', '.html': 'text/html', '.json': 'application/json' };
const srv = createServer(async (q, r) => { try { const p = normalize(decodeURIComponent(new URL(q.url, 'http://x').pathname)); if (p === '/') { r.setHeader('content-type', 'text/html'); return r.end('<!doctype html>'); } const b = await readFile(join(R, p)); r.setHeader('content-type', TIP[extname(p)] || 'application/octet-stream'); r.end(b); } catch { r.statusCode = 404; r.end(); } });
await new Promise(ok => srv.listen(0, '127.0.0.1', ok));

// unghiul din care se recunoaște cel mai ușor fiecare obiect: [rotire, înclinare, răsucire]
const VEDERI = { chei: [.5, .1, -.75], abc: [.2, .8], tevC: [.5, .3, .35], hal: [.35, .75, .5], can: [.3, .5, .6], lop: [.35, .7, .55], bat: [.35, .7, .55], scf: [.7, .15, -.7], targ: [.5, .55, .3], tub: [.7, .35], cent: [.35, .7], arac: [2.5, .15], sadac: [.45, .28], vpp: [.55, .2], tic: [.6, .15], scara: [.75, .12], col: [2.6, .35], hid: [.35, .18], turbo: [.7, .25], dep: [.55, .32, .25], foa: [.55, .32, .25], mfl: [.45, .3], p6: [.4, .12], g5: [.4, .12], rad: [.4, .1], gaz: [.35, .15], lan: [.5, .12], proi: [.45, .15], perne: [.35, .4], targa: [.5, .3], tgs: [.6, .25], dist: [.55, .4], elec: [.4, .45] };
const doar = process.argv[2]?.split(',');
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const p = await b.newPage(); p.on('pageerror', e => { console.error(e.stack); process.exitCode = 1; }); await p.goto(`http://127.0.0.1:${srv.address().port}/`);
const [L, LA, LS] = await p.evaluate(async () => { const m = await import('/js/content/materiale.js'), a = await import('/unelte/modele-atelier.js'); return [[...m.MATERIALE, ...m.ACCESORII].map(x => x.id).concat('altul'), Object.keys(a.MICI).map(x => 'a-' + x).concat('a-foa', 'a-dep', 'a-cil'), a.SCENE]; });
await mkdir(join(R, 'img/obiecte'), { recursive: true }); await mkdir(join(R, 'img/atelier'), { recursive: true }); let kb = 0; const TOT = doar || [...L, ...LA, ...LS];
for (const id of TOT) {
  const url = LS.includes(id) ? await p.evaluate(async id => (await import('/unelte/modele-atelier.js')).scena(id), id) : await p.evaluate(async ([id, [az = .55, inc = .32, rol = 0]]) => {
    const { model } = await import('/js/lib/modele3d.js'), { T, studio, material } = await import('/js/lib/forme.js'), W = 1200, H = 900, S = window.S ||= (() => { const r = new T.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }); r.setSize(W, H, false); r.toneMapping = T.NeutralToneMapping; r.toneMappingExposure = 1.04; r.shadowMap.enabled = true; r.shadowMap.type = T.PCFSoftShadowMap; return { r, env: studio(r) }; })();
    const s = new T.Scene(), g = new T.Group(); s.environment = S.env; s.environmentIntensity = .66; s.add(g, new T.HemisphereLight('#fff', '#98a2a9', .55)); const at = id.startsWith('a-'), cod = at ? id.slice(2) : id, mic = at && (await import('/unelte/modele-atelier.js')).MICI[cod], M = mic ? { parti: [] } : model(cod), m = material(), cadru = mic?.[2] || (() => true), [LX, LY] = at ? [240, 180] : [400, 300]; if (mic) { g.add(mic[0]()); [az, inc, rol = 0] = mic[1]; } if (at) s.environmentIntensity = .8;
    for (const x of M.parti) { const f = (c, la) => { if (!c.p.length) return; const o = new T.Mesh(c.geo(), m); o.castShadow = o.receiveShadow = true; la.add(o); }; f(x.c, g); for (const q of x.mob) { const k = new T.Group(); k.position.set(...q.pivot); if (q.rot) k.rotation.set(...q.rot); f(q.c, k); g.add(k); } }
    g.updateMatrixWorld(true); const V = []; g.traverse(o => { if (!o.isMesh) return; const a = o.geometry.attributes.position; for (let i = 0; i < a.count; i += 2) { const v = new T.Vector3().fromBufferAttribute(a, i).applyMatrix4(o.matrixWorld); if (cadru(v)) V.push(v); } });
    const B = new T.Box3().setFromPoints(V), t = B.getCenter(new T.Vector3()), R0 = B.getSize(new T.Vector3()).length() / 2, c = new T.PerspectiveCamera(20, W / H, .01, 200), u = new T.Vector3(), dr = new T.Vector3(), sus = new T.Vector3(); let d = R0 / Math.sin(10 * Math.PI / 180);
    for (let k = 0; k < 7; k++) { c.position.set(t.x + Math.sin(az) * Math.cos(inc) * d, t.y + Math.sin(inc) * d, t.z + Math.cos(az) * Math.cos(inc) * d); c.lookAt(t); c.rotateZ(rol); c.updateMatrixWorld(); let x0 = 9, x1 = -9, y0 = 9, y1 = -9; for (const v of V) { u.copy(v).project(c); x0 = Math.min(x0, u.x); x1 = Math.max(x1, u.x); y0 = Math.min(y0, u.y); y1 = Math.max(y1, u.y); } const h = Math.tan(10 * Math.PI / 180) * d; c.matrixWorld.extractBasis(dr, sus, u); t.addScaledVector(dr, (x0 + x1) / 2 * h * W / H).addScaledVector(sus, (y0 + y1) / 2 * h); d *= Math.max(x1 - x0, y1 - y0) / 2 / .9; }
    const so = new T.DirectionalLight('#fff7ea', 2.1); so.position.set(t.x + Math.sin(az - .75) * R0 * 3, t.y + R0 * 4, t.z + Math.cos(az - .75) * R0 * 3); so.target.position.copy(t); so.castShadow = true; Object.assign(so.shadow.camera, { left: -R0 * 1.4, right: R0 * 1.4, top: R0 * 1.4, bottom: -R0 * 1.4, near: .01, far: R0 * 12 }); so.shadow.mapSize.set(2048, 2048); so.shadow.bias = -.0006; so.shadow.normalBias = R0 * .005; so.shadow.radius = 6; s.add(so, so.target);
    if (!rol && !mic?.[2]) { const f = new T.Mesh(new T.CircleGeometry(R0 * 8, 40), new T.ShadowMaterial({ opacity: .22 })); f.rotation.x = -Math.PI / 2; f.position.y = Math.min(0, B.min.y) - .001; f.receiveShadow = true; s.add(f); }
    S.r.render(s, c); const o = document.createElement('canvas'); o.width = LX; o.height = LY; const x = o.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(S.r.domElement, 0, 0, LX, LY); s.traverse(q => { q.geometry?.dispose(); }); m.dispose(); return o.toDataURL('image/webp', .84);
  }, [id, VEDERI[id] || []]);
  const d = Buffer.from(url.split(',')[1], 'base64'); kb += d.length / 1024; await writeFile(LS.includes(id) || id.startsWith('a-') ? join(R, 'img/atelier', id.replace(/^a-/, '') + '.webp') : join(R, 'img/obiecte', id + '.webp'), d);
}
await b.close(); srv.close(); console.log(`${TOT.length} poze, ${Math.round(kb)} KB`);
