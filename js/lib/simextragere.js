// Regulile atelierului de descarcerare: ce se poate face, cât durează, ce greșeli costă și cum îi merge victimei. Fără grafică, deci se verifică și în Node.
// Locuri: F/S = față/spate, S/D = stânga/dreapta. Stâlpi: A, B, C + S/D. O tăietură stă la înălțimea t (0 = prag, 1 = plafon).
const cl = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const LOC = ['FS', 'SS', 'FD', 'SD'], STALPI = ['AS', 'BS', 'CS', 'AD', 'BD', 'CD'], GEAMURI = ['FS', 'SS', 'FD', 'SD', 'LN', 'PB'];
export const DUR = { cala: 15, pana: 10, cheie: 10, bat: 20, bucla: 20, medic: 10, punct: 8, geam: 75, peel: 12, foa: 25, dep: 40, cil: 60, plaf: 25, huse: 12, scoate: 90, tai: 30, lov: 1 };
// geam = geamuri deja sparte; blocate = uși care nu se mai deschid cu mâna; prins = picioarele sunt sub bord
export const AV = {
  frontal: { geam: [], blocate: ['FS'], prins: true }, stalp: { geam: [], blocate: ['FS'], prins: true }, lateral: { geam: ['FS', 'SS'], blocate: ['FS', 'SS'], prins: false },
  usa: { geam: [], blocate: ['FS'], prins: false }, rasturnat: { geam: ['FD', 'LN'], blocate: ['FS', 'FD'], prins: false }, intacta: { geam: [], blocate: [], prins: false },
};
// tinta = minute; plan = tehnicile, în ordinea în care le propunem; iesiri = pe unde se poate scoate victima în ax
export const MIS = {
  usa: { tip: 'hatch', av: 'usa', ev: false, sev: .8, tinta: 10, plan: ['usa'], iesiri: ['usa', 'laterala', 'plafon'] },
  lateral: { tip: 'berlina', av: 'lateral', ev: false, sev: 1.3, tinta: 12, plan: ['laterala'], iesiri: ['laterala', 'plafon'] },
  frontal: { tip: 'berlina', av: 'frontal', ev: false, sev: 1, tinta: 25, plan: ['usa', 'plafon', 'bord'], iesiri: ['laterala', 'plafon'] },
  electrica: { tip: 'hatch', av: 'stalp', ev: true, sev: 1.2, tinta: 18, plan: ['usa', 'bord'], iesiri: ['usa', 'laterala', 'plafon'] },
};
// punctele pierdute la fiecare greșeală și cât o doare pe victimă
export const GRESELI = { necalat: [10, 8], medicNecalat: [8, 5], plusul: [4, 0], curent: [6, 2], ready: [8, 0], inalta: [10, 3], geamVictima: [6, 6], geamPlin: [5, 3], laminat: [1, 0], fararPeel: [5, 0], butelie: [25, 22], pretens: [18, 14], detens: [4, 2], faraCala: [5, 2], lipit: [3, 1], faraMedic: [10, 10], prinse: [6, 8], muchii: [4, 2], indiciu: [2, 0] };

