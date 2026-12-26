// Urmele accidentului: funcții care împing punctele caroseriei. Fiecare primește poziția din mașina întreagă și adaugă deplasarea.
import { ne, cl, mix } from './simtabla.js';
const cuta = u => 1 - 2 * Math.abs(Math.sin(u)) ** .85, zg = (x, y, z) => .5 * cuta(5.7 * x + 1.7 * Math.sin(4.3 * y + 3.1 * z + .4) + 1.3) + .34 * cuta(6.9 * z + 4.6 * y + 1.5 * Math.sin(4.9 * x + .7) + .4) + .16 * Math.sin(17 * x + 3) * Math.sin(15 * y + 19 * z);

// adâncitură: c = centrul, d = direcția, h = adâncimea, r = razele pe cele trei axe, z = cât de mototolit
export const lovitura = (c, d, h, r, z = .2, doar = null) => { const L = Math.hypot(...d), D = d.map(v => v / L); return (x, y, w, tag, o) => { if (doar && !doar(tag)) return; const q = ((x - c[0]) / r[0]) ** 2 + ((y - c[1]) / r[1]) ** 2 + ((w - c[2]) / r[2]) ** 2; if (q >= 1) return; const f = (1 - q) ** 2, n = zg(x, y, w), k = h * f * (1 + z * n), u = h * z * .8 * Math.sqrt(q) * (1 - q); o[0] += D[0] * k + u * zg(w + 3, x, y + 2); o[1] += D[1] * k + u * n; o[2] += D[2] * k + u * zg(y, w, x + 5); }; };
// botul strivit: D(z) = cât intră la fiecare lățime, sus = cât se ridică îndoitura capotei
const bot = (c, D, sus = .24) => { const x0 = c.ux + .12, L = c.f - x0; return (x, y, z, tag, o) => {
  const k = (x - x0) / L; if (k <= 0) return; const q = cl(k), d = D(z), m = d * q ** 1.45, i = q * (1 - .55 * q), cp = tag === 'capota', n = zg(x, cp ? 0 : y * .8, z); o[0] -= m + d * .16 * i * n;
  if (cp) { const v = Math.sin(PI * ne(.04, .98, q)) ** 1.6; o[1] += sus * (d / .5) * v * (1 + .18 * n) - .05 * ne(.7, 1, q); o[2] += z * -.04 * q; } else { const l = Math.sign(z) * ne(.3, .8, Math.abs(z)); o[2] += l * d * (.13 * Math.sin(q * 9.5 + .4) * i + .1 * i * zg(z, x, y)); o[1] += d * (.12 * i * zg(y, z, x) - .1 * q * q * (y > .5 ? 1 : .2)); }
}; }, PI = Math.PI;

export const AVARII = {
  intacta: () => ({ camp: [] }),
  // impact frontal decalat spre șofer: bordul coboară peste picioare
  frontal: c => ({ camp: [bot(c, z => mix(.3, .56, ne(.45, -.35, z))), lovitura([c.ux, c.br - .28, -c.W], [-1, .05, -.35], .055, [.55, .5, .4], .5)], fisuri: [[.3, .55, 1.1], [.62, .38, .5]], bord: [-.2, -.05, 0], lichid: [c.f - .75, -.25] }),
  // în stâlp: intrare îngustă și adâncă
  stalp: c => ({ camp: [bot(c, z => .1 + .74 * Math.exp(-(((z + .3) / .38) ** 2)), .2), lovitura([c.ux, c.br - .28, -c.W], [-1, .05, -.35], .06, [.55, .5, .4], .5)], fisuri: [[.32, .5, 1.2]], bord: [-.22, -.055, 0], lichid: [c.f - .85, -.3], stalp: [c.f - .69, -.3] }),
  // lateral, în ușa șoferului: stâlpul B și ambele uși intră în habitaclu
  lateral: c => ({ camp: [lovitura([-.12, c.br - .4, -c.W], [0, .03, 1], .27, [1.2, .74, .7], .22), lovitura([.42, c.br - .3, -c.W], [0, 0, 1], .09, [.4, .34, .5], .5)] }),
  // zgâriată pe o latură: ușa șoferului nu se mai deschide
  usa: c => ({ camp: [lovitura([c.ux - .1, c.br - .36, -c.W], [-.25, 0, 1], .1, [.75, .4, .4], .45), lovitura([c.of + .3, c.br - .42, -c.W], [-.3, 0, 1], .12, [.6, .36, .4], .5)] }),
  // rostogolită și ajunsă pe roți: plafonul turtit spre dreapta față
  rasturnat: c => ({ camp: [lovitura([.15, c.yp[2][1] + .06, .4], [-.12, -1, -.22], .22, [1.45, .56, .95], .22), lovitura([-.2, c.br - .3, c.W], [0, -.1, -1], .06, [1.5, .5, .4], .6)], fisuri: [[.72, .2, 1.3], [.4, .5, .6]] }),
};
