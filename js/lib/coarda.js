// Coardă 3D cu cămașă împletită, refăcută din mers după un șir de puncte.
import { T } from './modele.js';

let tex = null; const MIEZ = new T.Color('#f4efe4');
function impletitura() {
  if (tex) return tex; const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'), n = 8, p = 128 / n; x.fillStyle = '#c4c4c4'; x.fillRect(0, 0, 128, 128);
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const s = (i + j) % 2, X = i * p, Y = j * p, g = x.createLinearGradient(X, Y, X + (s ? p : 0), Y + p); const semn = (i * 2 + j) % 16 === 0 || (i * 2 + 16 - j) % 16 === 4, a = semn ? 150 : 255, b = semn ? 120 : 218; g.addColorStop(0, `rgb(${b},${b},${b})`); g.addColorStop(.45, `rgb(${a},${a},${a})`); g.addColorStop(1, `rgb(${b},${b},${b})`); x.fillStyle = g; x.beginPath(); if (s) { x.moveTo(X, Y + p * .3); x.lineTo(X + p, Y - p * .35); x.lineTo(X + p, Y + p * .65); x.lineTo(X, Y + p * 1.3); } else { x.moveTo(X, Y - p * .35); x.lineTo(X + p, Y + p * .3); x.lineTo(X + p, Y + p * 1.3); x.lineTo(X, Y + p * .65); } x.fill(); }
  tex = new T.CanvasTexture(c); tex.wrapS = tex.wrapT = T.RepeatWrapping; tex.colorSpace = T.SRGBColorSpace; tex.anisotropy = 4; return tex;
}

export class Coarda {
  constructor({ raza = .5, max = 900, seg = 12 } = {}) {
    this.r = raza; this.S = seg; this.max = max; const n = (max + 4) * (seg + 1), g = new T.BufferGeometry(); this.p = new Float32Array(n * 3); this.n = new Float32Array(n * 3); this.u = new Float32Array(n * 2); this.c = new Float32Array(n * 3);
    g.setAttribute('position', new T.BufferAttribute(this.p, 3).setUsage(T.DynamicDrawUsage)); g.setAttribute('normal', new T.BufferAttribute(this.n, 3).setUsage(T.DynamicDrawUsage)); g.setAttribute('uv', new T.BufferAttribute(this.u, 2).setUsage(T.DynamicDrawUsage)); g.setAttribute('color', new T.BufferAttribute(this.c, 3).setUsage(T.DynamicDrawUsage));
    const I = [], w = seg + 1; for (let i = 0; i < max + 3; i++) for (let k = 0; k < seg; k++) { const a = i * w + k; I.push(a, a + 1, a + w, a + 1, a + w + 1, a + w); } g.setIndex(I); this.g = g;
    this.m = new T.Mesh(g, new T.MeshStandardMaterial({ map: impletitura(), bumpMap: impletitura(), bumpScale: .8, vertexColors: true, roughness: .78, metalness: 0 })); this.m.frustumCulled = false; this.m.castShadow = this.m.receiveShadow = true;
  }
  // P: puncte [x,y,z] la rând; cul(k) dă culoarea la fracția k din firul întreg; [k0, k1] = porțiunea din fir pe care o reprezintă P
  pune(P, cul, k0 = 0, k1 = 1, L = 0) {
    const n = Math.min(this.max, P.length / 3), S = this.S, w = S + 1, { p, n: N, u, c } = this; if (n < 2) { this.m.visible = false; return this; } this.m.visible = true;
    let nx = 0, ny = 0, nz = 0, ax = 0, ay = 0, az = 0, d = k0 * L, q = 0; const inel = (i, x, y, z, r, tx, ty, tz, v, C, plat) => {
      const bx = ty * nz - tz * ny, by = tz * nx - tx * nz, bz = tx * ny - ty * nx;
      for (let k = 0; k <= S; k++) { const a = k / S * 2 * Math.PI, s = Math.sin(a), e = Math.cos(a), dx = nx * e + bx * s, dy = ny * e + by * s, dz = nz * e + bz * s; p[q * 3] = x + dx * r; p[q * 3 + 1] = y + dy * r; p[q * 3 + 2] = z + dz * r; if (plat) { N[q * 3] = tx * plat; N[q * 3 + 1] = ty * plat; N[q * 3 + 2] = tz * plat; } else { N[q * 3] = dx; N[q * 3 + 1] = dy; N[q * 3 + 2] = dz; } u[q * 2] = plat ? .19 : k / S * 3; u[q * 2 + 1] = plat ? .06 : v; c[q * 3] = C.r; c[q * 3 + 1] = C.g; c[q * 3 + 2] = C.b; q++; }
    };
    for (let i = 0; i < n; i++) {
      const a = Math.max(0, i - 1) * 3, b = Math.min(n - 1, i + 1) * 3; let tx = P[b] - P[a], ty = P[b + 1] - P[a + 1], tz = P[b + 2] - P[a + 2], l = Math.hypot(tx, ty, tz) || 1; tx /= l; ty /= l; tz /= l;
      if (!i) { if (Math.abs(ty) < .9) { nx = 0; ny = 1; nz = 0; } else { nx = 1; ny = 0; nz = 0; } } else d += Math.hypot(P[i * 3] - ax, P[i * 3 + 1] - ay, P[i * 3 + 2] - az);
      const s = nx * tx + ny * ty + nz * tz; nx -= s * tx; ny -= s * ty; nz -= s * tz; l = Math.hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l; ax = P[i * 3]; ay = P[i * 3 + 1]; az = P[i * 3 + 2];
      const C = cul(k0 + (k1 - k0) * i / (n - 1)), v = d / (this.r * 3.4); if (!i) { inel(0, ax, ay, az, 0, tx, ty, tz, v, MIEZ, -1); inel(0, ax, ay, az, this.r, tx, ty, tz, v, MIEZ, -1); } inel(i, ax, ay, az, this.r, tx, ty, tz, v, C); if (i === n - 1) { inel(i, ax, ay, az, this.r, tx, ty, tz, v, MIEZ, 1); inel(i, ax, ay, az, 0, tx, ty, tz, v, MIEZ, 1); }
    }
    this.g.setDrawRange(0, (n + 3) * S * 6); for (const k of ['position', 'normal', 'uv', 'color']) this.g.attributes[k].needsUpdate = true; return this;
  }
}
// curbă netedă prin puncte: de k ori mai dese (Catmull-Rom uniform)
export function indeseste(P, k = 2) {
  const n = P.length / 3, o = new Float32Array(((n - 1) * k + 1) * 3); let q = 0;
  for (let i = 0; i < n - 1; i++) { const a = Math.max(0, i - 1) * 3, b = i * 3, c = (i + 1) * 3, d = Math.min(n - 1, i + 2) * 3; for (let j = 0; j < k; j++) { const t = j / k, t2 = t * t, t3 = t2 * t; for (let x = 0; x < 3; x++) o[q++] = .5 * (2 * P[b + x] + (P[c + x] - P[a + x]) * t + (2 * P[a + x] - 5 * P[b + x] + 4 * P[c + x] - P[d + x]) * t2 + (3 * P[b + x] - P[a + x] - 3 * P[c + x] + P[d + x]) * t3); } }
  for (let x = 0; x < 3; x++) o[q++] = P[(n - 1) * 3 + x]; return o;
}