export function nou(m, samanta = 1) {
  let s = (samanta * 7919 + 13) % 2147483647; const R = () => (s = (s * 48271) % 2147483647) / 2147483647; for (let i = 0; i < 5; i++) R(); const a = AV[m.av], j = {
    m, samanta, t: 0, viata: 100, victima: Boolean(m.iesiri), cala: {}, pene: {}, capota: false, minus: false, plus: false, cheie: false, bucla: false, medic: 0, medicT: 0, geam: Object.fromEntries(GEAMURI.map(g => [g, a.geam.includes(g) ? 0 : 1])), usa: Object.fromEntries(LOC.map(u => [u, a.blocate.includes(u) ? 'blocata' : 'inchisa'])),
    stalp: {}, tb: { A: .42, B: .58, C: 0 }, L: { A: 1.4, B: 1.1, C: .5 }, plafon: '', laterala: { S: false, D: false }, prins: a.prins, bord: false, huse: false, scos: false, mort: false, erori: [], jurnal: [], indicii: 0,
  };
  for (const id of STALPI) { const k = id[0]; j.stalp[id] = { id, peel: false, t: [], inf: k === 'A' ? .56 + R() * .3 : k === 'B' ? .68 + R() * .2 : .3 + R() * .42, pret: k === 'B' ? .085 : null }; } return j;
}
// bucățile din stâlp în care nu ai voie să tai: butelia airbagului cortină și pretensionatorul centurii
export const zone = (j, id) => { const s = j.stalp[id], L = j.L[id[0]], h = (id[0] === 'B' ? .07 : .09) / L, o = [[s.inf - h, s.inf + h, 'butelie']]; if (s.pret != null) o.push([s.pret - .05 / L, s.pret + .05 / L, 'pretens']); return o; };
export const lovit = (j, id, t) => zone(j, id).find(([a, b]) => t > a && t < b)?.[2] || null;
export const sus = (j, id, t) => t >= j.tb[id[0]] + .015, areSus = (j, id) => j.stalp[id].t.some(t => sus(j, id, t)), areJos = (j, id) => j.stalp[id].t.some(t => !sus(j, id, t) && t < j.tb[id[0]] * .8);
export const cale = j => LOC.filter(k => j.cala[k]).length, stabila = j => cale(j) >= 3, pene = j => LOC.filter(k => j.pene[k]).length, curent = j => !(j.minus && j.plus), taiate = j => STALPI.filter(k => j.stalp[k].t.length);
// ce se poate face cu plafonul în clipa asta: tot jos, rabatat spre spate sau spre față
export const plafonCum = j => { const g = k => areSus(j, k + 'S') && areSus(j, k + 'D'), c = 'ABC'.split('').filter(g).join(''); return c === 'ABC' ? 'jos' : c === 'AB' ? 'spate' : c === 'BC' ? 'fata' : ''; };
export const iesire = j => (j.plafon ? 'plafon' : j.laterala.S ? 'laterala' : j.usa.FS === 'scoasa' ? 'usa' : '');

