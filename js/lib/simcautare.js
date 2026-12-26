// Căutare și salvare în fum: mersul, aerul, ușile, focul, apa și victimele. Fără grafică, deci se poate verifica și separat.
// Unghiul a = 0 înseamnă privirea spre +x; dreapta ta este spre +z.
import { plan, NIVELE, MOBILA, RAZA, GROS, USA, distanta, camera, inauntru, drumuri } from './simplan.js';
export { plan, NIVELE, MOBILA, distanta, camera };

export const ACC = 8, REZ = 55, VOL = 6.8; // de câte ori mai repede trece timpul aparatului; presiunea fluierului; litrii buteliei
export const GRESELI = {
  arde: 'Ai deschis o ușă fierbinte fără s-o răcești.', radio: 'Nu ai răspuns la radio când ți s-a cerut presiunea.', foc: 'Ai trecut prea aproape de flăcări.', sus: 'Ai mers în picioare prin fum fierbinte.', rez: 'Ai ieșit după fluier, din rezervă.', aer: 'Ai rămas fără aer: te-ai întors prea târziu.', fara: 'Ai ieșit fără să cauți în toate camerele.', cald: 'Ai stat prea mult în zona fierbinte.',
};
export function nou(nivel, samanta) {
  const P = plan(nivel, samanta), N = NIVELE[nivel]; P.usi.forEach(u => { u.deschis = u.inchisa ? 0 : 1; }); P.victime.forEach((v, i) => { v.tace = i > 0 && (samanta * 7 + i * 13) % 10 < 4; v.ix = v.x; v.iz = v.z; });
  const j = { P, N, x: .55, z: P.intrare.z, a: 0, pit: 0, h: 1.6, jos: false, bar: 300, viata: 100, t: 0, mers: 0, pas: 0, drum: [[.2, P.intrare.z, 300]], duce: null, scosi: 0, erori: [], stinse: 0, apa: 0, bat: 60, termo: false, jet: false, abur: 0, tine: null, apel: null, prag: 0, raport: 0, mesaj: null, sunete: [], vazute: new Set([0]), cautate: 0, tSus: 0, tFoc: 0, gata: null, intors: 0 };
  j.B = cutii(j); return j;
}
const spune = (j, t, l = '') => { j.mesaj = { t, l, n: (j.mesaj?.n || 0) + 1 }; };
const gres = (j, k) => { if (!j.erori.some(e => e.k === k && (k !== 'radio' && k !== 'arde'))) j.erori.push({ k, t: j.t }); };
const inchisa = u => !u.gol && u.deschis < .5;
const cutii = j => [...j.P.pereti, ...j.P.mobila, ...j.P.usi.filter(inchisa).map(u => (u.ax === 'x' ? { x0: u.x - .04, x1: u.x + .04, z0: u.z - USA / 2, z1: u.z + USA / 2 } : { x0: u.x - USA / 2, x1: u.x + USA / 2, z0: u.z - .04, z1: u.z + .04 }))];
// împinge omul afară din pereți și mobilă, ca să alunece pe lângă ele
function impinge(j, x, z) { let at = 0; for (let k = 0; k < 3; k++) for (const b of j.B) { const cx = Math.min(b.x1, Math.max(b.x0, x)), cz = Math.min(b.z1, Math.max(b.z0, z)), dx = x - cx, dz = z - cz, d = Math.hypot(dx, dz); if (d >= RAZA) continue; at = 1; if (d > 1e-5) { x = cx + dx / d * RAZA; z = cz + dz / d * RAZA; } else { const l = [[x - b.x0, -1, 0], [b.x1 - x, 1, 0], [z - b.z0, 0, -1], [b.z1 - z, 0, 1]].sort((p, q) => p[0] - q[0])[0]; x += l[1] * (l[0] + RAZA); z += l[2] * (l[0] + RAZA); } } return [Math.max(.12, x), z, at]; }
// se vede dintr-un punct în altul, fără pereți și uși închise între ele
export function vede(j, x0, z0, x1, z1) { const d = Math.hypot(x1 - x0, z1 - z0), n = Math.ceil(d / .1); for (let i = 1; i < n; i++) { const x = x0 + (x1 - x0) * i / n, z = z0 + (z1 - z0) * i / n; for (const b of j.B) if (!b.k && x > b.x0 && x < b.x1 && z > b.z0 && z < b.z1) return false; } return true; }
const fata = (j, x, z) => { const dx = x - j.x, dz = z - j.z, d = Math.hypot(dx, dz) || 1e-6; return [(dx * Math.cos(j.a) + dz * Math.sin(j.a)) / d, d]; };
const margine = (j, m) => { const cx = Math.min(m.x1, Math.max(m.x0, j.x)), cz = Math.min(m.z1, Math.max(m.z0, j.z)); return [cx, cz, Math.hypot(cx - j.x, cz - j.z)]; };

