// Oameni 3D construiți din articulații: pompier cu ARAC, paramedic, victimă. Punctele sunt [x, y, z] în metri, iar omul privește spre +x.
import { T, Corp } from './forme.js';
const V = a => new T.Vector3(...a), L = (a, b, k) => a.map((x, i) => x + (b[i] - x) * k);

// gen = genunchi, pic = gleznă, varf = vârful bocancului; s = stânga (z negativ), d = dreapta
export const POZE = {
  genunchi: { baz: [0, .5, 0], gat: [.17, .98, 0], cap: [.29, 1.13, 0], soldS: [.02, .5, -.11], genS: [.42, .5, -.15], picS: [.4, .09, -.15], varfS: [.56, .05, -.16], soldD: [0, .48, .11], genD: [.14, .09, .16], picD: [-.27, .1, .17], varfD: [-.33, .05, .17], umS: [.15, .91, -.19], cotS: [.38, .74, -.23], manS: [.62, .79, -.03], umD: [.13, .91, .19], cotD: [.12, .66, .27], manD: [.38, .7, .09] },
  drept: { baz: [0, .92, 0], gat: [.03, 1.45, 0], cap: [.07, 1.62, 0], soldS: [0, .92, -.1], genS: [.04, .5, -.12], picS: [-.02, .1, -.12], varfS: [.15, .05, -.13], soldD: [0, .92, .1], genD: [.05, .5, .12], picD: [0, .1, .12], varfD: [.17, .05, .13], umS: [.02, 1.37, -.2], cotS: [.02, 1.1, -.27], manS: [.2, .96, -.2], umD: [.02, 1.37, .2], cotD: [.02, 1.1, .27], manD: [.2, .96, .2] },
  tarat: { baz: [-.1, .46, 0], gat: [.42, .56, 0], cap: [.6, .62, 0], soldS: [-.1, .46, -.11], genS: [-.02, .08, -.14], picS: [-.42, .1, -.14], varfS: [-.52, .05, -.14], soldD: [-.1, .46, .11], genD: [-.22, .08, .14], picD: [-.62, .1, .14], varfD: [-.72, .05, .14], umS: [.4, .52, -.19], cotS: [.5, .28, -.24], manS: [.72, .05, -.2], umD: [.4, .52, .19], cotD: [.38, .26, .24], manD: [.5, .05, .22] },
  culcat: { baz: [0, .14, 0], gat: [.56, .16, 0], cap: [.74, .15, 0], soldS: [0, .12, -.1], genS: [-.44, .2, -.13], picS: [-.84, .09, -.13], varfS: [-.88, .23, -.16], soldD: [0, .12, .1], genD: [-.42, .12, .18], picD: [-.82, .09, .2], varfD: [-.86, .22, .25], umS: [.48, .13, -.2], cotS: [.24, .08, -.32], manS: [0, .07, -.3], umD: [.48, .13, .2], cotD: [.4, .07, .44], manD: [.62, .07, .56] },
  asezat: { baz: [0, .12, 0], gat: [-.1, .62, 0], cap: [-.09, .79, 0], soldS: [0, .12, -.1], genS: [.42, .16, -.13], picS: [.78, -.2, -.13], varfS: [.95, -.18, -.14], soldD: [0, .12, .1], genD: [.42, .16, .13], picD: [.78, -.2, .13], varfD: [.95, -.18, .14], umS: [-.09, .54, -.19], cotS: [.06, .3, -.26], manS: [.26, .24, -.14], umD: [-.09, .54, .19], cotD: [.06, .3, .26], manD: [.26, .24, .14] },
};
const membru = (P, a, b, r0, r1, m) => { P.teava([a, b], u => r0 + (r1 - r0) * u, m, { n: 12, des: 2 }); P.sfera(r1 * 1.01, ...b, m, [1, 1, 1], 12); };
const dunga = (P, a, b, k, r, m, l = .045) => { const d = Math.hypot(...b.map((x, i) => x - a[i])), h = l / d / 2; P.teava([L(a, b, k - h), L(a, b, k + h)], r, m, { n: 12, des: 1 }); };
// întoarce lucrul pe direcția a → b, cu fața spre +x
const drept = (a, b) => { const y = V(b).sub(V(a)).normalize(), z = new T.Vector3(0, 0, 1), x = new T.Vector3().crossVectors(y, z).normalize(); z.crossVectors(x, y); const e = new T.Euler().setFromRotationMatrix(new T.Matrix4().makeBasis(x, y, z)); return [e.x, e.y, e.z]; };

