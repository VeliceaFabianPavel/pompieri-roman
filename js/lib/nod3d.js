// Un nod pe platoul 3D: pozițiile vin din data/noduri.json (calculate de unelte/noduri.mjs), iar pașii le leagă între ele.
import { T, Piese, VOPSEA } from './modele.js';
import { Coarda, indeseste } from './coarda.js';

export const CULORI = { activ: '#f0471b', fix: '#a9bac6', doi: '#2f86d8' };

const bucata = (P, a, b) => { // porțiunea dintre fracțiile a și b, cu capete exacte
  const n = P.length / 3 - 1, x = Math.max(0, a) * n, y = Math.min(1, b) * n, i0 = Math.floor(x), i1 = Math.ceil(y), o = []; for (let i = i0; i <= i1; i++) { const k = Math.min(y, Math.max(x, i)), j = Math.min(n - 1, Math.floor(k)), f = k - j; if (o.length && k - o.k < .02) continue; for (let q = 0; q < 3; q++) o.push(P[j * 3 + q] + (P[(j + 1) * 3 + q] - P[j * 3 + q]) * f); o.k = k; } return o;
};
// coarda îndoită: două porțiuni unite cu un vârf rotunjit
const varf = (A, B) => { const n = A.length, a = A.slice(n - 3), b = B.slice(0, 3), t = [0, 1, 2].map(q => a[q] - (A[n - 6 + q] ?? a[q])), l = Math.hypot(...t) || 1, d = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]), o = []; for (let i = 1; i < 6; i++) { const u = i / 6 * Math.PI, e = (1 - Math.cos(u)) / 2, h = Math.sin(u) * d * .8; for (let q = 0; q < 3; q++) o.push(a[q] + (b[q] - a[q]) * e + t[q] / l * h); } return [...A, ...o, ...B]; };

