// Corpuri 3D construite din cod, pentru unelte, autospecială și atelier: cutii cu muchii rotunjite, piese strunjite, țevi, plăci decupate.
// Unitatea este metrul, y în sus. Culoarea, metalul și asprimea stau pe vârfuri, deci o piesă întreagă se desenează dintr-o singură mișcare.
import * as T from '../../vendor/three.module.min.js';
export { T };
const PI = Math.PI;

// culoare, cât de metalic, cât de mat
export const MAT = {
  rosu: ['#c5131c', 0, .38], rosu2: ['#8f0f16', 0, .5], alb: ['#eef1f2', 0, .45], alb2: ['#d5dbdf', 0, .6], gri: ['#8f9aa2', .1, .55], gri2: ['#56636c', .1, .6], negru: ['#1b2024', 0, .55], mat: ['#262b2f', 0, .9], cauciuc: ['#1f2224', 0, .95],
  galben: ['#f2c01a', 0, .45], portocaliu: ['#ee6a10', 0, .45], albastru: ['#1a57b4', 0, .45], verde: ['#15824b', 0, .5], lemn: ['#b88850', 0, .8], lemn2: ['#8d6236', 0, .85], crem: ['#e4dcc8', 0, .85], textil: ['#2d3338', 0, .95], bej: ['#cdbb95', 0, .9],
  otel: ['#a9b2b8', .85, .4], alu: ['#c3cad0', .8, .46], crom: ['#e2e7ea', 1, .16], alama: ['#c89c4c', .95, .34], cupru: ['#b0693f', .95, .36], fonta: ['#444c52', .5, .62], galvan: ['#b7c0c6', .6, .6], sticla: ['#16232b', .1, .1], geam: ['#5f7f90', .1, .08], lumina: ['#fff6d8', 0, .3], beton: ['#a7a9a6', 0, .95], piele: ['#d8a988', 0, .7],
};
const mL = new T.Matrix4(), q0 = new T.Quaternion(), e0 = new T.Euler(), p0 = new T.Vector3(), s1 = new T.Vector3(1, 1, 1), v0 = new T.Vector3(), nM = new T.Matrix3(), c0 = new T.Color();
const V = a => (a.isVector3 ? a : new T.Vector3(...a));

// normale netede doar între fețele apropiate ca înclinare; muchiile rămân vii
function netezeste(g, prag = .8) {
  const p = g.attributes.position.array, n = g.attributes.normal.array, H = new Map(), out = new Float32Array(n.length);
  for (let i = 0; i < p.length; i += 3) { const k = `${Math.round(p[i] * 1e4)},${Math.round(p[i + 1] * 1e4)},${Math.round(p[i + 2] * 1e4)}`; (H.get(k) || H.set(k, []).get(k)).push(i); }
  for (const l of H.values()) for (const i of l) { let x = 0, y = 0, z = 0; for (const j of l) if (n[i] * n[j] + n[i + 1] * n[j + 1] + n[i + 2] * n[j + 2] > prag) { x += n[j]; y += n[j + 1]; z += n[j + 2]; } const L = Math.hypot(x, y, z) || 1; out[i] = x / L; out[i + 1] = y / L; out[i + 2] = z / L; }
  g.attributes.normal.array.set(out); return g;
}
function cutieR(w, h, l, r) {
  r = Math.min(r, w / 2, h / 2, l / 2); if (r < 1e-4) return new T.BoxGeometry(w, h, l); const n = r > .035 ? 5 : 3, g = new T.BoxGeometry(1, 1, 1, n, n, n).toNonIndexed(), p = g.attributes.position.array, N = g.attributes.normal.array, H = [w / 2 - r, h / 2 - r, l / 2 - r], hs = .5 / n;
  for (let i = 0; i < p.length; i += 3) { const d = [0, 1, 2].map(k => p[i + k] - Math.sign(p[i + k]) * hs), L = Math.hypot(...d); for (let k = 0; k < 3; k++) { p[i + k] = H[k] * Math.sign(p[i + k]) + d[k] / L * r; N[i + k] = d[k] / L; } }
  return g;
}
// puncte dese de-a lungul unei curbe: 'curb' trece lin prin toate, altfel linie frântă cu colțuri rotunjite
export function traseu(pts, { colt = 0, des = 7, inchis = false } = {}) {
  const P = pts.map(V); if (!colt) { const c = new T.CatmullRomCurve3(P, inchis, 'centripetal'); return c.getPoints((P.length - (inchis ? 0 : 1)) * des); }
  const o = [P[0]]; for (let i = 1; i < P.length - 1; i++) { const a = P[i - 1], b = P[i], c = P[i + 1], r = Math.min(colt, a.distanceTo(b) * .48, b.distanceTo(c) * .48), u = b.clone().lerp(a, r / a.distanceTo(b)), w = b.clone().lerp(c, r / b.distanceTo(c)); for (let k = 0; k <= 6; k++) { const t = k / 6; o.push(u.clone().multiplyScalar((1 - t) ** 2).addScaledVector(b, 2 * t * (1 - t)).addScaledVector(w, t * t)); } } o.push(P[P.length - 1]); return o;
}

