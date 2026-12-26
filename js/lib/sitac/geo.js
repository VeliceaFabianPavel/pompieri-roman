// Geometrie pentru hartă. Punctele sunt [longitudine, latitudine], distanțele în metri, unghiurile în grade de la nord.
const R = 6371008.8, D = Math.PI / 180;
export const dist = (a, b) => { const p = Math.sin((b[1] - a[1]) * D / 2) ** 2 + Math.cos(a[1] * D) * Math.cos(b[1] * D) * Math.sin((b[0] - a[0]) * D / 2) ** 2; return 2 * R * Math.asin(Math.min(1, Math.sqrt(p))); };
export const unghi = (a, b) => (Math.atan2(Math.sin((b[0] - a[0]) * D) * Math.cos(b[1] * D), Math.cos(a[1] * D) * Math.sin(b[1] * D) - Math.sin(a[1] * D) * Math.cos(b[1] * D) * Math.cos((b[0] - a[0]) * D)) / D + 360) % 360;
// plan local în metri: x spre est, y spre nord
export const plat = (o, p) => [(p[0] - o[0]) * D * R * Math.cos(o[1] * D), (p[1] - o[1]) * D * R];
export const glob = (o, x, y) => [o[0] + x / (D * R * Math.cos(o[1] * D)), o[1] + y / (D * R)];
export const mergi = (p, m, u) => glob(p, Math.sin(u * D) * m, Math.cos(u * D) * m);
export const lung = p => p.reduce((s, q, i) => (i ? s + dist(p[i - 1], q) : 0), 0);
export const arie = p => { if (p.length < 3) return 0; const q = p.map(x => plat(p[0], x)); return Math.abs(q.reduce((s, a, i) => { const b = q[(i + 1) % q.length]; return s + a[0] * b[1] - b[0] * a[1]; }, 0) / 2); };
export const centru = p => { const a = arie(p); if (a < .5) return [p.reduce((s, q) => s + q[0], 0) / p.length, p.reduce((s, q) => s + q[1], 0) / p.length]; let x = 0, y = 0, k = 0; const o = p[0]; p.forEach((q, i) => { const A = plat(o, q), B = plat(o, p[(i + 1) % p.length]), f = A[0] * B[1] - B[0] * A[1]; x += (A[0] + B[0]) * f; y += (A[1] + B[1]) * f; k += f; }); return glob(o, x / (3 * k), y / (3 * k)); };
export const cerc = (c, r, n = 90) => Array.from({ length: n + 1 }, (_, i) => mergi(c, r, i * 360 / n));
// felie de cerc spre direcția u, cu deschiderea d
export const felie = (c, r, u, d) => [c, ...Array.from({ length: 25 }, (_, i) => mergi(c, r, u - d / 2 + d * i / 24)), c];
// zona de protecție din ERG: pătrat cu latura cât distanța de sub vânt, pornind de la scurgere
export const patrat = (c, l, u) => { const a = mergi(c, l / 2, u - 90), b = mergi(c, l / 2, u + 90); return [a, mergi(a, l, u), mergi(b, l, u), b, a]; };
export const inauntru = (p, ring) => { let r = false; for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) { const a = ring[i], b = ring[j]; if ((a[1] > p[1]) !== (b[1] > p[1]) && p[0] < (b[0] - a[0]) * (p[1] - a[1]) / (b[1] - a[1]) + a[0]) r = !r; } return r; };
// cel mai apropiat punct de pe o linie: [distanța, segmentul, punctul]
export function langa(p, L) { let best = [Infinity, 0, L[0]]; for (let i = 1; i < L.length; i++) { const a = plat(p, L[i - 1]), b = plat(p, L[i]), d = [b[0] - a[0], b[1] - a[1]], k = Math.max(0, Math.min(1, -(a[0] * d[0] + a[1] * d[1]) / (d[0] ** 2 + d[1] ** 2 || 1))), q = [a[0] + d[0] * k, a[1] + d[1] * k], m = Math.hypot(...q); if (m < best[0]) best = [m, i, glob(p, ...q)]; } return best; }
// scoate punctele de prisos dintr-o linie desenată cu degetul
export function simplu(L, tol) { if (L.length < 3) return L; let im = 0, dm = 0; const a = L[0], b = L[L.length - 1]; for (let i = 1; i < L.length - 1; i++) { const m = langa(L[i], [a, b])[0]; if (m > dm) { dm = m; im = i; } } return dm > tol ? [...simplu(L.slice(0, im + 1), tol).slice(0, -1), ...simplu(L.slice(im), tol)] : [a, b]; }
export const PUNCTE = ['N', 'NE', 'E', 'SE', 'S', 'SV', 'V', 'NV'];
export const NUMEV = ['nord', 'nord-est', 'est', 'sud-est', 'sud', 'sud-vest', 'vest', 'nord-vest'];
export const cardinal = u => Math.round((((u % 360) + 360) % 360) / 45) % 8;
export const rotund = p => [+p[0].toFixed(6), +p[1].toFixed(6)];
// citește coordonate scrise în mai multe feluri: 46.92, 26.92 sau 46°55'36"N 26°55'36"E
export function coord(s) {
  const g = [...s.matchAll(/(\d+(?:[.,]\d+)?)\s*°\s*(?:(\d+(?:[.,]\d+)?)\s*['′]\s*)?(?:(\d+(?:[.,]\d+)?)\s*["″]\s*)?([NSEV])?/gi)].map(m => [(+m[1].replace(',', '.')) + (+(m[2] || '0').replace(',', '.')) / 60 + (+(m[3] || '0').replace(',', '.')) / 3600, (m[4] || '').toUpperCase()]);
  let a, b; if (g.length === 2) [a, b] = g.map(x => (x[1] === 'S' ? -x[0] : x[0])); else { const m = s.trim().match(/^(-?\d{1,2}[.,]\d{2,})[\s,;]+(-?\d{1,3}[.,]\d{2,})$/); if (!m) return null; [a, b] = [+m[1].replace(',', '.'), +m[2].replace(',', '.')]; }
  if (g.length === 2 && g[0][1] === 'E') [a, b] = [b, a]; return Math.abs(a) <= 90 && Math.abs(b) <= 180 ? [b, a] : null;
}
