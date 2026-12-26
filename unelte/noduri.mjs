// Calculează forma 3D a nodurilor și scrie data/noduri.json.
//   node unelte/noduri.mjs            toate nodurile
//   node unelte/noduri.mjs bulina     doar unul
// Fiecare nod pornește de la un traseu desenat larg, cu trecerile „peste” și „pe sub” scrise de mână. Apoi coarda se scurtează
// încet, fără voie să treacă prin ea însăși sau prin suport, deci la strângere rămâne același nod. Unitatea este grosimea corzii.
import { writeFileSync, readFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const OUT = fileURLToPath(new URL('../data/noduri.json', import.meta.url)), TMP = process.env.NODURI_TMP, PAS = .3, G = Math.PI / 180;
const plus = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], min = (a, b) => plus(a, b, -1), lung = a => Math.hypot(...a);

/* ---------- curbe ---------- */
// Catmull-Rom centripetal. Cu „fix” puncte pe segment, două trasee cu aceleași puncte de control se pot interpola unu la unu.
function neted(P, pas = .25, fix = 0) {
  const o = [], n = fix || 24;
  for (let i = 0; i < P.length - 1; i++) {
    const p1 = P[i], p2 = P[i + 1], p0 = P[i - 1] || plus(p1, min(p1, p2)), p3 = P[i + 2] || plus(p2, min(p2, p1));
    const d = (a, b) => Math.max(1e-4, Math.sqrt(lung(min(b, a)))), t1 = d(p0, p1), t2 = t1 + d(p1, p2), t3 = t2 + d(p2, p3);
    for (let k = 0; k < n; k++) {
      const u = t1 + (t2 - t1) * k / n, L = (a, b, x, y) => a.map((v, j) => (v * (y - u) + b[j] * (u - x)) / (y - x));
      const A1 = L(p0, p1, 0, t1), A2 = L(p1, p2, t1, t2), A3 = L(p2, p3, t2, t3); o.push(L(L(A1, A2, 0, t2), L(A2, A3, t1, t3), t1, t2));
    }
  }
  o.push(P[P.length - 1]); return fix ? o : egal(o, pas);
}
function egal(P, pas, n) {
  const s = [0]; for (let i = 1; i < P.length; i++) s.push(s[i - 1] + lung(min(P[i], P[i - 1])));
  const T = s[s.length - 1], N = n || Math.max(2, Math.round(T / pas) + 1), o = []; let j = 0;
  for (let i = 0; i < N; i++) { const x = T * i / (N - 1); while (j < s.length - 2 && s[j + 1] < x) j++; const k = (x - s[j]) / (s[j + 1] - s[j] || 1); o.push(P[j].map((v, a) => v + (P[j + 1][a] - v) * k)); }
  return o;
}
// copie paralelă în planul desenului, la distanța d spre stânga
const paralel = (P, d) => P.map((p, i) => { const a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i + 1)], x = b[0] - a[0], y = b[1] - a[1], l = Math.hypot(x, y) || 1; return [p[0] - y / l * d, p[1] + x / l * d, p[2]]; });
const mareste = (P, k, kz = k) => P.map(([x, y, z]) => [x * k, y * k, z * kz]), rar = l => l.filter((_, i) => i % 4 === 0);
// înfășurare pe o bară: puncte [unghi, poziție pe bară, rază]; unghiul 0 este spre privitor, iar la bara orizontală 90 este sus
const pebara = (ax, L) => L.map(([u, s, r]) => (ax === 'x' ? [s, Math.sin(u * G) * r, Math.cos(u * G) * r] : [Math.sin(u * G) * r, s, Math.cos(u * G) * r]));
const pasi = (a, b, n) => Array.from({ length: n + 1 }, (_, i) => a.map((v, k) => v + (b[k] - v) * i / n));

