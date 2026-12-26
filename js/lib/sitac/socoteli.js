// Ce se poate socoti singur de pe hartă: forțe, apă, victime și lucruri de verificat.
import { SEMNE } from './semne.js';
import { dist, unghi, lung, cerc, inauntru, NUMEV, cardinal } from './geo.js';
import { nr, metri, cate } from '../fmt.js';
import { role } from './harta.js';

export function socoteli(ob, vant, hid = []) {
  const s = ob.filter(o => o.f === 's' && SEMNE[o.s]), l = ob.filter(o => o.f === 'l'), r = { forte: {}, vic: { rosu: 0, galben: 0, verde: 0, negru: 0 }, apa: 0, debit: 0, linii: [], semnale: [], binoame: 0 };
  s.forEach(o => { const d = SEMNE[o.s], n = o.nr || 1; if (d.g === 'mij' && d.sh === 'veh') r.forte[d.t] = (r.forte[d.t] || 0) + 1; if (o.s === 'binom') r.binoame += n; if (d.v) r.vic[d.v] += n; if (d.apa && !o.p) r.apa += d.apa; if (d.debit && !o.p) r.debit += o.q || d.debit; });
  l.filter(o => 'BC'.includes(o.s)).forEach(o => { const m = lung(o.pt); r.linii.push({ s: o.s, m, role: role(m), n: o.n }); }); if (!r.debit) r.debit = l.filter(o => o.s === 'C' && !o.p).length * 200;
  r.victime = Object.values(r.vic).reduce((a, b) => a + b, 0); r.ture = r.apa && r.debit ? r.apa / r.debit : 0;
  const surse = s.filter(o => SEMNE[o.s].sursa), PAZ = ['poa', 'prm', 'pma', 'prv', 'cai', 'adun', 'eliz', 'ci'], pz = s.filter(o => PAZ.includes(o.s)), zr = ob.filter(o => o.f === 'z' && o.s === 'zr').map(o => (o.r ? cerc(o.c, o.r, 40) : [...o.pt, o.pt[0]])), nume = o => o.n || SEMNE[o.s].t, are = k => s.some(o => o.s === k);
  surse.forEach(o => { if (o.izo) zr.push(cerc(o.c, o.izo, 40)); });
  if (vant.s > 0) pz.forEach(o => { const x = surse.map(q => ({ q, m: dist(q.c, o.c), a: Math.abs(((unghi(q.c, o.c) - vant.d - 180) % 360 + 540) % 360 - 180) })).filter(z => z.m < Math.max(600, z.q.jos || 0) && z.a < 38).sort((a, b) => a.m - b.m)[0]; if (x) r.semnale.push(['stop', `${nume(o)} este sub vânt, la ${metri(Math.round(x.m))} de ${nume(x.q).toLowerCase()}. Mută-l spre ${NUMEV[cardinal(vant.d)]} sau lateral.`, o.id]); });
  pz.forEach(o => { if (zr.some(z => inauntru(o.c, z))) r.semnale.push(['stop', `${nume(o)} este în zona roșie.`, o.id]); });
  const nMij = Object.values(r.forte).reduce((a, b) => a + b, 0);
  if (surse.length && !vant.s) r.semnale.push(['info', 'Nu ai pus vântul pe hartă.', 'vant']); if (nMij >= 3 && !are('poa')) r.semnale.push(['info', 'Sunt cel puțin trei mijloace și niciun POA.', 'poa']); if (nMij >= 4 && !are('prm')) r.semnale.push(['info', 'Lipsește PRM, locul unde așteaptă mijloacele care sosesc.', 'prm']); if (r.victime >= 3 && !are('pma') && !are('prv')) r.semnale.push(['info', `Sunt ${cate(r.victime, 'o victimă', 'victime')} și niciun punct medical.`, 'prv']);
  if (surse[0]) { const h = [...hid.filter(x => x.q !== 'defect').map(x => x.c), ...s.filter(o => ['alim'].includes(o.s)).map(o => o.c)].map(c => dist(c, surse[0].c)).sort((a, b) => a - b)[0]; if (h < 1500) { r.hid = h; r.hidRole = role(h); } }
  return r;
}
export const tureText = r => (r.ture ? `${nr(r.apa)} l la ${nr(r.debit)} l/min țin ${cate(Math.max(1, Math.floor(r.ture)), 'un minut', 'minute')}` : '');