// ce ai la îndemână: ieșirea, o victimă, o ușă închisă sau o piesă de mobilier de căutat
export function aproape(j) {
  const l = []; if (j.x < 1 && Math.abs(j.z - j.P.intrare.z) < .8 && (j.duce != null || fata(j, -.2, j.P.intrare.z)[0] > .3)) l.push([-1, { k: 'iesire' }]);
  if (j.duce == null) j.P.victime.forEach(v => { if (v.stare || (v.ascuns != null && !v.gasit)) return; const [c, d] = fata(j, v.x, v.z); if (d < 1.25 && (d < .75 || c > .3)) l.push([d, { k: 'vict', i: v.id }]); });
  j.P.usi.forEach(u => { if (!inchisa(u)) return; const [c, d] = fata(j, u.x, u.z); if (d < 1.15 && (c > .45 || d < .5)) l.push([d, { k: 'usa', i: u.id }]); });
  j.P.mobila.forEach(m => { if (m.cautat || !MOBILA[m.k].c || j.P.focare.some(f => f.mob === m.id && f.viata > 0)) return; const [x, z, d] = margine(j, m), [c] = fata(j, x, z); if (d < .55 && c > .35 && camera(j.P, j.x, j.z)?.id === m.cam) l.push([d + .3, { k: 'cauta', i: m.id }]); });
  return l.sort((a, b) => a[0] - b[0])[0]?.[1] || null;
}
export function eticheta(j, n = aproape(j)) { if (!n) return 'Nimic la îndemână'; if (n.k === 'iesire') return j.duce != null ? 'Predă victima' : 'Ieși'; if (n.k === 'vict') return j.P.victime[n.i].copil ? 'Ia copilul' : 'Ia victima'; if (n.k === 'cauta') return 'Caută ' + MOBILA[j.P.mobila[n.i].k].c; return j.P.usi[n.i].stiuta ? 'Deschide ușa' : 'Palpează ușa'; }
const incepe = (j, d, f, k) => { j.tine = { t: 0, d, f, k }; };
export function actioneaza(j) {
  if (j.gata || j.tine) return; const n = aproape(j); if (!n) { spune(j, 'Nimic la îndemână. Ține peretele cu mâna și mergi mai departe.'); return; }
  if (n.k === 'usa') { const u = j.P.usi[n.i]; if (!u.stiuta) { incepe(j, .7, () => { u.stiuta = true; const c = u.calda && u.racit < 1; j.sunete.push({ k: c ? 'cald' : 'rece' }); if (c) spune(j, 'Ușă fierbinte: este foc dincolo. Stai jos, lateral, și udă ușa înainte să o deschizi.', 'warn'); else spune(j, 'Ușă rece. O poți deschide.'); }, 'usa'); return; }
    if (u.calda && u.racit < 1) { u.deschis = 1; j.viata -= j.jos ? 22 : 40; gres(j, 'arde'); j.sunete.push({ k: 'lovit' }); spune(j, 'Flăcările au ieșit pe ușă. Răcești întâi, apoi deschizi din lateral.', 'alert'); } else { u.deschis = 1; j.sunete.push({ k: 'usa' }); spune(j, u.calda ? 'Ușă deschisă. Focul este înăuntru: apa pe focar.' : 'Ușă deschisă. Caută pe lângă perete, de jur împrejur.'); } j.B = cutii(j); return; }
  if (n.k === 'cauta') { const m = j.P.mobila[n.i], d = MOBILA[m.k]; if (d.c === 'sub pat' && !j.jos) { spune(j, 'Stai jos ca să vezi sub pat.'); return; } incepe(j, 1.2, () => { m.cautat = true; j.cautate++; const v = j.P.victime.find(q => q.ascuns === m.id && !q.gasit); if (v) { v.gasit = true; const [x, z] = margine(j, m), q = Math.hypot(j.x - x, j.z - z) || 1; v.x = x + (j.x - x) / q * .12; v.z = z + (j.z - z) / q * .12; j.sunete.push({ k: 'gasit' }); spune(j, `Copilul este ${d.c === 'sub pat' ? 'sub pat' : 'în dulap'}. Copiii se ascund de foc.`, 'bun'); } else spune(j, d.c === 'sub pat' ? 'Nimeni sub pat.' : 'Nimeni în dulap.'); }, 'cauta'); return; }
  if (n.k === 'vict') { const v = j.P.victime[n.i]; incepe(j, 2, () => { v.stare = 1; j.duce = v.id; j.sunete.push({ k: 'gasit' }); if (!j.intors) { j.intors = j.bar; j.intorsN = nevoie(j); } spune(j, 'Ai victima. Urmează coarda galbenă spre ieșire. Mergi mai greu și respiri mai mult.', 'bun'); }, 'vict'); return; }
  if (j.duce != null) { const v = j.P.victime[j.duce]; v.stare = 2; j.duce = null; j.scosi++; j.sunete.push({ k: 'scos' }); const r = j.P.victime.length - j.scosi; if (!r) { termina(j, 'bine'); return; } spune(j, `Victimă scoasă. ${r === 1 ? 'Mai este una înăuntru.' : `Mai sunt ${r} înăuntru.`} ${j.bar < 150 ? 'Ai puțin aer: ieși și lasă echipa de schimb.' : 'Mai ai aer pentru o intrare?'}`, 'bun'); j.vrea = 0; return; }
  if (j.vrea && j.t - j.vrea < 50) termina(j, 'iesit'); else { j.vrea = j.t || .01; spune(j, 'Ești la ieșire. Apasă din nou ca să închei misiunea.'); }
}
export function raporteaza(j) { if (!j.apel) return; j.raport++; j.apel = null; j.sunete.push({ k: 'radio' }); spune(j, `Ai raportat ${Math.round(j.bar)} de bari.`); }
function termina(j, fel) {
  j.termo = false; j.jet = false; j.tine = null; if (fel === 'aer') gres(j, 'aer'); if (fel === 'ranit' && !j.erori.some(e => e.k === 'foc' || e.k === 'arde')) gres(j, 'cald'); if ((fel === 'bine' || fel === 'iesit') && j.bar < REZ) gres(j, 'rez'); const od = j.P.camere.filter(c => c.tip !== 'hol'); if (fel === 'iesit' && j.scosi < j.P.victime.length && od.some(c => !j.vazute.has(c.id))) gres(j, 'fara'); if (j.tSus > 14) gres(j, 'sus');
  const rau = fel === 'aer' || fel === 'ranit', are = !rau && j.scosi, v = Math.round(j.scosi / j.P.victime.length * 60), a = are ? Math.round(Math.min(25, j.bar / 5)) : 0, s = are ? Math.round(j.viata * .15) : 0, g = j.erori.length * 4; j.gata = { fel, p: Math.max(0, v + a + s - g), v, a, s, g }; j.sunete.push({ k: rau ? 'rau' : 'bine' });
}
// com: { f: înainte/înapoi, l: lateral, r: întoarcere }, toate între -1 și 1
export function pas(j, dt, com = {}) {
  if (j.gata) return j; let f = com.f || 0, l = com.l || 0; const L = Math.hypot(f, l); if (L > 1) { f /= L; l /= L; } j.a += (com.r || 0) * dt * 2.1; const mv = Math.min(1, L), v = (j.jos ? 1.05 : 1.6) * (j.duce != null ? .58 : 1) * (f < 0 ? .75 : 1), c = Math.cos(j.a), s = Math.sin(j.a);
  if (mv > .25 && j.tine) { if (j.tine.k === 'vict') spune(j, 'Stai pe loc cât prinzi victima.'); j.tine = null; }
  if (mv > .01) { const x0 = j.x, z0 = j.z, [x, z, at] = impinge(j, j.x + (c * f - s * l) * v * dt, j.z + (s * f + c * l) * v * dt); const d = Math.hypot(x - x0, z - z0); if (d < .4) { j.x = x; j.z = z; } j.mers += d; j.pas += d; if (at && !j.atins && f > .5 && d < v * dt * .35) j.sunete.push({ k: 'perete' }); j.atins = at && d < v * dt * .6; const q = j.drum.at(-1); if (Math.hypot(q[0] - j.x, q[1] - j.z) > .35) j.drum.push([j.x, j.z, j.bar]); }
  if (j.P.nivel === 'usor' && j.ghid !== 2) { if (!j.ghid) { j.ghid = 1; spune(j, 'În picioare nu vezi nimic. Lasă-te jos, sub fum.'); } else if (j.jos) { j.ghid = 2; spune(j, 'Mergi pe lângă perete și verifică fiecare cameră.'); } }
  j.h += ((j.jos ? .74 : 1.6) - j.h) * Math.min(1, dt * 7); const cam = camera(j.P, j.x, j.z); if (cam) j.vazute.add(cam.id);
  // aerul
  const q = 26 + mv * (j.jos ? 24 : 38) + (j.duce != null ? 26 : 0) + (j.jet ? 8 : 0) + (j.viata < 50 ? 14 : 0); j.consum = q; j.bar = Math.max(0, j.bar - q / VOL * dt / 60 * ACC); j.t += dt * ACC;
  // căldura: aproape de flăcări arde, iar în picioare ești în stratul fierbinte
  let cald = 0, prox = 0; for (const o of j.P.focare) { if (o.viata <= 0) continue; const d = Math.hypot(o.x - j.x, o.z - j.z); if (cam && o.cam === cam.id) { cald = 1; if (d < 1.15) { prox += (1.15 - d) * 30; } } else if (j.P.usi.some(u => (u.a === o.cam || u.b === o.cam) && (u.a === cam?.id || u.b === cam?.id) && u.deschis > .5)) cald = Math.max(cald, .4); o.viata = Math.min(1, o.viata + dt * .012); }
  if (!j.jos) { cald = Math.max(cald, .1); j.viata -= dt * 1.7 * cald; if (cald > .3) j.tSus += dt; } if (prox) { j.viata -= prox * dt; j.tFoc += dt; if (j.tFoc > .8) gres(j, 'foc'); if (!j.fr || j.t - j.fr > 6) { j.fr = j.t; j.sunete.push({ k: 'lovit' }); spune(j, 'Te arde. Fă un pas înapoi și udă focarul.', 'alert'); } }
  // apa
  j.abur = Math.max(0, j.abur - dt * .4); if (j.jet) { j.apa += dt * 2.5; let ud = false; for (const o of j.P.focare) { if (o.viata <= 0) continue; const [k, d] = fata(j, o.x, o.z); if (d < 4.6 && k > .84 && vede(j, j.x, j.z, o.x, o.z)) { ud = true; o.viata -= dt * .46; j.abur = Math.min(1, j.abur + dt * 1.1); if (o.viata <= 0) { o.viata = 0; j.stinse++; j.P.usi.forEach(u => { if (u.a === o.cam || u.b === o.cam) u.racit = 1; }); j.sunete.push({ k: 'stins' }); spune(j, 'Focar stins. Caută mai departe.', 'bun'); } } }
    for (const u of j.P.usi) if (inchisa(u) && u.calda && u.racit < 1 && !ud) { const [k, d] = fata(j, u.x, u.z); if (d < 1.9 && k > .6) { u.racit += dt / 1.5; j.abur = Math.min(1, j.abur + dt); if (u.racit >= 1) { u.stiuta = true; j.sunete.push({ k: 'stins' }); spune(j, 'Ușa s-a răcit. Stai lateral și deschide.', 'bun'); } } } }
  if (j.tine) { j.tine.t += dt; if (j.tine.t >= j.tine.d) { const g = j.tine.f; j.tine = null; g(); } }
  if (j.termo) { j.bat -= dt; if (j.bat <= 0) { j.bat = 0; j.termo = false; spune(j, 'Bateria camerei termice s-a terminat. Continui prin atingere.', 'warn'); } }
  // victimele care gem se aud din apropiere, din partea în care sunt
  for (const o of j.P.victime) { if (o.stare || o.tace) continue; const [, d] = fata(j, o.x, o.z); if (d < 6 && (j.t - (o.g || -99)) > 26 + d * 5) { o.g = j.t; const u = Math.atan2(o.z - j.z, o.x - j.x) - j.a; j.sunete.push({ k: 'geamat', p: Math.sin(u), v: 1 - d / 7, copil: o.copil }); if (!o.auzit) { o.auzit = true; spune(j, 'Auzi pe cineva în apropiere. Oprește-te și ascultă din ce parte vine.'); } } }
  if (j.duce != null) { const o = j.P.victime[j.duce], n = j.drum.length; let r = .95, k = n - 1, x = j.x, z = j.z; while (k > 0 && r > 0) { const [a, b] = j.drum[k], d = Math.hypot(a - x, b - z); if (d >= r) { x += (a - x) / d * r; z += (b - z) / d * r; r = 0; } else { r -= d; x = a; z = b; k--; } } o.u = Math.atan2(j.z - z, j.x - x); o.x = x; o.z = z; }
  // radioul cere presiunea, iar la 55 de bari pornește fluierul
  const PR = [200, 150, 100, REZ]; if (j.prag < 4 && j.bar <= PR[j.prag]) { const p = PR[j.prag++]; if (p > REZ) { if (j.apel) gres(j, 'radio'); j.apel = { p, t: 13 }; j.sunete.push({ k: 'apel' }); } else { if (j.apel) { gres(j, 'radio'); j.apel = null; } j.sunete.push({ k: 'fluier' }); spune(j, 'Fluierul de 55 de bari. Ieși imediat.', 'alert'); } }
  if (j.apel) { j.apel.t -= dt; if (j.apel.t <= 0) { j.apel = null; gres(j, 'radio'); spune(j, 'Nu ai răspuns la radio. Comandantul pregătește echipa de intervenție rapidă.', 'warn'); } }
  j.lovit = Math.max(0, Math.min(.9, prox * .05 + (j.vv > j.viata + 6 ? .9 : 0)), (j.lovit || 0) - dt * 1.6); j.vv = j.viata;
  if (j.viata <= 0) { j.viata = 0; termina(j, 'ranit'); } else if (j.bar <= 0) termina(j, 'aer'); return j;
}
export function punct(j) {
  const c = Math.cos(j.a) * Math.cos(j.pit), s = Math.sin(j.a) * Math.cos(j.pit), u = Math.sin(j.pit); for (let d = .3; d < 6; d += .08) {
    const x = j.x + c * d, z = j.z + s * d, y = j.h + u * d, cam = camera(j.P, x, z); for (const f of j.P.focare) if (f.viata > .05 && f.cam === cam?.id && Math.hypot(f.x - x, f.z - z) < .45 && y < f.y + 1.2 * f.viata) return 380 + f.viata * 260; for (const v of j.P.victime) if (v.stare < 2 && (v.ascuns == null || v.gasit) && y < .3 && Math.hypot(v.x - x, v.z - z) < .55) return 34;
    for (const q of j.P.usi) if (inchisa(q) && Math.abs(x - q.x) < (q.ax === 'x' ? .06 : USA / 2) && Math.abs(z - q.z) < (q.ax === 'x' ? USA / 2 : .06)) return q.calda ? 170 - 135 * Math.min(1, q.racit) : 21; if (y < .02) return 19; if (y > 2.46) return j.P.focare.some(f => f.viata > .05 && f.cam === cam?.id) ? 240 : 46;
    for (const b of j.B) if (x > b.x0 && x < b.x1 && z > b.z0 && z < b.z1 && (!b.k || y < b.h)) return 20 + Math.max(0, y - 1.2) * 9 + j.P.focare.reduce((a, f) => a + (f.cam === (camera(j.P, x - c * .2, z - s * .2)?.id ?? -1) ? f.viata * 90 / (1 + 2 * ((f.x - x) ** 2 + (f.z - z) ** 2)) : 0), 0); } return 20;
}
// câți bari îți trebuie ca să ajungi afară de aici, cu tot cu rezerva
export const nevoie = j => { const d = distanta(j.P, j.x, j.z), cu = j.duce != null; return REZ + (Number.isFinite(d) ? d : 0) * (cu ? 76 / (1.05 * .58) : 50 / 1.05) / VOL / 60 * ACC; };
export { drumuri, inauntru, GROS, USA };