// o: haine, dungi (true = benzi reflectorizante), casca, arac, bocanci, manusi, par
export function om(P, j, o = {}) {
  const h = o.haine || '#27333f', h2 = o.pantaloni || h, b = o.bocanci || '#15191c', m = o.manusi || (o.arac ? '#1b1f22' : 'piele'), gro = o.gros ?? (o.arac ? 1.14 : 1), D = '#dfe534', A = '#dbe1e4';
  for (const s of ['S', 'D']) {
    membru(P, j['sold' + s], j['gen' + s], .084 * gro, .066 * gro, h2); membru(P, j['gen' + s], j['pic' + s], .064 * gro, .055 * gro, h2); P.sfera(.085 * gro, ...j['sold' + s], h2, [1, 1, 1], 12); if (o.dungi) { dunga(P, j['gen' + s], j['pic' + s], .55, .064 * gro, D); dunga(P, j['gen' + s], j['pic' + s], .55, .0645 * gro, A, .018); }
    const g = j['pic' + s], v = j['varf' + s]; P.teava([L(v, g, 1.25), g, v], u => .052 + .008 * Math.sin(u * 3), b, { n: 12, des: 3 }); P.sfera(.058, ...v, b, [1, .8, .85], 12);
    membru(P, j['um' + s], j['cot' + s], .058 * gro, .05 * gro, h); membru(P, j['cot' + s], j['man' + s], .05 * gro, .042 * gro, h); P.sfera(.068 * gro, ...j['um' + s], h, [1, 1, 1], 12); if (o.dungi) { dunga(P, j['cot' + s], j['man' + s], .55, .051 * gro, D, .04); dunga(P, j['cot' + s], j['man' + s], .55, .0515 * gro, A, .016); } P.sfera(.048, ...j['man' + s], m, [1.15, .8, .9], 12);
  }
  const lung = Math.hypot(...j.gat.map((x, i) => x - j.baz[i])), r = drept(j.baz, j.gat), k = lung / .5;
  P.la(j.baz, r, () => {
    P.strung([[0, -.1], [.1, -.09], [.15, -.03], [.158, .06], [.15, .16], [.168, .3], [.172, .4], [.13, .48], [.07, .53], [0, .54]].map(([a, y]) => [a * gro, y * k]), 0, 0, 0, h, 'y', 22); if (o.dungi) for (const y of [.1, .3]) { P.cil(.171 * gro, .05, 0, y * k, 0, D, 'y', .173 * gro, 22); P.cil(.1725 * gro, .02, 0, y * k, 0, A, 'y', .1745 * gro, 22); }
    if (o.arac) { P.cutie(.05, .48 * k, .26, -.175 * gro, .24 * k, 0, 'negru', .02); P.la([-.275 * gro, .22 * k, 0], [0, 0, 0], () => { P.strung([[0, -.27], [.045, -.265], [.078, -.23], [.084, -.18], [.084, .19], [.07, .24], [.03, .265], [.024, .3], [0, .3]], 0, 0, 0, o.arac === true ? '#e7b70d' : o.arac, 'y', 20); P.cutie(.18, .03, .19, .03, -.1, 0, 'negru', .008); P.cutie(.18, .03, .19, .03, .12, 0, 'negru', .008); P.cil(.03, .06, 0, -.29, 0, 'otel'); }); for (const z of [-.1, .1]) P.teava([[-.14 * gro, .46 * k, z], [0, .5 * k, z * 1.05], [.15 * gro, .4 * k, z], [.165 * gro, .2 * k, z * 1.1], [.09 * gro, .05 * k, z * 1.6]], .016, 'negru', { n: 6, des: 4 }); }
  }, [.82, 1, 1.12]);
  const cu = L(j.gat, j.cap, .5); P.teava([L(j.gat, j.cap, -.1), cu], .056, o.arac ? '#1f2428' : 'piele', { n: 12, des: 1 });
  P.la(j.cap, o.culcat ? [0, 0, r[2]] : [0, 0, (o.privire ?? r[2] * .3)], () => {
    if (o.arac) { P.sfera(.104, 0, -.005, 0, '#1b1f22', [1.02, 1.12, .92], 18); P.sfera(.09, .035, -.012, 0, '#0f1518', [.92, 1.02, .98], 18); P.cil(.034, .06, .128, -.075, 0, '#2a3136', 'x', .028, 14); P.strung([[.118, -.09], [.133, -.1], [.128, -.02], [.118, .02]], -.012, 0, 0, '#23292e', 'y', 20); }
    else { P.sfera(.098, 0, 0, 0, 'piele', [.98, 1.16, .84], 20); P.sfera(.016, .099, -.012, 0, 'piele', [1, 1.2, 1], 8); P.sfera(.102, -.014, .028, 0, o.par || '#3c2a20', [.98, 1.06, .88], 18); for (const z of [-.034, .034]) P.sfera(.0095, .088, .018, z, '#221a16', [.5, 1, 1], 8); }
    if (o.casca) { const c = o.casca; P.strung([[.146, 0], [.15, .03], [.14, .078], [.108, .118], [.06, .142], [0, .15]], -.004, .008, 0, c, 'y', 26); P.strung([[.144, -.004], [.156, -.002], [.158, .008], [.15, .014]], -.004, .008, 0, c, 'y', 26); P.cutie(.24, .022, .03, -.004, .15, 0, c, .01, [0, 0, 0]); P.la([.02, .028, 0], [0, 0, -.12], () => P.strung([[.1, -.092], [.128, -.06], [.142, 0], [.141, .038]].map(([a, y]) => [a, y]), 0, 0, 0, '#d3a02a', 'y', 26), [1, 1, .94]); }
  });
}
// un grup gata de pus în scenă
export function figura(poza, o, plus) { const P = new Corp(); om(P, { ...POZE[poza], ...o?.j }, o); plus?.(P); return P; }
