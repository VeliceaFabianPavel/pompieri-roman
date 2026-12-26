// Literele hărții se desenează pe loc, din fontul site-ului. Așa numele străzilor apar și fără internet.
const PX = 24, B = 3, RAZA = 8, INF = 1e20;
// distanța până la conturul literei (transformată de distanță exactă, pe linii și pe coloane)
function edt1(g, o, pas, n, f, v, z) {
  v[0] = 0; z[0] = -INF; z[1] = INF; f[0] = g[o];
  for (let q = 1, k = 0, s = 0; q < n; q++) { f[q] = g[o + q * pas]; const q2 = q * q; do { const r = v[k]; s = (f[q] - f[r] + q2 - r * r) / (q - r) / 2; } while (s <= z[k] && --k > -1); k++; v[k] = q; z[k] = s; z[k + 1] = INF; }
  for (let q = 0, k = 0; q < n; q++) { while (z[k + 1] < q) k++; const r = v[k]; g[o + q * pas] = f[r] + (q - r) * (q - r); }
}
const cv = document.createElement('canvas'); cv.width = cv.height = 64; const cx = cv.getContext('2d', { willReadFrequently: true });
const f = new Float64Array(64), z = new Float64Array(65), v = new Uint16Array(64);
function litera(ch, font) {
  cx.font = font; cx.textBaseline = 'alphabetic'; cx.fillStyle = '#000';
  const m = cx.measureText(ch), sus = Math.ceil(m.actualBoundingBoxAscent), st = Math.floor(-m.actualBoundingBoxLeft), w = Math.max(0, Math.min(56, Math.ceil(m.actualBoundingBoxRight) - st)), h = Math.max(0, Math.min(56, sus + Math.ceil(m.actualBoundingBoxDescent))), W = w + 2 * B, H = h + 2 * B, out = new Uint8Array(W * H);
  if (w && h) {
    cx.clearRect(0, 0, 64, 64); cx.fillText(ch, -st, sus); const d = cx.getImageData(0, 0, w, h).data, a = new Float64Array(W * H).fill(INF), b = new Float64Array(W * H);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const t = d[(y * w + x) * 4 + 3] / 255; if (!t) continue; const j = (y + B) * W + x + B; if (t === 1) { a[j] = 0; b[j] = INF; } else { const e = .5 - t; a[j] = e > 0 ? e * e : 0; b[j] = e < 0 ? e * e : 0; } }
    for (const g of [a, b]) { for (let x = 0; x < W; x++) edt1(g, x, W, H, f, v, z); for (let y = 0; y < H; y++) edt1(g, y * W, 1, W, f, v, z); }
    for (let i = 0; i < out.length; i++) out[i] = Math.max(0, Math.min(255, Math.round(255 - 255 * ((Math.sqrt(a[i]) - Math.sqrt(b[i])) / RAZA + .25))));
  }
  return { w, h, st, sus: sus - 26, adv: Math.round(m.width), out };
}
// scrie formatul cerut de MapLibre (protobuf)
const vi = n => { const o = []; do { o.push(n > 127 ? (n & 127) | 128 : n); n = Math.floor(n / 128); } while (n > 0); return o; };
const zz = n => (n < 0 ? -n * 2 - 1 : n * 2);
const camp = (id, b) => [[id << 3 | 2], vi(b.length), b];
const lipeste = p => { const n = p.reduce((s, x) => s + x.length, 0), o = new Uint8Array(n); let i = 0; p.forEach(x => { o.set(x, i); i += x.length; }); return o; };
const gata = new Map();
export async function litere(url) {
  const [, stiva, plaja] = decodeURIComponent(url).match(/litere:\/\/([^/]+)\/(\d+-\d+)/), cheie = stiva + plaja; if (gata.has(cheie)) return gata.get(cheie);
  const [gr, ...rest] = stiva.split(' '), font = `${gr} ${PX}px "${rest.join(' ')}", system-ui, sans-serif`, [a, b] = plaja.split('-').map(Number), te = new TextEncoder(), G = [];
  try { await document.fonts.load(font, 'Aăș'); } catch { /* fontul sistemului */ }
  for (let c = Math.max(32, a); c <= b; c++) { if ((c > 126 && c < 160) || c > 0xfffd) continue; const l = litera(String.fromCharCode(c), font); G.push(...camp(3, lipeste([[8], vi(c), ...camp(2, l.out), [24], vi(l.w), [32], vi(l.h), [40], vi(zz(l.st)), [48], vi(zz(l.sus)), [56], vi(l.adv)]))); }
  const st = lipeste([...camp(1, te.encode(stiva)), ...camp(2, te.encode(plaja)), ...G]), r = lipeste(camp(1, st)).buffer; gata.set(cheie, r); return r;
}