const gre = (j, k, o = true) => { if (o && j.erori.some(e => e.k === k)) return []; j.erori.push({ k, t: j.t }); j.viata = Math.max(0, j.viata - GRESELI[k][1]); return [k]; };
// verifică o acțiune { u: unealta, la: locul, t: înălțimea }; răspunde { nu } dacă nu are rost sau { d } cu durata
export function poate(j, { u, la, t }) {
  const nu = k => ({ nu: k }), s = j.stalp[la], us = u === 'dep' || u === 'foa' ? j.usa[la] : null; if (j.scos || j.mort) return nu('gata');
  if (u === 'cala') { if (j.cala[la]) return nu('calat'); }
  else if (u === 'pana') { if (j.pene[la]) return nu('penat'); }
  else if (u === 'cheie') { if (j.cheie) return nu('cheie'); }
  else if (u === 'bat') { if (j[la]) return nu('borna'); return { d: DUR.bat + (j.capota ? 0 : 10) }; }
  else if (u === 'bucla') { if (!j.m.ev) return nu('fararHV'); if (j.bucla) return nu('bucla'); }
  else if (u === 'medic') { if (j.medic) return nu('medic'); }
  else if (u === 'punct' || u === 'geam') { if (!j.geam[la]) return nu('geam'); if (u === 'geam' && la !== 'PB') return nu('securizat'); }
  else if (u === 'peel') { if (s.peel) return nu('peel'); if (s.t.length && j.plafon) return nu('peel'); }
  else if (u === 'foa' && s) { if (s.t.some(x => Math.abs(x - t) < .05)) return nu('taiat'); if (j.plafon && t > Math.min(...s.t.filter(x => sus(j, la, x)))) return nu('plecat'); if (la[0] === 'B' && j.laterala[la[1]]) return nu('plecat'); return { d: DUR.foa + (la[0] === 'C' ? 10 : 0) }; }
  else if (u === 'foa') { if (us === 'scoasa') return nu('scoasa'); if (us !== 'deschisa') return nu('balamale'); }
  else if (u === 'dep' && la.length === 1) { if (j.laterala[la]) return nu('laterala'); if (!areSus(j, 'B' + la) || !areJos(j, 'B' + la)) return nu('stalpB'); if (!['deschisa', 'scoasa'].includes(j.usa['S' + la])) return nu('usaSpate'); }
  else if (u === 'dep') { if (us === 'deschisa' || us === 'scoasa') return nu('deschisa'); if (us === 'inchisa') return { d: 5 }; }
  else if (u === 'cil') { if (j.bord) return nu('bord'); if (!['deschisa', 'scoasa'].includes(j.usa['F' + la]) && !j.laterala[la]) return nu('cilUsa'); }
  else if (u === 'plaf') { if (j.plafon) return nu('plafon'); if (!plafonCum(j)) return nu('stalpi'); }
  else if (u === 'huse') { if (!taiate(j).length) return nu('muchii'); if (j.huse) return nu('huse'); }
  else if (u === 'scoate') { if (!j.victima) return nu('faraVictima'); if (!j.m.iesiri.includes(iesire(j))) return nu(j.m.iesiri[0] === 'usa' ? 'iesireUsa' : 'iesire'); }
  return { d: DUR[u] };
}
// urmarea unei acțiuni terminate; întoarce greșelile noi și ce s-a schimbat
export function gata(j, { u, la, t }) {
  const er = [], e = (k, o) => { er.push(...gre(j, k, o)); }, s = j.stalp[la], grea = () => { if (!stabila(j)) e('necalat'); if (curent(j)) e('curent'); if (j.m.ev && !(j.cheie && pene(j) >= 2)) e('ready'); }; let f = u; j.jurnal.push({ u, la, t: j.t, h: t });
  if (u === 'cala') { j.cala[la] = true; if (j.m.ev && !(j.cheie && pene(j) >= 2)) e('ready'); }
  if (u === 'pana') j.pene[la] = true; if (u === 'cheie') j.cheie = true; if (u === 'bucla') { if (curent(j)) f = 'buclaVie'; j.bucla = true; }
  if (u === 'bat') { j.capota = true; j[la] = true; if (la === 'plus' && !j.minus) e('plusul'); }
  if (u === 'medic') { if (!stabila(j)) e('medicNecalat'); j.medic = 1; j.medicT = 60; }
  if (u === 'punct') { if (la === 'PB') { e('laminat'); f = 'infipt'; } else { j.geam[la] = 0; if (j.victima && la === 'FS' && j.medic < 2) e('geamVictima'); } }
  if (u === 'geam') j.geam.PB = 0; if (u === 'peel') s.peel = true;
  if (u === 'foa' && s) {
    s.t.push(t); s.t.sort((a, b) => a - b); j.huse = false; const z = lovit(j, la, t); if (z) { e(z, false); f = 'bum'; } else if (!s.peel && sus(j, la, t)) e('fararPeel'); grea(); if (j.m.ev && !j.bucla) e('inalta');
    const vec = la[0] === 'A' ? ['F' + la[1], 'PB'] : la[0] === 'B' ? ['F' + la[1], 'S' + la[1]] : ['S' + la[1], 'LN']; if (sus(j, la, t) && vec.some(g => g !== 'PB' && j.geam[g] && !(j.usa[g] === 'scoasa'))) { vec.forEach(g => { if (g !== 'PB') j.geam[g] = 0; }); e('geamPlin'); f = f === 'bum' ? f : 'pocnit'; }
  } else if (u === 'foa') { j.usa[la] = 'scoasa'; grea(); }
  if (u === 'dep' && la.length === 1) { j.laterala[la] = true; grea(); } else if (u === 'dep') { const b = j.usa[la] === 'blocata'; j.usa[la] = 'deschisa'; if (b) { grea(); if (j.geam[la]) { j.geam[la] = 0; e('geamPlin'); f = 'pocnit'; } } }
  if (u === 'cil') { const a = 'A' + la; grea(); if (!areJos(j, a) || !(j.plafon || areSus(j, a))) { e('detens'); f = 'nimic'; } else { if (!j.cala['B' + la]) e('faraCala'); j.bord = true; if (la === 'S') j.prins = false; } }
  if (u === 'plaf') { if (j.geam.PB && plafonCum(j) !== 'fata') { e('lipit'); f = 'nimic'; } else { grea(); j.plafon = plafonCum(j); if (j.geam.LN && j.plafon !== 'spate') { j.geam.LN = 0; e('geamPlin'); } j.huse = false; } }
  if (u === 'huse') j.huse = true;
  if (u === 'scoate') { if (j.prins) { e('prinse'); f = 'nimic'; } else { if (j.medic < 2) e('faraMedic'); if (taiate(j).length && !j.huse) e('muchii'); if (!stabila(j)) e('necalat'); j.scos = true; } }
  if (j.victima && j.viata <= 0 && !j.scos) { j.mort = true; er.push('stop'); } return { f, er };
}
// trece timpul: starea victimei scade repede fără paramedic, încet cu el
export function trece(j, dt) {
  const o = []; j.t += dt; if (j.medic === 1) { j.medicT -= dt; if (j.medicT <= 0) { j.medic = 2; j.viata = Math.min(100, j.viata + 4); o.push('medic'); } }
  if (j.victima && !j.scos && !j.mort) { const a = j.viata; j.viata = Math.max(0, a - dt / 60 * j.m.sev * (j.medic === 2 ? 1.1 : 3.4)); for (const p of [75, 55, 35, 18]) if (a > p && j.viata <= p) o.push('stare' + p); if (j.viata <= 0) { j.mort = true; o.push('stop'); } } return o;
}