export class Corp {
  constructor() { this.p = []; this.n = []; this.c = []; this.m = []; this.st = [new T.Matrix4()]; }
  // tot ce adaugă f este mutat, rotit și scalat împreună; s poate fi [-1, 1, 1] pentru oglindă
  la(poz, rot, f, s = 1) { const S = Array.isArray(s) ? s : [s, s, s], M = new T.Matrix4().compose(V(poz), new T.Quaternion().setFromEuler(new T.Euler(...(rot || [0, 0, 0]))), new T.Vector3(...S)); this.st.push(this.st.at(-1).clone().multiply(M)); f(this); this.st.pop(); return this; }
  pune(g, mat, x = 0, y = 0, z = 0, rot = null) {
    const q = g.index ? g.toNonIndexed() : g; if (!q.attributes.normal) q.computeVertexNormals(); mL.compose(p0.set(x, y, z), rot ? q0.setFromEuler(e0.set(...rot)) : q0.identity(), s1).premultiply(this.st.at(-1)); nM.getNormalMatrix(mL); const inv = mL.determinant() < 0, a = q.attributes.position.array, b = q.attributes.normal.array, [col, me, as] = MAT[mat] || [mat, 0, .5]; c0.set(col);
    for (let i = 0; i < a.length; i += 9) for (const k of inv ? [0, 6, 3] : [0, 3, 6]) { v0.set(a[i + k], a[i + k + 1], a[i + k + 2]).applyMatrix4(mL); this.p.push(v0.x, v0.y, v0.z); v0.set(b[i + k], b[i + k + 1], b[i + k + 2]).applyMatrix3(nM).normalize(); this.n.push(v0.x, v0.y, v0.z); this.c.push(c0.r, c0.g, c0.b); this.m.push(me, as); }
    return this;
  }
  // cutie centrată în (x, y, z)
  cutie(w, h, l, x, y, z, mat, r = Math.min(.012, Math.min(w, h, l) * .16), rot) { return this.pune(cutieR(w, h, l, r), mat, x, y, z, rot); }
  // piesă strunjită în jurul unei axe; pr = [rază, înălțime, material de aici încolo?]
  strung(pr, x, y, z, mat, axa = 'y', n = 28) {
    const S = pr.slice(1).map((b, i) => { const a = pr[i], dr = b[0] - a[0], dh = b[1] - a[1], L = Math.hypot(dr, dh) || 1; return [dh / L, -dr / L]; }), ap = (i, j) => (S[j] && S[i][0] * S[j][0] + S[i][1] * S[j][1] > .8 ? [S[i][0] + S[j][0], S[i][1] + S[j][1]] : S[i]), rot = axa === 'x' ? [0, 0, -PI / 2] : axa === 'z' ? [PI / 2, 0, 0] : null; let m = mat, p = [], N = []; const gata = () => { if (!p.length) return; const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); this.pune(g, m, x, y, z, rot); p = []; N = []; };
    for (let i = 0; i < S.length; i++) {
      if (pr[i][2] && pr[i][2] !== m) { gata(); m = pr[i][2]; } const [ra, ha] = pr[i], [rb, hb] = pr[i + 1]; if (Math.abs(ra - rb) + Math.abs(ha - hb) < 1e-6) continue; const na = ap(i, i - 1), nb = ap(i, i + 1);
      for (let j = 0; j < n; j++) { const t = j / n * 2 * PI, u = (j + 1) / n * 2 * PI, A = [Math.sin(t), Math.cos(t)], B = [Math.sin(u), Math.cos(u)], w = (r, h, k, no) => { p.push(r * k[0], h, r * k[1]); N.push(no[0] * k[0], no[1], no[0] * k[1]); }; if (ra > 1e-6) { w(ra, ha, A, na); w(ra, ha, B, na); w(rb, hb, B, nb); } if (rb > 1e-6) { w(ra, ha, A, na); w(rb, hb, B, nb); w(rb, hb, A, nb); } }
    } gata(); return this;
  }
  // cilindru centrat, cu muchiile teșite
  cil(r, h, x, y, z, mat, axa = 'y', r2 = r, n = 24) { const t = Math.min(.004, r * .22, h * .3); return this.strung([[0, -h / 2], [Math.max(r - t, 0), -h / 2], [r, -h / 2 + t], [r2, h / 2 - t], [Math.max(r2 - t, 0), h / 2], [0, h / 2]], x, y, z, mat, axa, n); }
  // bară rotundă între două puncte
  bara(a, b, r, mat, n = 12) { const A = V(a), B = V(b), d = B.clone().sub(A), L = d.length(), e = new T.Euler().setFromQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), d.normalize())), c = A.add(B).multiplyScalar(.5); return this.la(c.toArray(), [e.x, e.y, e.z], () => this.cil(r, L, 0, 0, 0, mat, 'y', r, n)); }
  // țeavă sau furtun pe un traseu; r poate fi și funcție de poziție (0…1); plat = turtit
  teava(pts, r, mat, { colt = 0, des = 7, n = 10, inchis = false, plat = 1, lat = 1, u0 = null } = {}) {
    const P = traseu(pts, { colt, des, inchis }), F = typeof r === 'function' ? r : () => r, p = [], N = [], tg = P.map((_, i) => P[Math.min(i + 1, P.length - 1)].clone().sub(P[Math.max(0, i - 1)]).normalize()); if (inchis) { tg[0] = P[1].clone().sub(P[P.length - 2]).normalize(); tg[P.length - 1] = tg[0].clone(); } let u = u0 ? V(u0).clone() : Math.abs(tg[0].y) < .9 ? new T.Vector3(0, 1, 0) : new T.Vector3(1, 0, 0); const I = P.map((q, i) => { u = u.clone().addScaledVector(tg[i], -u.dot(tg[i])).normalize(); const w = tg[i].clone().cross(u), R = F(i / (P.length - 1)); return Array.from({ length: n + 1 }, (_, k) => { const t = k / n * 2 * PI, a = Math.cos(t), b = Math.sin(t); return [q.clone().addScaledVector(u, a * R * plat).addScaledVector(w, b * R * lat), u.clone().multiplyScalar(a * lat).addScaledVector(w, b * plat).normalize()]; }); }), pu = ([a, b]) => { p.push(a.x, a.y, a.z); N.push(b.x, b.y, b.z); };
    for (let i = 0; i < I.length - 1; i++) for (let k = 0; k < n; k++) { const a = I[i][k], b = I[i][k + 1], c = I[i + 1][k + 1], d = I[i + 1][k]; pu(a); pu(b); pu(c); pu(a); pu(c); pu(d); }
    if (!inchis) for (const [i, s] of [[0, -1], [I.length - 1, 1]]) for (let k = 0; k < n; k++) { const no = tg[i].clone().multiplyScalar(s), a = I[i][k][0], b = I[i][k + 1][0]; pu([P[i], no]); pu([s > 0 ? a : b, no]); pu([s > 0 ? b : a, no]); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); return this.pune(g, mat);
  }
  // placă decupată: contur [x, y] întins pe grosimea g de-a lungul lui z, centrată
  placa(pts, g, x, y, z, mat, { rot, b = Math.min(.003, g * .2), gauri = [], neted = .8 } = {}) { const f = a => (a.isShape ? a : new T.Shape(a.map(([u, w]) => new T.Vector2(u, w)))), s = f(pts); gauri.forEach(h => s.holes.push(f(h))); const e = new T.ExtrudeGeometry(s, { depth: Math.max(g - 2 * b, 1e-4), bevelEnabled: b > 0, bevelThickness: b, bevelSize: b, bevelOffset: -b, bevelSegments: 1, curveSegments: 14 }); e.translate(0, 0, -g / 2 + b); return this.pune(netezeste(e.index ? e.toNonIndexed() : e, neted), mat, x, y, z, rot); }
  sfera(r, x, y, z, mat, s = [1, 1, 1], n = 22) { return this.pune(new T.SphereGeometry(r, n, Math.ceil(n * .7)).scale(...s), mat, x, y, z); }
  tor(R, r, x, y, z, mat, axa = 'z', arc = 2 * PI, rot0 = 0, n = 32) { const g = new T.TorusGeometry(R, r, 9, n, arc); g.rotateZ(rot0); return this.pune(g, mat, x, y, z, axa === 'y' ? [PI / 2, 0, 0] : axa === 'x' ? [0, PI / 2, 0] : null); }
  geo() { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(this.n, 3)); g.setAttribute('color', new T.Float32BufferAttribute(this.c, 3)); g.setAttribute('mr', new T.Float32BufferAttribute(this.m, 2)); return g; }
  mesh(o) { const m = new T.Mesh(this.geo(), material(o)); m.castShadow = m.receiveShadow = true; return m; }
}

