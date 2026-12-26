// Tablă care se îndoaie: panouri decupate după un contur, grile și benzi, cu poziția de dinainte de impact păstrată pe fiecare punct.
import { T } from './forme.js';
export const cl = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), mix = (a, b, t) => a + (b - a) * t, ne = (a, b, v) => { v = cl((v - a) / (b - a)); return v * v * (3 - 2 * v); };

// curbă lină prin puncte [x, y], fără să treacă peste ele; în afara capetelor rămâne la ultima valoare
export function curba(pts) {
  const X = pts.map(p => p[0]), Y = pts.map(p => p[1]), n = X.length, d = X.slice(1).map((x, i) => (Y[i + 1] - Y[i]) / (x - X[i])), m = X.map((_, i) => (i === 0 ? d[0] : i === n - 1 ? d[n - 2] : d[i - 1] * d[i] <= 0 ? 0 : 2 / (1 / d[i - 1] + 1 / d[i])));
  return x => { if (x <= X[0]) return Y[0]; if (x >= X[n - 1]) return Y[n - 1]; let i = 0; while (x > X[i + 1]) i++; const h = X[i + 1] - X[i], t = (x - X[i]) / h, u = t * t, w = u * t; return Y[i] * (2 * w - 3 * u + 1) + m[i] * h * (w - 2 * u + t) + Y[i + 1] * (3 * u - 2 * w) + m[i + 1] * h * (w - u); };
}
// contur închis din colțuri [u, v, raza?]: rotunjește colțurile și îndesește laturile
export function contur(pts, pas = .035, r0 = .014) {
  const n = pts.length, o = [], pune = p => { const a = o.at(-1); if (!a || Math.hypot(a[0] - p[0], a[1] - p[1]) > 1e-4) o.push([p[0], p[1]]); };
  for (let i = 0; i < n; i++) {
    const a = pts[(i + n - 1) % n], b = pts[i], c = pts[(i + 1) % n], la = Math.hypot(a[0] - b[0], a[1] - b[1]), lc = Math.hypot(c[0] - b[0], c[1] - b[1]), r = Math.min(b[2] ?? r0, la * .49, lc * .49); if (r < 1e-3) { pune(b); continue; }
    const u = [b[0] + (a[0] - b[0]) * r / la, b[1] + (a[1] - b[1]) * r / la], w = [b[0] + (c[0] - b[0]) * r / lc, b[1] + (c[1] - b[1]) * r / lc], k = r > .03 ? 6 : 3; for (let j = 0; j <= k; j++) { const t = j / k, q = 1 - t; pune([q * q * u[0] + 2 * q * t * b[0] + t * t * w[0], q * q * u[1] + 2 * q * t * b[1] + t * t * w[1]]); }
  }
  if (Math.hypot(o[0][0] - o.at(-1)[0], o[0][1] - o.at(-1)[1]) < 1e-4) o.pop(); return o.flatMap((p, i) => { const q = o[(i + 1) % o.length], k = Math.max(1, Math.ceil(Math.hypot(q[0] - p[0], q[1] - p[1]) / pas)); return Array.from({ length: k }, (_, j) => [mix(p[0], q[0], j / k), mix(p[1], q[1], j / k)]); });
}
// același contur, mutat spre exterior cu d (negativ = spre interior)
export function lat(C, d) { const n = C.length, A = C.reduce((s, p, i) => { const q = C[(i + 1) % n]; return s + p[0] * q[1] - q[0] * p[1]; }, 0) > 0 ? 1 : -1; return C.map((p, i) => { const a = C[(i + n - 1) % n], b = C[(i + 1) % n], x = b[0] - a[0], y = b[1] - a[1], L = Math.hypot(x, y) || 1; return [p[0] + y / L * d * A, p[1] - x / L * d * A]; }); }

