// Modele 3D simple, făcute din cod: fiecare vehicul este o singură geometrie cu culori pe vârfuri.
// Unitatea este metrul, y în sus, fața spre -z, solul la y = 0.
import * as T from '../../vendor/three.module.min.js';
export { T };

export const VOPSEA = { rosu: '#c4161f', rosu2: '#9c1118', alb: '#f3f5f6', gri: '#9aa6ae', gri2: '#5d6a73', negru: '#1a2024', sticla: '#22323d', cauciuc: '#23282b', galben: '#f2c230', albastru: '#1457b8', bleu: '#2f86ff', verde: '#0d8a50', portocaliu: '#e8720c', lemn: '#a9743c', inox: '#c9d1d6', bej: '#d9cdb8' };
const c0 = new T.Color(), M = new T.Matrix4(), E = new T.Euler(), Q = new T.Quaternion(), U = new T.Vector3(1, 1, 1);

export class Piese {
  constructor() { this.p = []; this.n = []; this.c = []; }
  pune(g, col, x = 0, y = 0, z = 0, r = [0, 0, 0]) {
    const q = g.index ? g.toNonIndexed() : g; M.compose(new T.Vector3(x, y, z), Q.setFromEuler(E.set(...r)), U); q.applyMatrix4(M); if (!q.attributes.normal) q.computeVertexNormals();
    c0.set(VOPSEA[col] || col); const a = q.attributes.position.array; for (let i = 0; i < a.length; i++) { this.p.push(a[i]); this.n.push(q.attributes.normal.array[i]); } for (let i = 0; i < a.length / 3; i++) this.c.push(c0.r, c0.g, c0.b); return this;
  }
  // cutie: lățime, înălțime, lungime; y este baza
  cutie(w, h, l, x, y, z, col, r) { return this.pune(new T.BoxGeometry(w, h, l), col, x, y + h / 2, z, r); }
  cil(r, h, x, y, z, col, axa = 'x', s = 18, r2 = r) { return this.pune(new T.CylinderGeometry(r2, r, h, s), col, x, y, z, axa === 'x' ? [0, 0, Math.PI / 2] : axa === 'z' ? [Math.PI / 2, 0, 0] : [0, 0, 0]); }
  sfera(r, x, y, z, col, s = 14) { return this.pune(new T.SphereGeometry(r, s, Math.ceil(s * .7)), col, x, y, z); }
  // profil văzut din lateral: puncte [z, y], întins pe lățimea w
  profil(pt, w, x, col) { const s = new T.Shape(pt.map(([z, y]) => new T.Vector2(-z, y))), g = new T.ExtrudeGeometry(s, { depth: w, bevelEnabled: false }); g.translate(0, 0, -w / 2); return this.pune(g, col, x, 0, 0, [0, Math.PI / 2, 0]); }
  geo() { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(this.n, 3)); g.setAttribute('color', new T.Float32BufferAttribute(this.c, 3)); return g; }
  mesh(o = {}) { return new T.Mesh(this.geo(), new T.MeshLambertMaterial({ vertexColors: true, ...o })); }
}