/* ---------- traseele ----------
   fire: corzile; bare: suporturi care nu pot fi străbătute; stari: poziții intermediare, interpolate de pagină
   (cele „ascunse” doar țin nodul la distanță de ancoră, ca bucla să rămână vizibilă)
   mod: cum crește coarda la legare (cap = de la un capăt; dublu = cu coarda îndoită; centru = de la mijloc spre capete)
   pasi: [starea de la, starea până la, cât se vede de la, până la]; starea -1 înseamnă „strâns” */
const Z = .5;
const OPT = [[0, -7, 0], [0, -3.4, .2], [0, -2.2, Z], [0, -1, 0], [0, .2, -Z], [.6, 1.3, 0], [1.3, 2.5, .1], [.95, 3.6, .3], [0, 4.1, Z], [-.95, 3.5, 0], [-1.25, 2.4, -Z], [-.8, 1.2, 0], [0, .2, Z], [1.05, -.6, .2], [1.15, -1.7, -.2], [0, -2.2, -Z], [-1.4, -1.5, -.1], [-2.1, .2, .2], [-1.95, 1.7, .45], [-1.25, 2.4, Z], [-.5, 3, .1], [0, 4.1, -Z], [.2, 5.4, -.2], [0, 7, 0]];
const SIMPLU = [[0, -7, 0], [0, -2, 0], [0, 0, -Z], [.6, 1.2, 0], [1.35, 2.4, Z], [.9, 3.6, .2], [-.3, 4.05, -Z], [-1.3, 3.2, 0], [-1.45, 1.6, 0], [-.85, .5, .3], [0, 0, Z], [1.35, -.35, .2], [2.3, .9, -.3], [1.35, 2.4, -Z], [.4, 3.1, 0], [-.3, 4.05, Z], [-.9, 5.5, .3], [-1, 7, 0]];
// bulina: firul principal vine de sus, face inelul mic, ocolește ancora, urcă prin inel, trece pe după firul principal și coboară prin inel
const BULINA = [[.1, 8, 0], [.1, 4, .1], [.1, 2.7, Z], [.1, 1.9, 0], [.1, 1.2, -Z], [.1, .2, -.35], [-.35, -.7, .2], [-1, -1.05, Z], [-1.75, -.5, .3], [-1.9, .3, 0], [-1, 1.05, -.35], [-.2, 1.2, .1], [.1, 1.2, Z], [.9, 1.05, .1], [1.8, .1, -.1], [2.1, -2, 0], [1.9, -5, 0], [.9, -7.2, 0], [-.6, -7.2, 0], [-1.7, -5, 0], [-1.7, -2.6, -.2], [-1.35, -1, -Z], [-1.15, .1, .1], [-.95, 1.1, .75], [-.75, 2.1, .3], [.1, 2.7, -Z], [1, 2.3, 0], [.95, 1.2, .8], [.2, .3, .8], [-.45, -.1, .2], [-.55, -.95, -.6], [-.4, -2.2, -.3], [-.2, -3.8, 0]];