/* ---------- pasul următor: pentru „Pas cu pas”, pentru indiciu și pentru verificarea automată ---------- */
// înălțimea bună: afară din zonele roșii; vr = 'jos' cât mai aproape de geam, 'sus' cât mai aproape de plafon, 'baza' lângă prag
export function inaltime(j, id, vr) {
  const k = id[0], b = j.tb[k], [a, z, d] = vr === 'baza' ? [k === 'B' ? .17 : .06, b * .6, 1] : vr === 'sus' ? [.93, b + .04, -1] : [k === 'C' ? .16 : b + .07, .93, 1], g = zone(j, id), m = .05 / j.L[k]; for (let i = 0, t = a; i < 200; i++, t += d * .01) { if (d > 0 ? t > z : t < z) break; if (g.every(([u, w]) => t < u - m || t > w + m) && !j.stalp[id].t.some(x => Math.abs(x - t) < .06)) return +t.toFixed(3); } return +cl((a + z) / 2).toFixed(3);
}
const TEHNICI = {
  usa: j => { if (j.usa.FS === 'scoasa' || j.laterala.S) return null; if (j.usa.FS !== 'deschisa') return j.geam.FS ? { u: 'punct', la: 'FS', de: 'geamFS' } : { u: 'dep', la: 'FS', de: 'usaFS' }; return { u: 'foa', la: 'FS', de: 'balamale' }; },
  laterala: j => { if (j.laterala.S) return null; if (j.geam.SS) return { u: 'punct', la: 'SS', de: 'geamuri' }; if (j.geam.FS) return { u: 'punct', la: 'FS', de: 'geamFS' }; if (!['deschisa', 'scoasa'].includes(j.usa.SS)) return { u: 'dep', la: 'SS', de: 'usaSpate' }; if (!j.stalp.BS.peel) return { u: 'peel', la: 'BS', de: 'peel' }; if (!areSus(j, 'BS')) return { u: 'foa', la: 'BS', t: inaltime(j, 'BS', 'sus'), de: 'Bsus' }; if (!areJos(j, 'BS')) return { u: 'foa', la: 'BS', t: inaltime(j, 'BS', 'baza'), de: 'Bjos' }; return { u: 'dep', la: 'S', de: 'laterala' }; },
  plafon: j => { if (j.plafon) return null; for (const g of GEAMURI) if (j.geam[g]) { if (g === 'PB') return { u: 'geam', la: g, de: 'parbriz' }; if (j.usa[g] !== 'scoasa') return { u: 'punct', la: g, de: g === 'FS' ? 'geamFS' : 'geamuri' }; } for (const s of STALPI) if (!j.stalp[s].peel) return { u: 'peel', la: s, de: 'peel' }; for (const s of STALPI) if (!areSus(j, s)) return { u: 'foa', la: s, t: inaltime(j, s, 'jos'), de: 'stalp' }; return { u: 'plaf', la: 'plafon', de: 'plafon' }; },
  bord: j => { if (j.bord) return null; if (!['deschisa', 'scoasa'].includes(j.usa.FS) && !j.laterala.S) return TEHNICI.usa(j); if (!j.cala.BS) return { u: 'cala', la: 'BS', de: 'calaB' }; if (!j.plafon && !areSus(j, 'AS')) return j.stalp.AS.peel ? { u: 'foa', la: 'AS', t: inaltime(j, 'AS', 'jos'), de: 'Asus' } : { u: 'peel', la: 'AS', de: 'peel' }; if (!areJos(j, 'AS')) return { u: 'foa', la: 'AS', t: inaltime(j, 'AS', 'baza'), de: 'detens' }; return { u: 'cil', la: 'S', de: 'cilindru' }; },
};
export function urmeaza(j) {
  const stab = () => { const k = LOC.find(x => !j.cala[x]); return k && { u: 'cala', la: k, de: 'cale' }; }, imob = () => { const k = ['FS', 'SD'].find(x => !j.pene[x]); return (pene(j) < 2 && k && { u: 'pana', la: k, de: j.m.ev ? 'peneEV' : 'pene' }) || (!j.cheie && { u: 'cheie', la: 'cheie', de: j.m.ev ? 'cheieEV' : 'cheie' }) || null; };
  const medic = () => (j.victima && !j.medic ? { u: 'medic', la: 'medic', de: 'medic' } : null), bat = () => (!j.minus ? { u: 'bat', la: 'minus', de: 'minus' } : !j.plus ? { u: 'bat', la: 'plus', de: 'plus' } : j.m.ev && !j.bucla ? { u: 'bucla', la: 'bucla', de: 'bucla' } : null);
  for (const f of j.m.ev ? [imob, stab, medic, bat] : [stab, medic, imob, bat]) { const a = f(); if (a) return a; }
  for (const p of j.m.plan || []) { const a = TEHNICI[p](j); if (a) { if (a.u === 'punct' && a.la === 'FS' && j.medic === 1) return { u: 'asteapta', de: 'asteapta' }; return a; } }
  if (!j.victima) return null; if (j.prins) return TEHNICI.bord(j); if (taiate(j).length && !j.huse) return { u: 'huse', la: 'huse', de: 'huse' }; if (j.medic < 2) return { u: 'asteapta', de: 'asteapta' }; return j.scos ? null : { u: 'scoate', la: 'scoate', de: 'scoate' };
}
// punctajul pornește de la 100 și scade: timp peste țintă, starea victimei, greșeli, indicii
export function nota(j) {
  const min = j.t / 60, tp = Math.min(30, Math.max(0, Math.ceil(min - j.m.tinta)) * 2), vi = Math.min(25, Math.round(Math.max(0, 60 - j.viata) * .6)), gr = j.erori.reduce((s, e) => s + GRESELI[e.k][0], 0), ind = j.indicii * GRESELI.indiciu[0], p = Math.max(0, 100 - tp - vi - gr - ind); return { p: j.mort ? Math.min(p, 20) : p, timp: tp, viata: vi, greseli: gr, indicii: ind };
}