export function roti(P, zs, W, r = .5, dubla = []) { for (const z of zs) for (const s of [-1, 1]) { const l = dubla.includes(z) ? .5 : .28, x = s * (W / 2 - l / 2 - .02); P.cil(r, l, x, r, z, 'cauciuc', 'x', 22); P.cil(r * .56, l + .02, x, r, z, 'gri', 'x', 16); P.cil(r * .2, l + .05, x, r, z, 'gri2', 'x', 10); } }
const girofar = (P, W, y, z, w = W * .72) => { P.cutie(w, .07, .3, 0, y, z, 'negru'); P.cutie(w * .36, .15, .27, -w * .31, y + .07, z, 'bleu'); P.cutie(w * .36, .15, .27, w * .31, y + .07, z, 'bleu'); };
// cabină de camion: fața la z0, adâncimea a
export function cabina(P, W, z0, a, h0, h1, col, jos = col) {
  P.profil([[z0 + a, h0], [z0 + .04, h0], [z0, h0 + .5], [z0 + .06, h0 + 1.05], [z0 + .3, h1 - .12], [z0 + .48, h1], [z0 + a, h1]], W - .1, 0, col); P.cutie(W - .06, .34, .22, 0, h0 - .1, z0 + .08, jos === col ? 'gri2' : jos);
  P.profil([[z0 + .03, h0 + 1.1], [z0 + .24, h1 - .2], [z0 + .3, h1 - .2], [z0 + .1, h0 + 1.1]], W - .34, 0, 'sticla');
  const lat = [[z0 + .3, h0 + 1.08], [z0 + .48, h1 - .22], [z0 + Math.min(a - .12, 1.25), h1 - .22], [z0 + Math.min(a - .12, 1.25), h0 + 1.08]]; P.profil(lat, W - .07, 0, 'sticla'); if (a > 2) P.profil([[z0 + 1.42, h0 + 1.08], [z0 + 1.42, h1 - .22], [z0 + a - .14, h1 - .22], [z0 + a - .14, h0 + 1.08]], W - .07, 0, 'sticla');
  for (const s of [-1, 1]) { P.cutie(.3, .16, .06, s * (W / 2 - .3), h0 + .12, z0 - .01, 'alb'); P.cutie(.1, .42, .16, s * (W / 2 + .1), h0 + 1.2, z0 + .3, 'negru'); }
}
export function autospeciala(P, { L, W = 2.5, H = 3.1, axe = 2, tip = 'at' }) {
  const f = -L / 2, s = L / 2, a = tip === 'at10' ? 2.2 : tip === 'cont' ? 1.9 : 2.75, h0 = .62; P.cutie(W * .42, .26, L - .5, 0, .55, .1, 'negru'); cabina(P, W, f, a, h0, 2.78, 'rosu'); girofar(P, W, 2.78, f + .85);
  const c = f + a + .12, l = s - c; const rz = axe === 3 ? [f + 1.35, s - 2.75, s - 1.4] : [f + 1.3, s - 1.75]; roti(P, rz, W, .5, rz.slice(1));
  if (tip === 'scara') { P.cutie(W - .06, .5, l, 0, .86, c + l / 2, 'rosu'); for (const x of [-1, 1]) for (let k = 0; k < 3; k++) P.cutie(.03, .36, l / 3 - .16, x * (W / 2 - .02), .93, c + l * (k + .5) / 3, 'inox'); P.cil(.62, .5, 0, 1.6, s - 2, 'gri2', 'y'); const n = 12, zl = s - .2 - (f + .3); for (const x of [-.52, .52]) { P.cutie(.09, .5, zl, x, 2.86 - .5, (f + .3 + s - .2) / 2, 'inox'); } for (let i = 0; i <= n; i++) P.cutie(1.04, .07, .07, 0, 2.55, f + .45 + i * (zl - .3) / n, 'gri'); P.cutie(1.5, .95, .7, 0, 1.5, f - .28, 'gri2'); return; }
  if (tip === 'cont') { P.cutie(W, 2.2, l, 0, .9, c + l / 2, 'rosu2'); for (let i = 0; i < 9; i++) for (const x of [-1, 1]) P.cutie(.05, 2.05, .09, x * (W / 2 + .01), .98, c + l * (i + .5) / 9, 'rosu'); return; }
  P.cutie(W, H - .85, l, 0, .85, c + l / 2, 'rosu'); P.cutie(W + .012, .13, l + .01, 0, 1.02, c + l / 2, 'galben'); P.cutie(W + .012, .16, l, 0, H - .28, c + l / 2, 'alb');
  const nr = tip === 'at10' ? 2 : 3, g = l / nr; for (const x of [-1, 1]) for (let k = 0; k < nr; k++) { P.cutie(.04, 1.42, g - .2, x * (W / 2 + .005), 1.2, c + g * (k + .5), 'inox'); for (let j = 1; j < 7; j++) P.cutie(.045, .018, g - .22, x * (W / 2 + .007), 1.2 + j * .2, c + g * (k + .5), 'gri'); P.cutie(.06, .06, .34, x * (W / 2 + .02), 1.24, c + g * (k + .5), 'negru'); }
  for (const x of [-.45, .1]) P.cutie(.06, .07, l - .5, x, H + .12, c + l / 2, 'inox'); for (let i = 0; i < 9; i++) P.cutie(.55, .05, .05, -.175, H + .13, c + .4 + i * (l - .8) / 8, 'gri'); P.cil(.16, .5, .8, H + .2, c + .6, 'gri2', 'y'); P.cil(.07, .7, .8, H + .42, c + .3, 'negru', 'z'); girofar(P, W, H, s - .3, W * .5); P.cutie(W - .3, 1.4, .04, 0, 1.15, s, 'inox');
}
export function duba(P, { L, W = 2.05, H = 2.55, col = 'alb', dunga = 'rosu', d2 = 'galben', gir = true, geam = false }) {
  const f = -L / 2, s = L / 2; P.profil([[s, .42], [f + .12, .42], [f, .62], [f + .06, 1.02], [f + .95, 1.28], [f + 1.72, H - .12], [f + 2.05, H], [s, H]], W, 0, col); P.profil([[f + .935, 1.32], [f + 1.635, H - .18], [f + 1.8, H - .18], [f + 1.1, 1.32]], W - .2, 0, 'sticla'); P.profil([[f + 1.2, 1.32], [f + 1.8, H - .3], [f + 2.5, H - .3], [f + 2.5, 1.32]], W + .012, 0, 'sticla');
  if (geam) for (let z = f + 2.75; z < s - .7; z += 1.15) P.cutie(W + .012, .72, .95, 0, 1.38, z + .45, 'sticla'); P.cutie(W + .014, .2, L - 1.3, 0, .98, .55, dunga); if (d2) P.cutie(W + .014, .1, L - 1.3, 0, .84, .55, d2); roti(P, [f + 1, s - 1.15], W, .36); if (gir) girofar(P, W, H, f + 2.3, W * .8); P.cutie(W - .3, .5, .03, 0, 1.5, s, 'sticla'); for (const x of [-1, 1]) P.cutie(.1, .3, .05, x * (W / 2 - .12), .9, s, 'rosu');
}
export function masina(P, { L = 4.4, W = 1.8, H = 1.46, col = '#4f6b86', dunga = null, gir = false } = {}) {
  const f = -L / 2, s = L / 2; P.profil([[s, .3], [f + .06, .3], [f, .52], [f + .08, .76], [f + 1.15, .92], [s - .55, .95], [s - .04, .86], [s, .55]], W, 0, col); P.profil([[f + 1.02, .9], [f + 1.72, H - .04], [f + 2.05, H], [s - 1.25, H], [s - .42, .93]], W - .22, 0, col); P.profil([[f + 1.2, .95], [f + 1.78, H - .1], [s - 1.32, H - .1], [s - .72, .95]], W - .2, 0, 'sticla'); P.profil([[f + 1.0, .93], [f + 1.7, H - .08], [f + 1.76, H - .08], [f + 1.1, .93]], W - .36, 0, 'sticla'); P.profil([[s - .4, .95], [s - 1.18, H - .07], [s - 1.24, H - .07], [s - .5, .95]], W - .36, 0, 'sticla');
  for (const z of [f + 2.12, s - 1.5]) P.cutie(W - .19, H - 1.0, .08, 0, .93, z, col); roti(P, [f + .82, s - .86], W, .33); if (dunga) P.cutie(W + .012, .2, L * .72, 0, .6, .1, dunga); if (gir) girofar(P, W, H, f + 2.3, W * .62); for (const x of [-1, 1]) { P.cutie(.34, .12, .04, x * (W / 2 - .28), .64, f + .02, 'alb'); P.cutie(.3, .13, .04, x * (W / 2 - .26), .7, s - .02, 'rosu'); }
}
// pompier în echipament: 1,8 m
export function pompier(P, x = 0, z = 0, u = 0, col = '#2c2f33') { const R = (a, b) => [x + a * Math.cos(u) + b * Math.sin(u), z - a * Math.sin(u) + b * Math.cos(u)], c = (w, h, l, a, y, b, k) => { const [X, Z] = R(a, b); P.cutie(w, h, l, X, y, Z, k, [0, u, 0]); }; for (const s of [-1, 1]) { c(.17, .8, .2, s * .11, 0, 0, col); c(.175, .06, .205, s * .11, .22, 0, 'galben'); c(.13, .6, .16, s * .31, .82, 0, col); c(.135, .05, .165, s * .31, 1.0, 0, 'galben'); } c(.46, .66, .28, 0, .8, 0, col); c(.465, .07, .285, 0, .98, 0, 'galben'); c(.2, .5, .17, 0, .92, .22, 'galben'); const [X, Z] = R(0, 0); P.sfera(.13, X, 1.6, Z, '#caa184', 10); P.sfera(.175, X, 1.67, Z, 'rosu', 12); }