// un singur material pentru toate: citește metalul și asprimea de pe vârfuri
export function material(o = {}) {
  const m = new T.MeshStandardMaterial({ vertexColors: true, ...o });
  m.onBeforeCompile = s => { s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 mr; varying vec2 vMr;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvMr = mr;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vMr;').replace('#include <roughnessmap_fragment>', 'float roughnessFactor = vMr.y;').replace('#include <metalnessmap_fragment>', 'float metalnessFactor = vMr.x;'); };
  m.customProgramCacheKey = () => 'mr'; return m;
}
// lumina de atelier: panouri albe în jur, ca metalul să aibă ce reflecta
export function studio(r) {
  const s = new T.Scene(); s.background = new T.Color(.42, .45, .48); const p = (w, h, x, y, z, i) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(i, i, i), side: T.DoubleSide, toneMapped: false })); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m); };
  p(9, 9, 0, 8, 0, 3.4); p(5, 7, -8, 3, 3, 3); p(4, 7, 8, 2.5, 2, 1.7); p(7, 4, 0, 3, 9, 1.5); p(7, 4, 0, 2.5, -9, 1.8); p(16, 16, 0, -7, 0, .24);
  const g = new T.PMREMGenerator(r), t = g.fromScene(s, .035).texture; g.dispose(); s.traverse(x => { x.geometry?.dispose(); x.material?.dispose(); }); return t;
}

