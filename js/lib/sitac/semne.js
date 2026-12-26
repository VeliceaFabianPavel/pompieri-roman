// Semnele de pe hartă. Aceeași descriere se desenează și în listă (SVG), și pe hartă (canvas).
import { raw, esc } from '../dom.js';

export const CUL = { foc: '#c4141d', apa: '#0a5cb0', med: '#08733f', chim: '#f28c0f', cmd: '#5b3494', ink: '#10171c', gal: '#ffcc2e', alb: '#fff', gri: '#6b7a84' };
const K = CUL.ink, W = '#fff';
// forma plăcii, pe o grilă de 48
const F = {
  drept: 'M6 11h36a2 2 0 0 1 2 2v22a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V13a2 2 0 0 1 2-2z', rond: 'M24 5a19 19 0 1 1 0 38a19 19 0 1 1 0-38z', patrat: 'M9 7h30a2 2 0 0 1 2 2v30a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2z',
  tri: 'M22.200 5.500a2.100 2.100 0 0 1 3.600 0L45.500 39a2.100 2.100 0 0 1-1.800 3.200H4.300A2.100 2.100 0 0 1 2.500 39z', romb: 'M22.600 3.200a2 2 0 0 1 2.800 0l19.400 19.400a2 2 0 0 1 0 2.800L25.400 44.800a2 2 0 0 1-2.800 0L3.200 25.400a2 2 0 0 1 0-2.800z',
  stea: 'M24 2l4.600 9.300 8.700-5.700-.600 10.300 10.300.700-7 7.400 7 7.400-10.300.700.600 10.300-8.700-5.700L24 46l-4.600-9.300-8.700 5.700.600-10.300-10.300-.700 7-7.400-7-7.400 10.300-.700-.600-10.300 8.700 5.700z',
};
const S = (t, g, tone, sh, o = {}) => ({ t, g, tone, sh, ...o });
export const SEMNE = {
  // mijloace: L și W sunt lungimea și lățimea reală, în metri
  at4: S('AT 4003', 'mij', 'ink', 'veh', { m: 'at', L: 7.6, W: 2.5, apa: 4000, k: 'autospeciala cisterna apa spuma asas' }), at5: S('AT 5503', 'mij', 'ink', 'veh', { m: 'at', L: 8.1, W: 2.5, apa: 5500, k: 'autospeciala cisterna apa spuma asas' }), at10: S('AT 10000', 'mij', 'ink', 'veh', { m: 'at', L: 9.2, W: 2.55, apa: 10000, k: 'autospeciala cisterna mare apa' }),
  ascara: S('Autoscară', 'mij', 'ink', 'veh', { m: 'scara', L: 10.4, W: 2.5, k: 'scara inaltime platforma' }), desc: S('Descarcerare', 'mij', 'ink', 'veh', { m: 'desc', L: 7.6, W: 2.5, k: 'accident foarfeca' }), smurd: S('SMURD', 'mij', 'ink', 'veh', { m: 'amb', L: 6.3, W: 2.1, k: 'ambulanta terapie' }), saj: S('Ambulanță SAJ', 'mij', 'ink', 'veh', { m: 'amb', L: 6, W: 2.1, k: 'ambulanta' }),
  cont: S('Container', 'mij', 'ink', 'veh', { m: 'cont', L: 8.4, W: 2.5, k: 'container charvat multirisc' }), cmdo: S('Mașină comandă', 'mij', 'ink', 'veh', { m: 'auto', L: 4.4, W: 1.8, k: 'duster autoturism' }), pol: S('Poliție', 'mij', 'ink', 'veh', { m: 'pol', L: 4.6, W: 1.85 }), jand: S('Jandarmerie', 'mij', 'ink', 'veh', { m: 'duba', L: 5.9, W: 2.1 }), util: S('Utilaj', 'mij', 'ink', 'veh', { m: 'util', L: 8, W: 2.6, k: 'excavator buldozer macara' }), eli: S('Elicopter', 'mij', 'ink', 'veh', { m: 'eli', L: 12, W: 11 }),
  binom: S('Binom', 'mij', 'ink', 'rond', { ic: 'users', nr: 1, k: 'echipa servanti pompieri' }),
  poa: S('POA', 'cmd', 'cmd', 'drept', { x: 'POA', d: 'Punct operativ avansat' }), prm: S('PRM', 'cmd', 'cmd', 'drept', { x: 'PRM', d: 'Punct de regrupare a mijloacelor' }), ocz: S('OCZ', 'cmd', 'cmd', 'drept', { x: 'OCZ', d: 'Ofițer de coordonare a zonei' }), ci: S('Comandant', 'cmd', 'cmd', 'drept', { x: 'CI', d: 'Comandantul intervenției' }), sect: S('Sector', 'cmd', 'cmd', 'rond', { x: 'S', auto: 1 }),
  foc: S('Focar', 'foc', 'foc', 'rond', { ic: 'flame', sursa: 1, k: 'incendiu flacara' }), expl: S('Explozie', 'foc', 'foc', 'stea', { sursa: 1 }), acc: S('Accident', 'foc', 'foc', 'romb', { ic: 'car-crash', k: 'rutier coliziune' }), prab: S('Prăbușire', 'foc', 'foc', 'romb', { ic: 'building', k: 'colaps daramare' }), inun: S('Inundație', 'foc', 'foc', 'romb', { ic: 'swimming', k: 'apa inec' }), orig: S('Loc de început', 'foc', 'foc', 'rond', { x: '0', gol: 1, k: 'origine' }),
  onu: S('Substanță', 'per', 'chim', 'placa', { sursa: 1, k: 'onu adr chimic toxic periculoasa' }), gen: S('Pericol', 'per', 'gal', 'tri', { x: '!' }), elec: S('Curent electric', 'per', 'gal', 'tri', { ic: 'bolt', k: 'electrocutare inalta tensiune' }), gaz: S('Gaze, GPL', 'per', 'gal', 'tri', { x: 'GAZ', k: 'metan' }), but: S('Butelii', 'per', 'gal', 'tri', { ic: 'butelie', k: 'gpl oxigen acetilena' }), tox: S('Toxic', 'per', 'gal', 'tri', { ic: 'skull' }), radio: S('Radioactiv', 'per', 'gal', 'tri', { ic: 'radioactive' }), bio: S('Biologic', 'per', 'gal', 'tri', { ic: 'biohazard' }), colaps: S('Risc de prăbușire', 'per', 'gal', 'tri', { ic: 'building', k: 'colaps' }), bat: S('Baterie litiu', 'per', 'gal', 'tri', { ic: 'battery-1', k: 'electrica acumulator' }), pv: S('Fotovoltaice', 'per', 'gal', 'tri', { ic: 'panou', k: 'panouri solare' }),
  vr: S('Roșu', 'med', 'foc', 'rond', { x: 'R', nr: 1, v: 'rosu', d: 'Victimă, cod roșu' }), vg: S('Galben', 'med', 'gal', 'rond', { x: 'G', nr: 1, v: 'galben', d: 'Victimă, cod galben' }), vv: S('Verde', 'med', 'med', 'rond', { x: 'V', nr: 1, v: 'verde', d: 'Victimă, cod verde' }), vn: S('Negru', 'med', 'ink', 'rond', { x: 'N', nr: 1, v: 'negru', d: 'Victimă, cod negru' }), pma: S('PMA', 'med', 'med', 'drept', { x: 'PMA', d: 'Punct medical avansat' }), prv: S('PRV', 'med', 'med', 'drept', { x: 'PRV', d: 'Punct de regrupare a victimelor' }), cai: S('CAI', 'med', 'med', 'drept', { x: 'CAI', d: 'Centru de asistență a implicaților' }), adun: S('Loc de adunare', 'med', 'med', 'patrat', { ic: 'users', k: 'evacuati' }), eliz: S('Aterizare', 'med', 'med', 'rond', { x: 'H', gol: 1, k: 'elicopter heliport' }),
  hid: S('Hidrant', 'apa', 'apa', 'rond', { x: 'H' }), alim: S('Sursă de apă', 'apa', 'apa', 'rond', { ic: 'droplet', k: 'alimentare rau lac bazin' }), dis: S('Distribuitor', 'apa', 'apa', 'patrat', { ic: 'dis' }), teava: S('Țeavă', 'apa', 'apa', 'rond', { ic: 'teava', debit: 200 }), tun: S('Tun de apă', 'apa', 'apa', 'patrat', { ic: 'teava', debit: 1600 }), pompa: S('Motopompă', 'apa', 'apa', 'patrat', { ic: 'engine' }), vent: S('Ventilator', 'apa', 'apa', 'patrat', { ic: 'wind', k: 'vpp ventilare' }),
  intr: S('Intrare', 'rep', 'ink', 'patrat', { ic: 'door', k: 'acces usa' }), scari: S('Casa scării', 'rep', 'ink', 'patrat', { ic: 'trepte' }), rgaz: S('Robinet gaz', 'rep', 'ink', 'patrat', { x: 'RG' }), tab: S('Tablou electric', 'rep', 'ink', 'patrat', { ic: 'bolt' }), cheie: S('Acces închis', 'rep', 'ink', 'patrat', { ic: 'lock', k: 'poarta bariera cheie' }), pin: S('Reper', 'rep', 'ink', 'rond', { ic: 'flag' }), text: S('Text', 'rep', 'ink', 'text', {}),
  car: S('Mașină', 'imp', 'gri', 'veh', { m: 'auto', L: 4.4, W: 1.8, k: 'autoturism implicat' }), ev: S('Mașină electrică', 'imp', 'gri', 'veh', { m: 'ev', L: 4.5, W: 1.85, k: 'hibrid baterie' }), tir: S('Camion', 'imp', 'gri', 'veh', { m: 'tir', L: 16.5, W: 2.55, k: 'tir cisterna remorca' }), bus: S('Autobuz', 'imp', 'gri', 'veh', { m: 'bus', L: 12, W: 2.55, k: 'autocar microbuz' }), tren: S('Vagon', 'imp', 'gri', 'veh', { m: 'bus', L: 24, W: 2.9, k: 'tren cale ferata' }),
};
export const GRUPE = { mij: 'Mijloace', cmd: 'Comandă', foc: 'Eveniment', per: 'Pericole', med: 'Oameni', apa: 'Apă', rep: 'Repere', imp: 'Vehicule implicate' };
const PROPRII = { butelie: ['M9 7h6a3 3 0 0 1 3 3v9a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2v-9a3 3 0 0 1 3-3zM12 7V3.500M9.500 3.500h5M6 13h12'], panou: ['M5 5h14l2 11H3zM12 5v11M4 10.500h16M12 16v4M8 20h8'], dis: ['M12 21v-7M12 14L5 7M12 14V4M12 14l7-7M3 9l4-4M17 5l4 4M9 4h6M9 21h6'], trepte: ['M3 20h5v-5h5v-5h5V5h3'] };