const NOD = {
  opt: () => ({ fire: [neted(mareste(OPT, 2.1, 1.7))], parti: [[.3, 1], [.43, 1]], pasi: [[0, 0, 0, .36], [0, 0, .36, .66], [0, 0, .66, 1], [0, -1, 1, 1]] }),
  'bucla-opt': () => {
    const P = neted(mareste(OPT, 2.5, 2.1)), t = P[P.length - 1][1];
    return { fire: [neted([...rar(paralel(P, .62)), [-1.5, t + 3, 0], [-1.35, t + 5.6, 0], [0, t + 6.8, 0], [1.35, t + 5.6, 0], [1.5, t + 3, 0], ...rar(paralel(P, -.62)).reverse()])], mod: 'dublu', parti: [[.13, .87], [.19, .81]], jumatate: 1, bare: [{ ax: 'z', c: [0, t + 5.1, 0], r: .55, fel: 'carabina', spre: [0, 1, 0] }], pasi: [[0, 0, 0, .3], [0, 0, .3, .58], [0, 0, .58, 1], [0, -1, 1, 1]] };
  },
  conexiune: () => {
    const P = neted(mareste(SIMPLU, 2.5, 2.1)), f = (s, x) => neted([[x * 17, -19, 0], [x * 8, -18.2, 0], ...rar(s).filter(p => p[1] > -14)]);
    return { fire: [f(paralel(P, .62), -1), f(paralel(P, -.62), 1)], pasi: [[0, 0, 0, .42], [0, 0, .42, .78], [0, 0, .78, 1], [0, -1, 1, 1]] };
  },
  bulina: () => ({ fire: [neted(mareste(BULINA, 2.1, 1.75))], fata: [0, 1], parti: [[.31, 1], [.43, 1]], bare: [{ ax: 'z', c: [.2, -14, 0], r: 1.1, fel: 'stalp' }, { ax: 'z', c: [1, -6.2, 0], r: 1.1, fel: 'ascuns' }], pasi: [[0, 0, 0, .33], [0, 0, .33, .7], [0, 0, .7, .85], [0, 0, .85, 1], [0, -1, 1, 1]] }),
  'bulina-dubla': () => {
    const k = 2.7, kz = 2.2, Q = [...BULINA.slice(0, 20), [-1.75, -2.6, -.2], [-1.25, -1.1, -Z], [-1, .1, .1]].map(([x, y, z], i) => (i > 6 && i < 11 ? [x * 1.15 - .1, y, z] : [x, y, z])), P = neted(mareste(Q, k, kz)), a = rar(paralel(P, .6)), b = rar(paralel(P, -.6)).reverse().slice(1);
    // vârful buclei: scos prin inel, desfăcut și adus în față peste nod, trecut pe dedesubt, urcat în spate, așezat pe după firele principale
    const V = [
      [[-1.25, 1.2, .9], [-1.35, 1.9, 1], [-1.35, 2.6, 1], [-1.2, 3.1, 1], [-1, 3.3, 1], [-.8, 3.1, 1], [-.65, 2.6, 1], [-.65, 1.9, 1], [-.65, 1.1, .95]],
      [[-1.5, .9, 1.4], [-2.6, .2, 1.8], [-3.2, -2.4, 1.8], [-2.6, -5.6, 1.8], [0, -7, 1.8], [2.7, -5.6, 1.8], [3.3, -2.4, 1.8], [2.3, .2, 1.8], [.4, .9, 1.4]],
      [[-1.5, 1, 1.2], [-2.9, .6, 1.2], [-3.7, -2.4, .6], [-3.2, -7.6, .2], [0, -9.6, 0], [3.2, -7.6, .2], [3.7, -2.4, .6], [2.6, .6, 1.2], [.5, 1, 1.2]],
      [[-1.5, 1.2, 1.1], [-2.8, 1.4, .5], [-3.3, -.4, -1], [-2.5, -3.2, -1.7], [0, -4.4, -1.7], [2.5, -3.2, -1.7], [3.2, -.4, -1], [2.4, 1.4, .5], [.6, 1.2, 1.1]],
      [[-1.25, 1.2, .85], [-1.25, 1.75, .6], [-1, 2.3, .25], [-.55, 2.8, -.4], [.1, 2.95, -.85], [.75, 2.75, -.4], [1.1, 2.2, .3], [1, 1.35, .9], [.3, .6, .95]]];
    return { stari: V.map(v => [neted([...a, ...mareste(v, k, kz), ...b], 0, 2)]), fire: [neted([...a, ...mareste(V[4], k, kz), ...b])], mod: 'dublu', parti: [[.44, .56], [.46, .54]], partiE: [(a.length - .5) / (a.length + b.length + 8), (a.length + 8.5) / (a.length + b.length + 8)], bare: [{ ax: 'z', c: [.4, -19, 0], r: 1.15, fel: 'stalp' }, { ax: 'z', c: [.2, -10, 0], r: 1.3, fel: 'ascuns' }], pasi: [[0, 0, 0, .55], [0, 0, .55, 1], [0, 2, 1, 1], [2, 4, 1, 1], [5, -1, 1, 1]] };
  },
  // fluture alpin legat pe palmă: trei spire; stânga trece peste celelalte două; noua stângă trece peste ele și se întoarce pe sub ele
  fluture: () => {
    const sp = (x0, x1) => [[x0 + .1, 3.9, 0], [x0 + .4, 3, -1.5], [(x0 + x1) / 2, 0, -1.7], [x1 - .4, -3, -1.5], [x1 - .1, -3.9, 0]], drept = (x, n) => Array.from({ length: n }, (_, i) => [x, -3 + 6 * i / (n - 1), 1.75]);
    const L1 = [[-1.2, -4, 2.2], [1.2, -3.4, 3.4], [3.6, -2.2, 3.2], [4.6, 0, 2.6], [3.6, 2.2, 3.2], [1.2, 3.4, 3.4], [-1.2, 4.1, 2.2]], L05 = [[-2.2, -4, 2.4], [-1.4, -3, 4.2], [-.4, -1.4, 5], [0, 0, 5.2], [-.4, 1.4, 5], [-1.4, 3, 4.2], [-2.2, 4, 2.4]];
    const M15 = [[0, -3, 1.6], [.6, -2.3, 3], [1.8, -1.8, 4.3], [3, -1.7, 4.6], [4.4, -1.6, 4.7], [6, -1.4, 4.6], [7.4, -.8, 4.4], [7.9, 0, 4.4], [7.4, .8, 4.4], [6, 1.4, 4.6], [4.4, 1.6, 4.7], [3, 1.7, 4.6], [1.8, 1.8, 4.3], [.6, 2.3, 3], [0, 3, 1.6]];
    const M2 = x => [[0, -3, 1.6], [1, -2.2, 3.4], [3, -1.9, 4.5], [5.2, -1.7, 4.4], [6.6, -1.1, 2.9], [5, -.75, 1.2], [1.5, -.75, 1.2], [x, 0, 1.2], [1.5, .75, 1.2], [5, .75, 1.2], [6.6, 1.1, 2.9], [5.2, 1.7, 4.4], [3, 1.9, 4.5], [1, 2.2, 3.4], [0, 3, 1.6]];
    const largit = x => { const m = M2(x); m.splice(7, 1, [x + 5, -.8, 1.2], [x + 1.6, -1.5, 1.2], [x, 0, 1.2], [x + 1.6, 1.5, 1.2], [x + 5, .8, 1.2]); return m; };
    const t = (L, M, R) => [[-2.6, -16, 0], [-2.4, -6, .8], ...L, ...sp(-2.2, 0), ...M, ...sp(0, 2.2), ...R, [2.4, 6, .8], [2.6, 16, 0]], R0 = drept(2.2, 7), R1 = R0.map(([x, y, z], i) => [x, y, z + Math.sin(i / 6 * Math.PI) * .9]);
    const inter = (p, q, k) => p.map((v, i) => v.map((w, j) => w + (q[i][j] - w) * k)), M0 = drept(0, 15), L0 = drept(-2.2, 7);
    const S = [t(L0, M0, R0), t(L05, M0, R0), t(L1, M0, R0), t(L1, inter(M0, M15, .55).map(([x, y, z]) => [x, y, z + 1]), R1), t(L1, M15, R1), t(L1, inter(M15, M2(3.4), .6), R1), t(L1, M2(3.4), R1), t(L1, M2(-6.5), R1)];
    return { stari: S.map(s => [neted(s, 0, 5)]), fire: [neted(t(L1, largit(-13), R1))], bare: [{ ax: 'z', c: [-11.6, 0, 0], r: .55, fel: 'carabina', spre: [-1, 0, 0] }], palma: 3, parti: [[.33, .67], [.33, .67]], partiE: [13.5 / 42, 28.5 / 42], jumatate: 1, pasi: [[0, 0, 0, 1], [0, 2, 1, 1], [2, 7, 1, 1], [8, -1, 1, 1]] };
  },
  prusik: () => ({ ...infas('y', 3, .9), mod: 'centru', pasi: [[0, 0, .06, .16], [0, 0, .16, .4], [0, 0, .4, .8], [0, 0, .8, 1], [0, -1, 1, 1]] }),
  lacatus: () => ({ ...infas('x', 1, 1.15), mod: 'centru', pasi: [[0, 0, .1, .42], [0, 0, .42, 1], [0, -1, 1, 1]] }),
  // klemheist: cordița dublă se înfășoară pe coardă, apoi capătul lung trece prin ochiul scurt de sus și se trage în jos
  klemheist: () => {
    const R = .9, r = R + .55, T = 3, p = 2.15, j = -T * p / 2, s = -j;
    const fir = d => [[d * .54, j - 11, 6.5], [d * .54, j - 3, 5.2], [d * .54, 0, 4.7], [d * .54, s - .6, 4.6], [d * .54, s + .7, 4.4], [d * .54, s + 1.3, 3.5], [d * .54, s + .6, 2.65], [d * .54, 0, 2.55], [d * .54, j - .3, 2.5], ...pebara('y', pasi([14, j - .4 + (d < 0 ? 0 : 1.05), r], [T * 360 - 70, s - .5 + (d < 0 ? 0 : 1.05), r], T * 12))];
    const ochi = [[-1.7, -.35, 2.2], [-1, -.25, 3.3], [0, -.2, 3.55], [1, -.1, 3.4], [2.1, .7, 2.6], [2.4, 1.7, 1.8], [1.8, 2.7, 1.8], [.9, 3.2, 2.1], [0, 3.2, 2.2], [-.9, 2.8, 1.9], [-1.5, 1.6, 1.3]].map(([x, y, z]) => [x, y + s, z]);
    return { fire: [neted([...fir(-1), ...ochi, ...fir(1).reverse()])], mod: 'centru', bare: [{ ax: 'y', c: [0, 0, 0], r: R, fel: 'coarda' }], pasi: [[0, 0, .06, .55], [0, 0, .55, 1], [0, -1, 1, 1]] };
  },
  // cabestan: două înfășurări în același sens, cu diagonala peste ambele capete
  cabestan: () => {
    const R = 1.15, r = R + .55, x = .56;
    return { fire: [neted([[-x - .3, -13, 3], [-x, -5, 2.6], ...pebara('x', [...pasi([-20, -x, r], [285, -x - .1, r], 16), [310, -x - .3, r + .35], [335, -x - .1, r + .95], [360, 0, r + 1.15], [385, x + .1, r + .95], [410, x + .3, r + .35], ...pasi([435, x + .1, r], [740, x, r], 16)]), [x, 5, 2.6], [x + .3, 13, 3]])], parti: [[.46, 1], [.47, 1]], bare: [{ ax: 'x', c: [0, 0, 0], r: R, fel: 'stalp' }], pasi: [[0, 0, 0, .5], [0, 0, .5, .74], [0, 0, .74, 1], [0, -1, 1, 1]] };
  },
  // semi-cabestan: coarda trece de două ori peste carabinieră, iar gulerul prinde doar firul încărcat
  'semi-cabestan': () => {
    const R = .58, r = R + .58;
    return { fire: [neted([[-2.4, -13, .8], [-1.75, -5, .9], ...pebara('x', [...pasi([-35, -1.65, r], [285, -.75, r + .1], 15), [320, -.55, r + .8], [350, .1, r + 1.35], [365, .65, r + 1.4], [350, 1.25, r + 1.3], [320, 1.75, r + .75], ...pasi([290, 1.85, r + .1], [-35, .7, r], 15)]), [.8, -5, .9], [1.1, -13, .6]].reverse())], parti: [[.39, 1], [.42, 1]], bare: [{ ax: 'x', c: [0, 0, 0], r: R, fel: 'carabina', spre: [0, 1, 0] }], pasi: [[0, 0, 0, .42], [0, 0, .42, .6], [0, 0, .6, 1], [0, -1, 1, 1]] };
  },
};
// prusik și lăcătuș: bucla de cordiță prinde suportul, iar firele ies pe sub punte; spirele se așază spre interior
function infas(ax, n, R) {
  const r = R + .55, p = 1.08, sus = .56 + (n - (n > 1 ? 1 : 0)) * p, k = n * 360;
  const H = s => pebara(ax, pasi([6, s * .56, r], [k - 40, s * sus, r], n * 14)), iese = s => (ax === 'y' ? [[1.2, s * .56 - 9, 13], [.3, s * .56 - 2.5, 5.5]] : [[s * .56, -12, 6], [s * .56, -3.6, 4.2]]);
  const punte = pebara(ax, [[k - 18, sus + .05, r + .35], [k - 5, sus * .8, r + 1.05], [k, 0, r + 1.35], [k - 5, -sus * .8, r + 1.05], [k - 18, -sus - .05, r + .35]]);
  return { fire: [neted([...iese(1), ...H(1), ...punte, ...H(-1).reverse(), ...iese(-1).reverse()])], bare: [{ ax, c: [0, 0, 0], r: R, fel: ax === 'y' ? 'coarda' : 'stalp' }] };
}