// lumina de studio pentru mașini: aceeași pentru pagină și pentru joc
export function lumineaza(pl, raza = 6) {
  pl.r.toneMapping = T.NeutralToneMapping; pl.r.toneMappingExposure = 1.05; pl.scena.environment = pl.studio ||= studio(pl.r); pl.scena.environmentIntensity = .7; pl.hemi.intensity = .6; pl.soare.intensity = 1.9; pl.contra.intensity = .35;
  pl.soare.castShadow = true; Object.assign(pl.soare.shadow.camera, { left: -raza, right: raza, top: raza, bottom: -raza, near: .1, far: 70 }); pl.soare.shadow.mapSize.set(2048, 2048); pl.soare.shadow.bias = -.0005; pl.soare.shadow.normalBias = .02; pl.soare.shadow.radius = 4;
  const p = new T.Mesh(new T.CircleGeometry(24, 48), new T.ShadowMaterial({ opacity: .26 })); p.rotation.x = -PI / 2; p.receiveShadow = true; pl.scena.add(p);
}

/* ---------- piese care se repetă ---------- */
// racord Storz cu fața spre +z, în origine; R = raza exterioară: C .049, B .063, A .091
export function storz(P, R, poz, rot, mat = 'alu') { return P.la(poz, rot, () => { const L = R * .95; P.strung([[R * .56, -L], [R * .74, -L], [R * .74, -L * .62], [R * .97, -L * .52], [R, -L * .46], [R, -.004], [R - .004, 0], [R * .66, 0], [R * .66, -.012, 'cauciuc'], [R * .54, -.012], [R * .54, -L * .8, 'mat'], [0, -L * .8]], 0, 0, 0, mat, 'z', 32); for (const a of [0, PI]) P.la([0, 0, 0], [0, 0, a], () => { P.cutie(R * .5, R * .2, .02, 0, R * .84, .008, mat, .003); P.cutie(R * .3, R * .16, L * .4, 0, R * .98, -L * .26, mat, .004); }); }); }
export const RC = .049, RB = .063, RA = .091;
export function volan(P, r, poz, rot, mat = 'rosu', brate = 4) { return P.la(poz, rot, () => { P.tor(r, r * .15, 0, 0, 0, mat, 'y', 2 * PI, 0, 28); for (let i = 0; i < brate; i++) P.cutie(r * .2, r * .14, r * .98, Math.sin(i / brate * 2 * PI) * r * .5, 0, Math.cos(i / brate * 2 * PI) * r * .5, mat, r * .05, [0, i / brate * 2 * PI, 0]); P.cil(r * .24, r * .34, 0, 0, 0, mat); P.cil(r * .11, r * .5, 0, r * .05, 0, 'otel'); }); }
// manometru cu fața spre +z; k = poziția acului (0…1), v = zonă colorată [de la, până la, culoare]
export function cadran(P, r, poz, rot, { k = .7, zone = [], cadru = 'negru' } = {}) { return P.la(poz, rot, () => { P.strung([[0, -r * .55], [r * .9, -r * .55], [r, -r * .45], [r, r * .06], [r * .93, r * .1], [r * .88, 0]], 0, 0, 0, cadru, 'z', 28); P.cil(r * .9, r * .02, 0, 0, 0, 'alb', 'z', r * .9, 28); const A = q => PI * 1.25 - q * PI * 1.5; for (const [a, b, m] of zone) for (let i = 0; i < 6; i++) { const u = A(a + (b - a) * (i + .5) / 6); P.cutie(r * .14, r * 1.18 * (b - a) * .85, r * .03, Math.cos(u) * r * .72, Math.sin(u) * r * .72, r * .012, m, 0, [0, 0, u]); } for (let i = 0; i <= 10; i++) { const u = A(i / 10); P.cutie(r * .16, r * .035, r * .03, Math.cos(u) * r * .78, Math.sin(u) * r * .78, r * .022, 'negru', 0, [0, 0, u]); } const u = A(k); P.cutie(r * .78, r * .07, r * .03, Math.cos(u) * r * .27, Math.sin(u) * r * .27, r * .04, 'rosu', 0, [0, 0, u]); P.cil(r * .09, r * .06, 0, 0, r * .04, 'negru', 'z'); }); }
export function roata(P, r, w, x, y, z, { jenti = 'galvan', axa = 'x', nervuri = 0 } = {}) { P.strung([[r * .5, -w / 2], [r * .9, -w / 2], [r, -w * .34], [r, w * .34], [r * .9, w / 2], [r * .5, w / 2]], x, y, z, 'cauciuc', axa, 34); P.strung([[0, -w * .36], [r * .5, -w * .36], [r * .56, -w * .44], [r * .56, w * .44], [r * .5, w * .36], [r * .2, w * .3], [r * .17, w * .5], [0, w * .5]], x, y, z, jenti, axa, 30); for (let i = 0; i < nervuri; i++) { const a = i / nervuri * 2 * PI, d = axa === 'x' ? [x, y + Math.cos(a) * r, z + Math.sin(a) * r] : [x + Math.sin(a) * r, y + Math.cos(a) * r, z]; P.cutie(axa === 'x' ? w * .8 : r * .1, r * .05, axa === 'x' ? r * .1 : w * .8, ...d, 'cauciuc', .002, axa === 'x' ? [a, 0, 0] : [0, 0, -a]); } return P; }
// rolă de furtun culcată sau în picioare, cu racord la mijloc
export function rola(P, R, w, poz, rot, mat = 'crem', rc = RC, d2 = 'rosu') { return P.la(poz, rot, () => { const s = [[.03, -w / 2]], n = Math.round((R - .035) / .011); for (let i = 0; i < n; i++) { const r = .035 + i * .011; s.push([r + .002, -w / 2], [r + .0055, -w / 2 + .003], [r + .009, -w / 2]); } s.push([R, -w / 2 + .006], [R, w / 2 - .006]); for (let i = n - 1; i >= 0; i--) { const r = .035 + i * .011; s.push([r + .009, w / 2], [r + .0055, w / 2 - .003], [r + .002, w / 2]); } s.push([.03, w / 2]); P.strung(s, 0, 0, 0, mat, 'z', 40); if (d2) P.strung([[R + .0008, -w * .1], [R + .0008, w * .1]], 0, 0, 0, d2, 'z', 40); storz(P, rc * .8, [R * .72, 0, w / 2 + .03], [0, 0, .4]); storz(P, rc * .8, [0, R + .05, 0], [-PI / 2, 0, 0]); }); }