const cache = new Map();
// geometria unui mijloc de pe hartă, după codul semnului
export function geoSemn(id, s) {
  if (cache.has(id)) return cache.get(id); const P = new Piese(), { L, W } = s;
  if (id === 'at10') autospeciala(P, { L, W, axe: 3, tip: 'at10' }); else if (id === 'ascara') autospeciala(P, { L, W, axe: 3, tip: 'scara' }); else if (id === 'cont') autospeciala(P, { L, W, axe: 3, tip: 'cont' }); else if (['at4', 'at5', 'desc'].includes(id)) autospeciala(P, { L, W });
  else if (id === 'smurd') duba(P, { L, W, col: 'galben', dunga: 'rosu', d2: 'alb' }); else if (id === 'saj') duba(P, { L, W, col: 'alb', dunga: 'rosu', d2: 'galben' }); else if (id === 'jand') duba(P, { L, W, col: '#e8ecee', dunga: 'albastru', d2: null, geam: true });
  else if (id === 'cmdo') masina(P, { L, W, H: 1.7, col: '#c4161f', dunga: 'alb', gir: true }); else if (id === 'pol') masina(P, { L, W, col: '#f3f5f6', dunga: 'albastru', gir: true }); else if (id === 'car') masina(P, { L, W }); else if (id === 'ev') masina(P, { L, W, col: '#e9edf0', dunga: 'verde' });
  else if (id === 'tir') { const f = -L / 2; cabina(P, W, f, 2.1, .7, 3.3, '#345a8a'); P.cutie(W, 2.75, L - 3.1, 0, 1.15, 1.45, 'alb'); P.cutie(W * .4, .3, L - .6, 0, .75, .2, 'negru'); roti(P, [f + 1.3, f + 4.6, L / 2 - 3.4, L / 2 - 2.1, L / 2 - .9], W, .5); }
  else if (id === 'bus') { P.cutie(W, 2.65, L, 0, .35, 0, 'alb'); P.cutie(W + .012, 1.05, L - .8, 0, 1.45, 0, 'sticla'); P.cutie(W - .2, 1.5, .03, 0, 1.2, -L / 2, 'sticla'); P.cutie(W + .014, .25, L + .014, 0, .75, 0, 'albastru'); roti(P, [-L / 2 + 2.6, L / 2 - 3.2], W, .48); }
  else if (id === 'tren') { P.cutie(W, 2.9, L, 0, .95, 0, 'gri'); P.cutie(W + .012, .95, L - 1.6, 0, 2.15, 0, 'sticla'); P.cutie(W + .014, .3, L + .014, 0, 1.35, 0, 'rosu'); P.cutie(W * .8, .5, L - 1, 0, .45, 0, 'negru'); roti(P, [-L / 2 + 2, -L / 2 + 4.2, L / 2 - 4.2, L / 2 - 2], W * .7, .46); }
  else if (id === 'util') { P.cutie(W * .86, .55, L * .62, 0, 0, L * .12, 'negru'); P.cutie(W * .8, 1.0, L * .46, 0, .62, L * .16, 'galben'); P.cutie(W * .34, 1.35, L * .22, -W * .2, .9, -L * .04, 'sticla'); P.cutie(.3, .3, L * .42, W * .14, 1.9, -L * .2, 'galben', [.5, 0, 0]); P.cutie(.24, .24, L * .3, W * .14, 1.2, -L * .42, 'galben', [-.9, 0, 0]); P.cutie(.8, .5, .5, W * .14, .1, -L * .48, 'gri2'); }
  else if (id === 'eli') { P.pune(new T.SphereGeometry(1.15, 16, 12).scale(1, .95, 2.1), 'rosu', 0, 1.7, -1); P.pune(new T.SphereGeometry(.98, 16, 12).scale(1, .8, 1.2), 'sticla', 0, 1.85, -2.3); P.cil(.3, 5.4, 0, 2.2, 3.3, 'alb', 'z', 12, .16); P.cutie(.1, 1.3, .7, 0, 2.1, 5.8, 'rosu'); P.cil(.1, .7, 0, 3.0, -.8, 'negru', 'y'); for (let i = 0; i < 4; i++) P.cutie(.28, .04, 5, 0, 3.35, -.8, 'negru', [0, i * Math.PI / 4 * 2 + .3, 0]); for (const x of [-1, 1]) P.cutie(.08, .08, 3.6, x, .1, -.8, 'gri2'); }
  else { P.cutie(W, 1.5, L, 0, .4, 0, 'gri'); roti(P, [-L / 2 + 1, L / 2 - 1], W, .4); }
  const g = P.geo(); cache.set(id, g); return g;
}
// lumină potrivită pentru toate scenele
export function lumini(sc, k = 1) { sc.add(new T.HemisphereLight('#ffffff', '#8b9398', 2.1 * k)); const d = new T.DirectionalLight('#ffffff', 1.9 * k); d.position.set(-4, 9, -5); sc.add(d); return d; }