// vehicule văzute de sus, în centimetri, cu fața în sus
const cruce = (y, r) => `M${-r / 3} ${y - r}h${r * 2 / 3}v${r * 2 / 3}h${r * 2 / 3}v${r * 2 / 3}h${-r * 2 / 3}v${r * 2 / 3}h${-r * 2 / 3}v${-r * 2 / 3}h${-r * 2 / 3}v${-r * 2 / 3}h${r * 2 / 3}z`;
const cutie = (x, y, w, h, a = 12, b = a) => `M${x + a} ${y}h${w - 2 * a}q${a} 0 ${a} ${a}v${h - a - b}q0 ${b} ${-b} ${b}h${-(w - 2 * b)}q${-b} 0 ${-b} ${-b}v${-(h - a - b)}q0 ${-a} ${a} ${-a}z`;
function vehicul(s, culoare) {
  const w = s.W * 100, l = s.L * 100, x = -w / 2, y = -l / 2, B = culoare, o = [], p = (d, f, st, sw) => o.push([d, f, st, sw]);
  if (s.m === 'eli') { p('M-60 -330q60 -90 120 0l24 200q-10 90 -54 150l-10 480h-40l-10 -480q-44 -60 -54 -150z', B, W, 26); p('M-100 480h200', 0, B, 40); p('M-520 -140h1040M0 -660v1040', 0, B, 34); p('M-34 -290q34 -44 68 0l10 60h-88z', W); return o; }
  if (s.m === 'util') { p(cutie(x, y + 260, 55, l - 260, 14), B, W, 22); p(cutie(-x - 55, y + 260, 55, l - 260, 14), B, W, 22); p(cutie(x + 45, y + 300, w - 90, l - 340, 20), B, W, 18); p(`M-30 ${y + 380}V${y + 60}h60V${y + 380}`, B, W, 18); p(`M-80 ${y}h160v70h-160z`, B, W, 18); p(cutie(-70, y + 360, 90, 110, 10), W); return o; }
  const mic = ['auto', 'ev', 'pol'].includes(s.m), cab = s.m === 'tir' ? 230 : s.m === 'bus' ? 90 : s.m === 'amb' || s.m === 'duba' ? 190 : 200;
  if (s.m === 'tir') { p(cutie(x, y, w, cab, 40, 14), B, W, 24); p(cutie(x, y + cab + 40, w, l - cab - 40, 10), B, W, 24); p(`M${x + 24} ${y + 44}h${w - 48}l-12 46h${-(w - 72)}z`, W); return o; }
  p(cutie(x, y, w, l, mic ? 52 : 34, mic ? 40 : 12), B, W, 24);
  p(`M${x + 24} ${y + (mic ? 118 : 40)}h${w - 48}l${mic ? -18 : -10} ${mic ? 56 : 44}h${-(w - (mic ? 84 : 68))}z`, W);
  if (mic) p(`M${x + 34} ${-y - 62}h${w - 68}l-10 -44h${-(w - 88)}z`, W); else if (s.m !== 'bus') p(`M${x} ${y + cab}h${w}`, 0, W, 9);
  const c = (y + cab - y) / 2 + (mic ? 0 : 10);
  if (s.m === 'at') p(`M0 ${c - 95}c34 46 62 78 62 116a62 62 0 0 1-124 0c0-38 28-70 62-116z`, W);
  if (s.m === 'scara') { p(`M-52 ${y + cab - 60}V${-y - 40}M52 ${y + cab - 60}V${-y - 40}`, 0, W, 16); for (let i = y + cab; i < -y - 50; i += 62) p(`M-52 ${i}h104`, 0, W, 12); }
  if (s.m === 'desc') p(`M-70 ${c + 110}L0 ${c + 10}L70 ${c + 110}M-64 ${c - 100}Q-78 ${c - 30} 0 ${c + 10}Q78 ${c - 30} 64 ${c - 100}`, 0, W, 26);
  if (s.m === 'amb') p(cruce(c, 82), W);
  if (s.m === 'cont') { p(cutie(x + 26, y + cab + 26, w - 52, l - cab - 52, 4), 0, W, 12); p(`M${x + 26} ${y + cab + 26}L${-x - 26} ${-y - 26}M${-x - 26} ${y + cab + 26}L${x + 26} ${-y - 26}`, 0, W, 10); }
  if (s.m === 'pol') p(`M-62 14h124v36h-124z`, W); if (s.m === 'duba') p(`M${x + 40} ${c}h${w - 80}`, 0, W, 20);
  if (s.m === 'ev') p(`M14 -60l-52 78h36l-14 58 54 -80h-36z`, W);
  if (s.m === 'bus') p(`M${x + 50} ${y + 200}h${w - 100}M${x + 50} 0h${w - 100}M${x + 50} ${-y - 160}h${w - 100}`, 0, W, 14);
  return o;
}

