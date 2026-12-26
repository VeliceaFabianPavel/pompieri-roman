// Incendiul într-o cameră de 5,2 × 4 × 2,6 m, model didactic cu două straturi: aer jos, fum sus. Temperaturi în °C, puteri în kW, timp în secunde.
// Focul crește cu pătratul timpului cât are oxigen; plafonul se încălzește din bilanțul de energie; prin ușă și fereastră iese fum pe sus și intră aer pe jos.
const lim = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lin = (a, b, x) => { const k = lim((x - a) / (b - a)); return k * k * (3 - 2 * k); };
export const CRAPATA = .16, MARE = 6400; // cât din ușă rămâne deschis când o crapi; puterea după aprinderea generalizată

export const nou = (o = {}) => ({
  t: 0, ard: 0, Q: 0, Qs: 0, T: 20, Tp: 20, Tu: 20, z: 2.6, O: 21, G: 0, comb: 1, usa: 0, geam: 0, fo: false, tFo: 0, roll: 0, rad: 0,
  ud: 0, abur: 0, jet: 0, puls: 0, apa: 0, prag: null, exp: 0, expLa: '', jurnal: [], ...o,
});
const scrie = (s, k, t) => { if (!s.jurnal.some(j => j.k === k)) s.jurnal.push({ k, t, la: s.t }); };
// cât de periculos este să intre aer acum: 0 deloc, 1 sigur
export const risc = s => lin(.22, .36, s.G) * lin(190, 250, s.T) * lin(15.4, 13.6, s.O);
// prin cât din deschideri poate curge
const guri = s => 2.6 * s.usa + 1.6 * s.geam + .06;