/* ---------- strângerea ---------- */
function strange({ fire, bare = [] }, cadre = 6, MAX = 9000) {
  const out = [], M = 8191, cap = new Int32Array(M + 1); let F = fire.map(f => egal(f, PAS)), n = 0, X, C, urm, fir, fix, rau = 0, maxim = 0;
  const pune = () => { n = F.reduce((s, f) => s + f.length, 0); X = new Float64Array(n * 3); C = new Int32Array(n * 3); urm = new Int32Array(n); fir = new Int32Array(n); fix = new Uint8Array(n); let k = 0; F.forEach((f, a) => f.forEach((p, i) => { X[k * 3] = p[0]; X[k * 3 + 1] = p[1]; X[k * 3 + 2] = p[2]; fir[k] = a; fix[k] = i === 0 || i === f.length - 1 ? 1 : 0; k++; })); };
  const scoate = () => { let k = 0; F = F.map(f => f.map(() => { const p = [X[k * 3], X[k * 3 + 1], X[k * 3 + 2]]; k++; return p; })); return F; };
  const lungime = () => { let L = 0; for (let i = 1; i < n; i++) if (fir[i] === fir[i - 1]) L += Math.hypot(X[i * 3] - X[i * 3 - 3], X[i * 3 + 1] - X[i * 3 - 2], X[i * 3 + 2] - X[i * 3 - 1]); return L; };
  const hash = (x, y, z) => ((x * 73856093) ^ (y * 19349663) ^ (z * 83492791)) & M, salveaza = () => out.push({ L: lungime(), F: scoate().map(f => f.map(p => [...p])) });
  pune(); salveaza(); let Lp = out[0].L, it = 0;
  for (; it < MAX; it++) {
    const k = it < 200 ? .18 : .45, V = X.slice();
    for (let i = 1; i < n - 1; i++) if (!fix[i]) for (let a = 0; a < 3; a++) X[i * 3 + a] = V[i * 3 + a] + ((V[i * 3 - 3 + a] + V[i * 3 + 3 + a]) / 2 - V[i * 3 + a]) * k;
    // coarda nu se poate îndoi oricât de strâns
    for (let i = 3; i < n - 3; i++) if (fir[i - 3] === fir[i + 3]) { const a = (i - 3) * 3, b = (i + 3) * 3, x = X[b] - X[a], y = X[b + 1] - X[a + 1], z = X[b + 2] - X[a + 2], l = Math.hypot(x, y, z); if (l < 1.2) { const d = (1.2 - l) / 2 / (l || 1) * .6; if (!fix[i - 3]) { X[a] -= x * d; X[a + 1] -= y * d; X[a + 2] -= z * d; } if (!fix[i + 3]) { X[b] += x * d; X[b + 1] += y * d; X[b + 2] += z * d; } } }
    for (let q = 0; q < 5; q++) {
      cap.fill(-1); rau = 0; for (let i = 0; i < n; i++) { const x = Math.floor(X[i * 3]), y = Math.floor(X[i * 3 + 1]), z = Math.floor(X[i * 3 + 2]), h = hash(x, y, z); C[i * 3] = x; C[i * 3 + 1] = y; C[i * 3 + 2] = z; urm[i] = cap[h]; cap[h] = i; }
      for (let i = 0; i < n; i++) for (let u = -1; u < 2; u++) for (let v = -1; v < 2; v++) for (let w = -1; w < 2; w++) {
        const cx = C[i * 3] + u, cy = C[i * 3 + 1] + v, cz = C[i * 3 + 2] + w;
        for (let j = cap[hash(cx, cy, cz)]; j >= 0; j = urm[j]) {
          if (j <= i || (fir[i] === fir[j] && j - i < 6) || C[j * 3] !== cx || C[j * 3 + 1] !== cy || C[j * 3 + 2] !== cz) continue;
          const x = X[j * 3] - X[i * 3], y = X[j * 3 + 1] - X[i * 3 + 1], z = X[j * 3 + 2] - X[i * 3 + 2], l2 = x * x + y * y + z * z; if (l2 >= 1 || l2 < 1e-9) continue;
          const l = Math.sqrt(l2), d = (1 - l) / 2 / l; if (1 - l > rau) rau = 1 - l; if (!fix[i]) { X[i * 3] -= x * d; X[i * 3 + 1] -= y * d; X[i * 3 + 2] -= z * d; } if (!fix[j]) { X[j * 3] += x * d; X[j * 3 + 1] += y * d; X[j * 3 + 2] += z * d; }
        }
      }
      for (const b of bare) { const [e, f] = b.ax === 'x' ? [1, 2] : b.ax === 'y' ? [0, 2] : [0, 1], m = b.r + .5; for (let i = 0; i < n; i++) if (!fix[i]) { const x = X[i * 3 + e] - b.c[e], y = X[i * 3 + f] - b.c[f], l = Math.hypot(x, y); if (l < m && l > 1e-6) { X[i * 3 + e] = b.c[e] + x / l * m; X[i * 3 + f] = b.c[f] + y / l * m; } } }
    }
    if (it > 60) maxim = Math.max(maxim, rau); if (it % 40 === 0) salveaza();
    if (it % 10 === 9) { F = scoate().map(f => egal(f, PAS)); pune(); }
    if (it % 100 === 99) { const L = lungime(); if (Lp - L < .02 && it > 600) break; Lp = L; }
  }
  salveaza(); const a = out[0].L, z = out[out.length - 1].L, K = Array.from({ length: cadre }, (_, i) => { const t = a + (z - a) * i / (cadre - 1); return out.reduce((b, o) => (Math.abs(o.L - t) < Math.abs(b.L - t) ? o : b)); }); K[0] = out[0]; K[cadre - 1] = out[out.length - 1];
  return { cadre: K.map(k => k.F), rau, maxim, L: [a, z], it };
}