let ICP = null; // liniile pictogramelor, citite din sprite
export async function pregateste() {
  if (!ICP) { ICP = { ...PROPRII }; const d = new DOMParser().parseFromString(await (await fetch('icons/sprite.svg')).text(), 'image/svg+xml'); d.querySelectorAll('symbol').forEach(s => { ICP[s.id] ||= [...s.querySelectorAll('path:not([stroke=none])')].map(p => p.getAttribute('d')); }); }
  try { await Promise.all([document.fonts.load('800 20px "Sofia Sans Condensed"', 'AȘȚ'), document.fonts.load('700 16px "Sofia Sans"', 'aăș')]); } catch { /* rămâne fontul sistemului */ }
}
// stil: plin (există acum) sau gol, cu contur întrerupt (planificat)
const desen = (s, plan) => { const c = CUL[s.tone], gal = s.tone === 'gal' || s.tone === 'chim', gol = plan || s.gol; return { f: gol && !gal ? W : c, m: gal ? K : c, g: gal ? K : gol ? c : W, dash: plan ? [5, 3.6] : null, gal }; };
const marime = x => (x.length > 2 ? 15.5 : x.length === 2 ? 20 : 25);
const jos = s => (s.sh === 'tri' ? 4.5 : 0);

export function semnSvg(id, o = {}) {
  const s = SEMNE[id], d = desen(s, o.p);
  if (s.sh === 'veh') { const l = Math.max(s.L, 4) * 100 + 40, w = Math.max(s.W * 100 + 40, l * .3); return raw(`<svg class="semn semn--v" viewBox="${-l / 2} ${-w / 2} ${l} ${w}" aria-hidden="true"><g transform="rotate(90)">${vehicul(s, CUL[s.tone]).map(([p, f, st, sw]) => `<path d="${p}" fill="${f || 'none'}" ${st ? `stroke="${st === W && f ? 'none' : st}" stroke-width="${sw}"` : ''} stroke-linejoin="round"/>`).join('')}</g></svg>`); }
  if (s.sh === 'text') return raw('<svg class="semn" viewBox="0 0 48 48" aria-hidden="true"><path d="M11 14V10h26v4M24 10v28M18 38h12" fill="none" stroke="currentColor" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/></svg>');
  if (s.sh === 'placa') return raw(`<svg class="semn" viewBox="0 0 48 48" aria-hidden="true"><path d="M3 9h42v30H3z" fill="${CUL.chim}" stroke="${K}" stroke-width="2.6"/><path d="M3 24h42" stroke="${K}" stroke-width="2.4"/><text x="24" y="20.500" class="semn__t" font-size="13" text-anchor="middle">${esc(o.hin || '33')}</text><text x="24" y="36" class="semn__t" font-size="13" text-anchor="middle">${esc(o.un || '1203')}</text></svg>`);
  const ic = s.ic && ICP?.[s.ic];
  return raw(`<svg class="semn" viewBox="0 0 48 48" aria-hidden="true"><path d="${F[s.sh]}" fill="${d.f}" stroke="${d.m}" stroke-width="3" stroke-linejoin="round" ${d.dash ? 'stroke-dasharray="5 3.600"' : ''}/>${ic ? `<g transform="translate(${s.sh === 'tri' ? '14 18.500) scale(.835' : '11 11) scale(1.083'})" fill="none" stroke="${d.g}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${ic.map(p => `<path d="${p}"/>`).join('')}</g>` : s.x ? `<text x="24" y="${24 + jos(s) + marime(o.x || s.x) * .345}" font-size="${marime(o.x || s.x)}" class="semn__t" fill="${d.g}" text-anchor="middle">${esc(o.x || s.x)}</text>` : ''}</svg>`);
}

// imaginea pentru hartă: { data, w, h } la 2 px pe punct; vehiculele la 20 px pe metru
export function semnImg(cheie) {
  const [id, p, a = '', b = ''] = cheie.split('|'), s = SEMNE[id], c = document.createElement('canvas'), g = c.getContext('2d', { willReadFrequently: true }); g.lineJoin = 'round'; g.lineCap = 'round';
  if (s.sh === 'veh') {
    const m = 40, k = .2; c.width = Math.ceil((s.W * 100 + m * 2) * k) + (s.m === 'eli' ? 24 : 0); c.height = Math.ceil((s.L * 100 + m * 2) * k); if (s.m === 'eli') c.height += 30; g.setTransform(k, 0, 0, k, c.width / 2, c.height / 2); if (p === 'p') g.globalAlpha = .55;
    const v = vehicul(s, CUL[s.tone]); v.filter(x => x[2] === W && x[1]).forEach(([d]) => { g.strokeStyle = W; g.lineWidth = 44; g.stroke(new Path2D(d)); });
    v.forEach(([d, f, st, sw]) => { const q = new Path2D(d); if (f) { g.fillStyle = f; g.fill(q); } else if (st) { g.strokeStyle = st; g.lineWidth = sw; g.stroke(q); } });
    return g.getImageData(0, 0, c.width, c.height);
  }
  const N = 96; c.width = c.height = N; g.setTransform(1.72, 0, 0, 1.72, 6.7, 6.7);
  if (s.sh === 'placa') {
    const q = new Path2D('M2 8h44v32H2z'); g.strokeStyle = W; g.lineWidth = 7; g.stroke(q); g.fillStyle = CUL.chim; g.fill(q); g.strokeStyle = K; g.lineWidth = 3; g.stroke(q); g.stroke(new Path2D('M2 24h44')); g.fillStyle = K; g.textAlign = 'center'; g.font = '800 15px "Sofia Sans Condensed", Arial, sans-serif'; g.fillText(a, 24, 21); g.fillText(b, 24, 37); return g.getImageData(0, 0, N, N);
  }
  const d = desen(s, p === 'p'), q = new Path2D(F[s.sh]); g.strokeStyle = W; g.lineWidth = 8; g.stroke(q); g.fillStyle = d.f; g.fill(q); g.strokeStyle = d.m; g.lineWidth = 3.4; if (d.dash) g.setLineDash(d.dash); g.stroke(q); g.setLineDash([]);
  const ic = s.ic && ICP?.[s.ic], x = a || s.x;
  if (ic) { g.save(); if (s.sh === 'tri') { g.translate(14, 18.5); g.scale(.835, .835); } else { g.translate(11, 11); g.scale(1.083, 1.083); } g.strokeStyle = d.g; g.lineWidth = 2.1; ic.forEach(z => g.stroke(new Path2D(z))); g.restore(); }
  else if (x) { const z = marime(x); g.fillStyle = d.g; g.textAlign = 'center'; g.font = `800 ${z}px "Sofia Sans Condensed", Arial, sans-serif`; g.fillText(x, 24, 24 + jos(s) + z * .345); }
  return g.getImageData(0, 0, N, N);
}
// cheia imaginii pentru un obiect de pe hartă
export const cheieSemn = o => `${o.s}|${o.p ? 'p' : ''}|${o.s === 'onu' ? (o.hin || '') : o.s === 'sect' ? (o.n || '').replace(/\D/g, '') && 'S' + (o.n || '').replace(/\D/g, '') : ''}|${o.s === 'onu' ? (o.un || 'ONU') : ''}`;

/* ---------- linii și zone ---------- */
export const LINII = {
  B: { t: 'Linie B', c: '#08468a', w: 6, apa: 1, d: 'Furtun de 75 mm' }, C: { t: 'Linie C', c: '#1f86e0', w: 3.5, apa: 1, d: 'Furtun de 52 mm' },
  atac: { t: 'Atac', c: CUL.apa, w: 6, sag: 1 }, prot: { t: 'Protecție', c: CUL.apa, w: 6, bar: 1 }, prop: { t: 'Propagarea focului', c: CUL.foc, w: 6, sag: 1 },
  rec: { t: 'Recunoaștere', c: CUL.cmd, w: 4, sag: 1 }, cas: { t: 'Căutare și salvare', c: CUL.med, w: 6, sag: 1 }, evac: { t: 'Evacuare', c: CUL.med, w: 4, sag: 1, dash: 1 }, acc: { t: 'Acces mijloace', c: K, w: 4, sag: 1 }, vent: { t: 'Ventilare', c: '#1f86e0', w: 4, sag: 1, dash: 1 },
  lim: { t: 'Limită de sector', c: CUL.cmd, w: 4, dash: 2 }, banda: { t: 'Bandă, baricadă', c: CUL.foc, w: 5, dash: 3 },
};
export const ZONE = {
  zr: { t: 'Zona roșie', c: CUL.foc, d: 'Doar echipe protejate' }, zg: { t: 'Zona galbenă', c: '#d99a00', d: 'Decontaminare, sprijin' }, zv: { t: 'Zona verde', c: CUL.med, d: 'Comandă, medical' },
  ard: { t: 'Suprafață care arde', c: '#e2470f', h: 1 }, ars: { t: 'Suprafață arsă, distrusă', c: '#3a444b', h: 2 }, pol: { t: 'Zonă poluată', c: '#c26a00', h: 1 }, cau: { t: 'Zonă de căutare', c: CUL.cmd, h: 0 }, inu: { t: 'Zonă inundată', c: CUL.apa, h: 2 },
};
export const linieSvg = k => { const l = LINII[k]; return raw(`<svg class="semn" viewBox="0 0 48 48" aria-hidden="true"><path d="M6 36C16 36 18 14 ${l.sag ? 34 : 42} 13" fill="none" stroke="${l.c}" stroke-width="${l.w * .85}" ${l.dash ? `stroke-dasharray="${l.dash === 2 ? '9 4 2 4' : l.dash === 3 ? '4 4' : '7 5'}"` : 'stroke-linecap="round"'}/>${l.sag ? `<path d="M32 4l13 8-12 10z" fill="${l.c}"/>` : l.bar ? `<path d="M40 3l4 19" stroke="${l.c}" stroke-width="5" stroke-linecap="round"/>` : ''}</svg>`); };
export const zonaSvg = k => { const z = ZONE[k]; return raw(`<svg class="semn" viewBox="0 0 48 48" aria-hidden="true"><path d="M9 14q12-10 24-4t8 18-14 13-20-7-2-20z" fill="${z.c}" fill-opacity=".24" stroke="${z.c}" stroke-width="3.500"/>${z.h ? `<path d="${z.h === 1 ? 'M12 34L30 12M20 38L37 17' : 'M11 20l20 18M18 13l20 18'}" stroke="${z.c}" stroke-width="2.600"/>` : ''}</svg>`); };