export class Nod {
  constructor(pl, d) {
    this.pl = pl; this.d = d; this.g = new T.Group(); pl.scena.add(this.g); const C = Object.fromEntries(Object.entries(CULORI).map(([k, v]) => [k, new T.Color(v)])); this.lim = [0, 1]; this.cul = d.stari[0].map((_, i) => (i ? () => C.doi : t => (t >= this.lim[0] && t <= this.lim[1] ? C.activ : C.fix)));
    this.stari = d.stari.map(s => s.map(f => Float32Array.from(f, v => v / 50))); this.fire = this.stari[0].map(() => { const c = new Coarda({ max: 1000, seg: 12 }); this.g.add(c.m); return c; }); this.sup = []; this.suport();
  }
  suport() {
    const L = 26; for (const b of this.d.bare) {
      if (b.fel === 'ascuns') continue; const g = new T.Group(); g.position.fromArray(b.c);
      if (b.fel === 'coarda') { const c = new Coarda({ raza: b.r, max: 120, seg: 18 }), n = 60, P = []; for (let i = 0; i <= n; i++) P.push(0, -L + 2 * L * i / n, 0); const k = new T.Color(CULORI.fix); c.pune(P, () => k); g.add(c.m); }
      else if (b.fel === 'stalp') { const P = new Piese(), l = b.ax === 'z' ? 7 : 11; P.cil(b.r, l * 2, 0, 0, 0, 'gri', b.ax, 32); for (const s of [-1, 1]) P.cil(b.r * 1.12, .5, b.ax === 'x' ? s * l : 0, 0, b.ax === 'z' ? s * l : 0, 'gri2', b.ax, 32); g.add(this.solid(P)); }
      else if (b.fel === 'carabina') g.add(this.carabina(b)); this.g.add(g); this.sup.push({ g, b });
    }
    if (this.d.palma) { const P = new Piese(), s = (w, h, x, y, k = 1) => P.pune(new T.CapsuleGeometry(h / 2, w - h, 6, 14), '#3a4249', x, y, 0, [0, 0, Math.PI / 2]); const p = new T.CapsuleGeometry(2.9, 3.4, 8, 24); p.scale(1, 1, .3); P.pune(p, '#3a4249', -5.6, 0, 0, [0, 0, Math.PI / 2]); [2.2, .75, -.72, -2.15].forEach((y, i) => s([13, 14.4, 13.8, 11.2][i], 1.42, [1.2, 1.9, 1.6, .3][i], y)); P.pune(new T.CapsuleGeometry(.85, 4, 6, 14), '#3a4249', -5.2, 3.6, .2, [0, 0, -1.05]); P.pune(new T.CylinderGeometry(2.5, 2.7, 2.6, 24).scale(1, 1, .5), 'galben', -10.6, 0, 0, [0, 0, Math.PI / 2]); this.palma = this.solid(P); this.g.add(this.palma); }
  }
  solid(P) { const m = new T.Mesh(P.geo(), new T.MeshStandardMaterial({ vertexColors: true, roughness: .55, metalness: .1 })); m.castShadow = m.receiveShadow = true; return m; }
  // carabinieră în formă de pară: bara trece prin origine, corpul se întinde în direcția „spre”
  carabina(b) {
    const u = new T.Vector3(b.ax === 'x' ? 1 : 0, b.ax === 'y' ? 1 : 0, b.ax === 'z' ? 1 : 0), w = new T.Vector3(...b.spre), F = [[0, 0], [1.6, .03], [2.7, .5], [3.3, 1.7], [3.2, 3.6], [2.7, 6], [2.1, 8.2], [1.2, 9.5], [0, 9.9], [-1.2, 9.5], [-2.1, 8.2], [-2.7, 6], [-3.2, 3.6], [-3.3, 1.7], [-2.7, .5], [-1.6, .03]];
    const c = new T.CatmullRomCurve3(F.map(([a, h]) => u.clone().multiplyScalar(a).addScaledVector(w, h)), true, 'centripetal'), g = new T.Group(), mat = new T.MeshStandardMaterial({ color: '#d3dade', roughness: .36, metalness: .35 }), m = new T.Mesh(new T.TubeGeometry(c, 120, b.r, 14, true), mat); g.add(m);
    const a = u.clone().multiplyScalar(2.98).addScaledVector(w, 4.6), z = u.clone().multiplyScalar(2.42).addScaledVector(w, 7), d = z.clone().sub(a), man = new T.Mesh(new T.CylinderGeometry(b.r * 1.42, b.r * 1.42, d.length(), 18), new T.MeshStandardMaterial({ color: '#5d6a73', roughness: .4, metalness: .3 })); man.position.copy(a).addScaledVector(d, .5); man.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), d.normalize()); g.add(man); g.traverse(x => { x.castShadow = x.receiveShadow = true; }); return g;
  }
  // s: starea (poate fi între două stări); f: cât se vede din coardă
  arata(s, f = 1) {
    const i = Math.min(this.stari.length - 1, Math.floor(s)), k = s - i, A = this.stari[i], B = this.stari[Math.min(i + 1, this.stari.length - 1)]; this.s = s; this.f = f; this.varfuri = [];
    const L = this.d.parti; if (L) { const u = this.stari.length - 1, q = Math.max(0, (s - L.n) / (u - L.n || 1)); this.lim = i < L.n ? L.explicit : [0, 1].map(j => L.larg[j] + (L.strans[j] - L.larg[j]) * q); if (this.lim[1] >= .999) this.lim[1] = 2; }
    this.fire.forEach((c, j) => {
      let P = A[j]; const Q = B[j]; if (k > 0 && Q.length === P.length) { const o = new Float32Array(P.length); for (let q = 0; q < o.length; q++) o[q] = P[q] + (Q[q] - P[q]) * k; P = o; }
      let L = 0; for (let q = 3; q < P.length; q += 3) L += Math.hypot(P[q] - P[q - 3], P[q + 1] - P[q - 2], P[q + 2] - P[q - 1]); let [a, b] = [0, 1], R; const M = this.d.mod;
      if (f >= .999) R = P; else if (M === 'cap') { b = f; R = bucata(P, 0, f); } else if (M === 'centru') { a = .5 - f / 2; b = .5 + f / 2; R = bucata(P, a, b); } else R = varf(bucata(P, 0, f / 2), bucata(P, 1 - f / 2, 1));
      const n = R.length; this.varfuri.push([R[n - 3], R[n - 2], R[n - 1]], [R[0], R[1], R[2]]); const D = indeseste(R, R.length / 3 > 330 ? 2 : 3); c.pune(D, M === 'dublu' && f < .999 ? t => this.cul[j](t < .5 ? t * f : 1 - (1 - t) * f) : this.cul[j], a, b, L);
    });
    for (const { g } of this.sup) g.visible = !this.d.palma || i >= this.d.stari.length - 6; if (this.palma) this.palma.visible = i < this.d.stari.length - 6; this.pl.cere();
  }
}