const taie = (P, a, v, s) => { const O = []; for (let i = 0; i < P.length; i++) { const A = P[i], B = P[(i + 1) % P.length], da = (A[a] - v) * s, db = (B[a] - v) * s; if (da >= 0) O.push(A); if ((da > 0 && db < 0) || (da < 0 && db > 0)) { const t = da / (da - db), q = [A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t]; q[a] = v; O.push(q); } } return O; };
const V2 = P => P.map(p => new T.Vector2(p[0], p[1])), arie = P => P.reduce((s, p, i) => { const q = P[(i + 1) % P.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0) / 2;

export class Tabla {
  constructor(col = '#888') { this.p = []; this.i = []; this.c = []; this.col = new T.Color(col); }
  vopsea(col) { this.col = new T.Color(col); return this; }
  pct(q) { this.p.push(q[0], q[1], q[2]); this.c.push(this.col.r, this.col.g, this.col.b); return this.p.length / 3 - 1; }
  tri(a, b, c, inv) { if (inv) this.i.push(a, c, b); else this.i.push(a, b, c); }
  // grilă f(u, v) cu u, v în 0…1; inv întoarce fața
  grila(nu, nv, f, inv = false) { const b = this.p.length / 3; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) this.pct(f(i / nu, j / nv)); for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = b + j * (nu + 1) + i, d = a + nu + 1; this.tri(a, a + 1, d + 1, inv); this.tri(a, d + 1, d, inv); } return this; }
  // panou decupat: conturul C în planul (u, v), așezat pe suprafața f; gros = cât se întoarce marginea spre interior
  panou(C, f, { inv = false, pas = .036, gros = .022, muchie = null } = {}) {
    const x0 = Math.min(...C.map(p => p[0])), x1 = Math.max(...C.map(p => p[0])), y0 = Math.min(...C.map(p => p[1])), y1 = Math.max(...C.map(p => p[1])), nu = Math.max(1, Math.round((x1 - x0) / pas)), nv = Math.max(1, Math.round((y1 - y0) / pas)), du = (x1 - x0) / nu, dv = (y1 - y0) / nv, H = new Map(), sgn = arie(C) > 0 ? 1 : -1;
    const pun = q => { const k = Math.round(q[0] * 2e4) + '_' + Math.round(q[1] * 2e4); let i = H.get(k); if (i === undefined) { i = this.pct(f(q[0], q[1])); H.set(k, i); } return i; };
    for (let j = 0; j < nv; j++) {
      const a = y0 + j * dv, R = taie(taie(C, 1, a, 1), 1, a + dv, -1); if (R.length < 3) continue;
      for (let i = 0; i < nu; i++) {
        const b = x0 + i * du, Q = taie(taie(R, 0, b, 1), 0, b + du, -1); if (Q.length < 3) continue; const S = Math.abs(arie(Q)); if (S < 1e-8) continue;
        if (S > du * dv * .9999) { const [A, B, D, E] = [[b, a], [b + du, a], [b + du, a + dv], [b, a + dv]].map(pun); this.tri(A, B, D, inv); this.tri(A, D, E, inv); continue; }
        const q = Q.filter((p, k) => { const n = Q[(k + 1) % Q.length]; return Math.hypot(p[0] - n[0], p[1] - n[1]) > 2e-5; }); if (q.length < 3) continue; for (const [A, B, D] of T.ShapeUtils.triangulateShape(V2(q), [])) { const o = (q[B][0] - q[A][0]) * (q[D][1] - q[A][1]) - (q[D][0] - q[A][0]) * (q[B][1] - q[A][1]); if (Math.abs(o) < 1e-10) continue; const [m, n, k] = [pun(q[A]), pun(q[B]), pun(q[D])]; this.tri(m, n, k, inv !== o < 0); }
      }
    }
    if (gros) { const col = this.col; if (muchie) this.vopsea(muchie); const e = 1e-3, b = this.p.length / 3, n = C.length; for (const p of C) { const o = f(p[0], p[1]), U = f(p[0] + e, p[1]), W = f(p[0], p[1] + e), a = [U[0] - o[0], U[1] - o[1], U[2] - o[2]], c = [W[0] - o[0], W[1] - o[1], W[2] - o[2]], N = [a[1] * c[2] - a[2] * c[1], a[2] * c[0] - a[0] * c[2], a[0] * c[1] - a[1] * c[0]], L = (Math.hypot(...N) || 1) * (inv ? 1 : -1); this.pct(o); this.pct([o[0] + N[0] / L * gros, o[1] + N[1] / L * gros, o[2] + N[2] / L * gros]); } for (let k = 0; k < n; k++) { const a = b + k * 2, c = b + (k + 1) % n * 2; this.tri(a, a + 1, c + 1, inv !== sgn < 0); this.tri(a, c + 1, c, inv !== sgn < 0); } this.col = col; }
    return this;
  }
  // bandă între două contururi cu același număr de puncte (rama unui geam)
  inel(A, B, f, inv = false, f2 = f) { const b = this.p.length / 3, n = A.length; for (let k = 0; k < n; k++) { this.pct(f(A[k][0], A[k][1])); this.pct(f2(B[k][0], B[k][1])); } const s = arie(A) > 0; for (let k = 0; k < n; k++) { const a = b + k * 2, c = b + (k + 1) % n * 2; this.tri(a, a + 1, c + 1, inv !== s); this.tri(a, c + 1, c, inv !== s); } return this; }
  // o = originea grupului în care stă piesa
  geo(o = [0, 0, 0]) { const g = new T.BufferGeometry(), r = new Float32Array(this.p), p = new Float32Array(r.length); for (let i = 0; i < r.length; i += 3) for (let k = 0; k < 3; k++) p[i + k] = r[i + k] - o[k]; g.setAttribute('position', new T.BufferAttribute(p, 3)); g.setAttribute('rest', new T.BufferAttribute(r, 3)); g.setAttribute('color', new T.Float32BufferAttribute(this.c, 3)); g.setIndex(this.i); g.computeVertexNormals(); return g; }
}