export function pas(s, dt) {
  for (let r = dt; r > 1e-6; r -= .25) unPas(s, Math.min(r, .25)); return s;
}
function unPas(s, dt) {
  s.t += dt; const W = guri(s), tiraj = lim(Math.sqrt(Math.max(0, s.T - 20) / 250)), ma = .5 * W * Math.max(.05, tiraj);
  // cât ar arde cu aer din belșug și cât arde de fapt
  const aer = s.fo ? lin(8, 13.5, s.O) : lin(10.8, 15.8, s.O); if (s.t > 0) s.ard += dt * (.12 + .88 * aer) * (1 - s.ud) * (s.geam && s.usa > .3 ? 1.8 : 1); // tirajul dintre ușă și fereastră ațâță focul
  const inainte = Math.min(2700, .05 * s.ard * s.ard + 6); s.Qs = (s.fo ? inainte + (MARE - inainte) * lin(0, 14, s.t - s.tFo) : inainte) * lin(0, .34, s.comb); s.Q = s.Qs * (1 - s.ud) * aer; if (s.t <= 0) s.Q = 0;
  s.comb = Math.max(0, s.comb - s.Q * dt / 3.4e6);
  // plafonul, pereții, fața din hol a ușii
  const hA = 1.75 * ((s.T + 273) / 800) ** 3 * (.35 + .65 * lim((2.6 - s.z) / 2)); s.T += dt * (.65 * s.Q - hA * (s.T - s.Tp) - 1.05 * ma * (s.T - 20)) / 55; s.Tp += dt * (hA * (s.T - s.Tp) / 520 - (s.Tp - 20) * .0007); s.Tu += dt * ((20 + (s.T - 20) * .3) - s.Tu) / 170; s.T = lim(s.T, 18, 1150);
  // oxigen și gaze nearse
  s.O = lim(s.O + dt * (-s.Q * 1.07e-4 + .045 * ma * (21 - s.O)), 2, 21); s.G = lim(s.G + dt * (.0062 * lim((s.T - 210) / 220, 0, 1.2) * lim((15.8 - s.O) / 3) * (1 - s.ud) * (s.Qs > 60 ? 1 : 0) - .028 * ma * s.G - .0005 * s.G));
  // stratul de fum coboară cu cât arde mai tare; cu ușa deschisă se oprește la jumătatea ei
  const scos = W > .3, stins = s.Q < 60 && s.T < 130, jos = s.fo && s.ud < .9 ? .35 : scos ? (stins ? 2.6 : 1.12 - .3 * lin(300, 2500, s.Q)) : stins && s.G < .05 && s.T < 45 ? s.z : .12; if (jos < s.z) s.z -= dt * (s.z - jos) * (.002 + .022 * Math.cbrt(lim(s.Q / 900))) * (s.fo ? 3 : 1); else s.z += dt * (jos - s.z) * (.004 + .05 * ma);
  s.rad = .66 * 5.67e-11 * ((s.T + 273) ** 4 - 293 ** 4) * lim((2.62 - s.z) / 1.1, .1, 1); s.roll += (lin(400, 545, s.T) * lin(12, 13.5, s.O) * (1 - s.ud) - s.roll) * Math.min(1, dt * .3);
  if (s.roll > .55 && !s.fo) scrie(s, 'roll', 'Rollover'); if (!s.fo && s.rad > 20 && s.O > 13.2 && s.Q > 650) { s.fo = true; s.tFo = s.t; scrie(s, 'fo', 'Flashover'); }
  // apa: jetul pe focar stinge, pulsul răcește gazele, prea multă apă înseamnă abur
  if (s.jet) { const vede = s.z > .95 || s.fo || s.jet > 1 ? 1 : .45, rep = .3 / (1 + s.Qs / 1300) * vede * Math.min(1.6, s.jet); s.ud = lim(s.ud + dt * rep); s.T -= dt * Math.max(0, s.T - 90) * .055; s.abur += dt * .16; s.apa += dt * 6.7 * s.jet; } else if (s.ud > 0 && s.ud < .97) s.ud = Math.max(0, s.ud - dt * .006 * lim(s.T / 300)); if (s.ud >= .97) s.ud = Math.min(1, s.ud + dt * .1);
  s.abur = Math.max(0, s.abur - dt * (.16 + .1 * ma)); s.puls = Math.max(0, s.puls - dt);
  // aerul intrat se amestecă pe jos cu gazele, apoi totul se aprinde cu suflu
  if (s.prag) { const p = s.prag, deschis = p.la === 'usa' ? s.usa : s.geam; p.larg ||= deschis > .5; if (deschis < .05) { s.prag = null; if (p.larg) scrie(s, 'inchis', 'Ai închis la timp'); } else { p.t -= dt * (deschis > .5 ? 1 : .45); if (p.t <= 0) { const k = lin(.18, .3, s.G) * lin(150, 215, s.T); s.prag = null; if (k > .3) { s.exp = 1; s.expLa = p.la; s.T = Math.max(s.T, 820); s.O = Math.max(s.O, 15); s.G *= .12; s.fo = true; s.tFo = s.t - 6; s.geam = 1; s.z = .4; scrie(s, 'bd', 'Backdraft'); } } } }
  else if (!s.exp && risc(s) > .4 && (s.usa > .05 || s.geam)) s.prag = { la: s.usa > .05 ? 'usa' : 'geam', t: 4.6, T: 4.6 };
  s.exp = Math.max(0, s.exp - dt / 2.6);
}
// un puls scurt spre plafon: gazele se răcesc și se contractă
export function puls(s) {
  const cald = s.T > 110; s.puls = .7; s.apa += 3.5; if (cald) { s.T -= (s.T - 90) * .15; s.G *= .86; s.roll *= .5; s.z = Math.min(2.5, s.z + .1); s.abur += .34; } if (s.abur > 1.25) { s.z = Math.max(.3, s.z - .45); return 'abur'; } return cald ? 'racit' : 'cade';
}
// ce se vede din hol, cu ușa închisă sau crăpată
export function semne(s) {
  const k = risc(s), l = []; if (s.usa > .05 && s.usa < .5) l.push(k > .4 ? 'Aerul este tras înăuntru, pe jos, cu șuierat.' : s.T > 90 ? 'Fumul iese pe sus, aerul intră liniștit pe jos.' : 'Iese doar abur.');
  if (s.usa < .05) l.push(k > .3 ? 'Fumul iese pe la crăpături, apoi este tras înapoi. Incendiul „respiră”.' : s.T > 160 ? 'Iese fum pe deasupra ușii, constant.' : s.G > .1 || s.z < 1.6 ? 'Puțin fum pe la toc, fără presiune.' : 'Nu iese fum pe la toc.'); l.push(k > .3 ? 'Fumul este galben-maroniu, dens.' : s.T > 260 ? 'Fumul este negru și iese cu putere.' : s.abur > .2 || s.ud > .5 ? 'Fumul este deschis la culoare: este mai mult abur.' : 'Fumul este cenușiu, subțire.'); return l;
}
// ce se întâmplă acum, într-o propoziție, și ce este de făcut
export function acum(s) {
  if (s.exp > .1) return ['Backdraft! Gazele nearse s-au aprins și au ieșit cu suflu.', 'Nu stai niciodată în dreptul deschiderii.', 'alert']; if (s.prag) return ['Aerul intră pe jos și se amestecă cu gazele fierbinți.', 'Închide imediat și ferește-te din fața ușii.', 'alert'];
  if (s.ud >= .97) return s.T > 110 || s.z < 1.7 ? ['Focarul este stins, dar fumul a rămas.', 'Ventilează: deschide ușa și fereastra.', ''] : ['Focarul este stins și fumul iese.', 'Caută focarele ascunse și rămâi pe ARAC.', 'bun']; if (s.fo && s.Q > 900) return s.t - s.tFo < 12 ? ['Flashover. S-a aprins toată încăperea.', 'Nimeni nu mai intră. În cameră nu se supraviețuiește, nici în costum.', 'alert'] : ['Ardere generalizată. Arde tot ce este în cameră.', 'Atacă din afara camerei, continuu, și apără vecinătățile.', 'warn'];
  if (s.fo) return s.comb < .4 ? ['Regresie. Combustibilul se termină.', 'Stinge jarul, caută focare ascunse, ferește-te de prăbușire.', ''] : ['Focul are puțin aer, dar camera este fierbinte.', 'Continuă atacul din prag.', 'warn']; if (risc(s) > .4) return ['Focul s-a sufocat, dar camera este plină de gaze fierbinți.', 'Nu deschide larg. Crapă ușa, dă două-trei pulsuri, închide, repetă.', 'warn'];
  if (s.roll > .55) return ['Rollover: limbi de foc aleargă pe sub tavan.', 'Pulsuri scurte în sus, acum. Urmează flashoverul.', 'alert']; if (s.T > 330 && s.O > 13) return ['Căldura de la plafon crește repede.', 'Răcește gazele cu pulsuri scurte, apoi atacă focarul.', 'warn']; if (s.O < 14 && s.T > 150) return ['Oxigenul scade și flăcările se micșorează.', 'Gazele rămân fierbinți: pregătește apa înainte să deschizi.', 'warn'];
  if (s.z < 1.35 && s.T > 80) return ['Stratul de fum coboară.', 'Lucrează jos, pe genunchi, sub fum.', '']; if (s.t < 1) return ['Fotoliul a luat foc.', 'Pornește timpul și privește ce face fumul.', '']; return s.T < 90 ? ['Arde un singur obiect. Aerul ajunge.', 'Un stingător sau o linie C ajung acum.', ''] : ['Focul crește și fumul se strânge sub tavan.', 'Atacă focarul cât este mic.', ''];
}