/* ---------- verificare: determinantul nodului închis, numărat din trecerile văzute dintr-o parte ---------- */
export function determinant(P) {
  const X = [], c = Math.cos(.3712), s = Math.sin(.3712), Q = P.map(([x, y, z]) => [x * c - z * s, y * c + (x * s + z * c) * s * .3, x * s + z * c]), n = Q.length;
  for (let i = 0; i < n; i++) for (let j = i + 2; j < n; j++) {
    if (i === 0 && j === n - 1) continue; const a = Q[i], b = Q[(i + 1) % n], e = Q[j], f = Q[(j + 1) % n], d = (b[0] - a[0]) * (f[1] - e[1]) - (b[1] - a[1]) * (f[0] - e[0]); if (Math.abs(d) < 1e-12) continue;
    const t = ((e[0] - a[0]) * (f[1] - e[1]) - (e[1] - a[1]) * (f[0] - e[0])) / d, u = ((e[0] - a[0]) * (b[1] - a[1]) - (e[1] - a[1]) * (b[0] - a[0])) / d; if (t < 0 || t >= 1 || u < 0 || u >= 1) continue;
    X.push(a[2] + (b[2] - a[2]) * t > e[2] + (f[2] - e[2]) * u ? { o: i + t, u: j + u } : { o: j + u, u: i + t });
  }
  const m = X.length; if (m < 3) return 1; const jos = X.map(x => x.u).sort((a, b) => a - b), arc = v => { const k = jos.findIndex(w => w > v); return k < 0 ? 0 : k; };
  // la fiecare trecere: de două ori culoarea de sus = suma culorilor de jos
  const A = X.map(x => { const r = Array(m).fill(0n), k = jos.indexOf(x.u); r[arc(x.o)] += 2n; r[k] -= 1n; r[(k + 1) % m] -= 1n; return r; }).slice(1).map(r => r.slice(1)), K = m - 1; let semn = 1n, prev = 1n;
  for (let k = 0; k < K - 1; k++) { if (A[k][k] === 0n) { const r = A.findIndex((q, i) => i > k && q[k] !== 0n); if (r < 0) return 0; [A[k], A[r]] = [A[r], A[k]]; semn = -semn; } for (let i = k + 1; i < K; i++) for (let j = k + 1; j < K; j++) A[i][j] = (A[i][j] * A[k][k] - A[i][k] * A[k][j]) / prev; prev = A[k][k]; }
  return Math.abs(Number(semn * A[K - 1][K - 1]));
}
// închide un fir prin afara nodului: fiecare capăt iese pe direcția lui sau, dacă e în interiorul nodului, drept spre privitor
export function inchide(P, fata = [0, 0]) {
  const cap = (p, q, f) => (f ? [p[0], p[1], 90] : plus(p, min(p, q), 60 / lung(min(p, q)))), A = cap(P[0], P[2], fata[0]), B = cap(P[P.length - 1], P[P.length - 3], fata[1]); return [...P, B, [B[0], B[1], 140], [A[0], A[1] + .7, 141], A];
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const cer = process.argv.slice(2), R = existsSync(OUT) && cer.length ? JSON.parse(readFileSync(OUT, 'utf8')) : {}, intreg = f => f.flat().map(v => Math.round(v * 50));
  for (const [id, face] of Object.entries(NOD)) {
    if (cer.length && !cer.includes(id)) continue; const nod = { id, ...face() }, t = Date.now(), { cadre, rau, maxim, L, it } = strange(nod), n = nod.fire.map(f => Math.min(260, Math.max(110, Math.round(egal(f, .5).length)))), explicit = nod.stari || [];
    const stari = [...explicit, ...cadre.map(c => c.map((f, i) => egal(f, 1, n[i])))], ultim = stari.length - 1, d = c => c.map(f => determinant(egal(inchide(f, nod.fata), 1, 700))).join('/');
    R[id] = { mod: nod.mod || 'cap', bare: nod.bare || [], pasi: nod.pasi.map(([a, b, c, e]) => [a, b < 0 ? ultim : b, c, e]), stari: stari.map(s => s.map(intreg)) }; if (nod.palma) R[id].palma = nod.palma;
    if (nod.parti) R[id].parti = { larg: nod.parti[0], strans: nod.parti[1], explicit: nod.partiE || nod.parti[0], n: explicit.length };
    const jum = c => determinant(egal(inchide(c[0].slice(0, Math.floor(c[0].length / 2))), 1, 700));
    console.log(id.padEnd(14), `lungime ${L.map(x => x.toFixed(0)).join(' → ')}, ${it} pași, suprapunere ${rau.toFixed(3)} (cel mult ${maxim.toFixed(2)}), determinant ${d(cadre[0])} → ${d(cadre[cadre.length - 1])}`, nod.jumatate ? `jumătate ${jum(cadre[0])} → ${jum(cadre[cadre.length - 1])}` : '', `${((Date.now() - t) / 1000).toFixed(1)} s`);
  }
  writeFileSync(TMP ? `${TMP}/${cer.join('_') || 'toate'}.json` : OUT, JSON.stringify(TMP && cer.length ? Object.fromEntries(cer.map(c => [c, R[c]])) : R));
}
