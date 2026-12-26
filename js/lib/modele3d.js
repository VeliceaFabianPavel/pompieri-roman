// Toate modelele, după cod: uneltele desfăcute în piese și accesoriile simple.
import { Model, dist, col, hid, sorb, tgs, turbo, motopompa, tun, arac, sadac, tic } from './obiecte.js';
import { ACC } from './accesorii.js';
import { dep, foa, cil, grup, perne, scara, targa, vpp, mfl, p6 } from './obiecte2.js';
export const TOATE = { dist, col, hid, sorb, tgs, turbo, motopompa, tun, arac, sadac, tic, dep, foa, cil, grup, perne, scara, targa, vpp, mfl, p6 };
export const model = id => (TOATE[id] ? new Model(TOATE[id]) : new Model(M => M.parte([0, 0, 0], ACC[id] || ACC.altul)));
