// Pompa autospecialei, model didactic: ce arată manometrele când schimbi turația, liniile și sursa. Presiuni în bar, debite în l/min, timp în secunde.
export const T_MIN = 700, T_MAX = 2400, CAP = 4000, REPEDE = 6; // timpul din cisternă curge de șase ori mai repede
export const LINII = [['Linia 1', 141, 'închisă'], ['Linia 2', 141, 'închisă'], ['Tunul', 560, 'închis']]; // debit la 1 bar cu robinetul deschis: 400 l/min la 8 bar pe linie, 1.600 l/min la tun

export const nou = (o = {}) => ({
  frana: false, neutru: false, amb: false, tAmb: 0, pto: false, tur: T_MIN, rot: 0, sursa: null, umple: false, recirc: false, vid: 0, trage: false, apa: 0,
  l: [0, 0, 0], tv: [1, 1, 1], k: [1, 1, 1], q: [0, 0, 0], Q: 0, Qh: 0, lvl: CAP, pin: 0, pout: 0, temp: 18, cav: 0, gol: 0, uzura: 0, goliri: false,
  hid: 4, h: 4, surse: ['cis', 'hid', 'rau'], t: 0, gres: [], iertat: 0, ...o,
});
const lin = (v, t, k) => v + (t - v) * Math.min(1, k);
export const greseala = (s, k, t, p = 5) => { const u = s.gres.findLast(g => g.k === k); if (u && s.t - u.la < 8) { u.la = s.t; return false; } s.gres.push({ k, t, p, la: s.t }); return true; };

// manevrele din cabină; întorc explicația când ordinea nu este bună
export const cabina = {
  frana: s => { if (s.frana && s.pto) return greseala(s, 'frana', 'Frâna de parcare rămâne trasă cât timp lucrează pompa.'), 'Lasă frâna trasă: cu priza cuplată, mașina poate porni din loc.'; s.frana = !s.frana; return ''; },
  neutru: s => { if (s.pto && s.neutru) return greseala(s, 'neutru', 'Schimbătorul rămâne la punctul mort cât timp lucrează pompa.'), 'Rămâi la punctul mort cât timp priza este cuplată.'; if (!s.frana && !s.neutru) return greseala(s, 'frana0', 'Ai scos din viteză fără frâna de parcare.'), 'Întâi frâna de parcare. Pe pantă, mașina pleacă singură.'; s.neutru = !s.neutru; return ''; },
  amb: s => { s.amb = !s.amb; s.tAmb = 0; return ''; },
  pto: s => {
    if (!s.pto) {
      if (!s.frana || !s.neutru) return greseala(s, 'pto0', 'Ai cuplat priza cu mașina neasigurată.'), 'Priza se cuplează doar cu frâna trasă și schimbătorul la punctul mort.';
      if (!s.amb) return greseala(s, 'pto1', 'Ai cuplat priza fără ambreiaj.', 8), 'Se aud pinioanele. Calcă ambreiajul înainte.'; if (s.tAmb < 3) return greseala(s, 'pto2', 'Ai cuplat priza prea repede după ambreiaj.'), 'Prea repede: așteaptă 3–5 secunde, până se opresc pinioanele.';
      if (s.tur > 900) return greseala(s, 'pto3', 'Ai cuplat priza cu motorul turat.'), 'Coboară întâi turația la ralanti.'; s.pto = true; return '';
    }
    if (!s.amb) return greseala(s, 'pto4', 'Ai decuplat priza fără ambreiaj.'), 'Calcă ambreiajul și apoi decuplează priza.'; if (s.tur > 900) return greseala(s, 'pto5', 'Ai decuplat priza cu motorul turat.'), 'Coboară întâi turația la ralanti.'; s.pto = false; return '';
  },
};
// robinetul se mișcă până la valoarea cerută; prea repede înseamnă lovitură de berbec
export function robinet(s, i, v, dt) { const viteza = Math.abs(v - s.l[i]) / Math.max(dt, .016); s.l[i] = v; return viteza; }

export function pas(s, dt) {
  s.t += dt; if (s.amb) s.tAmb += dt; const merge = s.pto && !s.amb, n = merge ? s.tur : 0; s.rot = lin(s.rot, n, dt * 3); const w = s.rot / T_MAX;
  // apa ajunge la pompă: prin cădere din cisternă, cu presiune de la hidrant, cu vid din râu
  const deschis = s.l.some((v, i) => v > .03), areApa = s.sursa === 'cis' ? s.lvl > 1 : Boolean(s.sursa);
  if (s.sursa === 'rau') { if (!s.apa) { const bun = s.trage && merge && !deschis && s.tur >= 1100; s.vid = Math.max(0, Math.min(1.05, s.vid + (bun ? dt / 7 : -dt / (s.trage ? 4 : 14)))); if (s.vid >= 1) s.apa = 1; } } else if (areApa) { s.apa = Math.min(1, s.apa + dt / 1.6); s.vid = 0; } else s.apa = Math.max(0, s.apa - dt / 1.2);
  if (!s.sursa) s.vid = Math.max(0, s.vid - dt / 5);
  const plin = s.apa >= 1, H = 15 * w * w, S = s.l.reduce((a, v, i) => a + LINII[i][1] * s.k[i] * s.tv[i] * Math.sin(Math.min(1, v) * Math.PI / 2) ** 1.5, 0) + (s.recirc ? 26 : 0), c = 3.2e-7;
  // presiunea la intrare depinde de debit; se caută punctul comun prin câteva treceri
  let pin = 0, p = 0, Q = 0, cav = 0; const um = s.sursa === 'hid' && s.umple && s.lvl < CAP ? 420 : 0; for (let i = 0; i < 12; i++) {
    pin = !s.sursa ? 0 : s.sursa === 'cis' ? .16 * s.lvl / CAP - 2.6e-8 * Q * Q : s.sursa === 'hid' ? s.hid - 1.9e-6 * (Q + um) ** 2 : plin ? -s.h / 10 - 4.2e-8 * Q * Q : -s.h / 10 * Math.min(1, s.vid);
    const lim = s.sursa === 'hid' ? .4 : -.82; cav = plin && Q > 40 && s.sursa !== 'cis' ? Math.max(0, Math.min(1, (lim - pin) / .5)) : 0; const P = plin ? Math.max(0, Math.max(pin, -.95) + H) / (1 + c * S * S) * (1 - .55 * cav) : 0; p = (p + P) / 2; Q = (Q + S * Math.sqrt(p)) / 2;
  }
  if (s.sursa === 'hid' && pin < -.3) pin = -.3; if (s.sursa === 'rau') pin = Math.max(pin, -.95);
  s.cav = cav; const tremur = cav > .05 ? (Math.random() - .5) * 2.4 * cav : 0; s.pin = lin(s.pin, pin + tremur * .12, dt * 5); s.pout = Math.max(0, lin(s.pout, p + tremur, dt * 6));
  s.q = s.l.map((v, i) => LINII[i][1] * s.k[i] * s.tv[i] * Math.sin(Math.min(1, v) * Math.PI / 2) ** 1.5 * Math.sqrt(s.pout)); s.Q = s.q.reduce((a, b) => a + b, 0) + (s.recirc ? 26 * Math.sqrt(s.pout) : 0); s.Qh = s.sursa === 'hid' ? s.Q + um : 0;
  const net = (s.sursa === 'cis' ? s.q.reduce((a, b) => a + b, 0) : 0) - um; s.lvl = Math.max(0, Math.min(CAP, s.lvl - net / 60 * dt * REPEDE));
  // fără apă sau cu liniile închise, pompa se încălzește
  s.gol = merge && !plin && s.rot > 900 && !(s.sursa === 'rau' && s.trage) ? s.gol + dt : 0; const cald = merge && plin && s.Q < 60 && s.rot > 1000; s.temp = Math.max(18, Math.min(110, s.temp + (cald ? dt * 2.2 * (s.rot / 1500) ** 2 : s.gol ? dt * 3 : -dt * (s.Q > 60 ? 6 : .6))));
  const vina = s.t > s.iertat; // după un furtun spart ai câteva secunde să reacționezi
  if (cav > .15 && vina) greseala(s, 'cav', 'Pompa a cavitat.', 6); if (s.gol > 4) greseala(s, 'gol', 'Pompa a mers fără apă.', 8); if (s.temp > 85) greseala(s, 'cald', 'Pompa s-a supraîncălzit.', 8); if (s.pout > 12.3) greseala(s, 'mare', 'Ai trecut de 12 bar.', 6);
  if (s.sursa === 'hid' && plin && vina && s.pin < 1.45 && s.Q > 60) greseala(s, 'intrare', 'Intrarea de la hidrant a coborât sub 1,5 bar.', 4);
  return s;
}
// ce este mai urgent de spus celui de la panou
export function alarma(s) {
  if (s.cav > .1) return ['alert', s.sursa === 'hid' ? 'Cavitație. Ceri mai multă apă decât dă hidrantul: scade turația sau închide o linie.' : 'Cavitație. Vidul este prea mare: scade turația sau închide o linie.'];
  if (s.gol > 2.5) return ['alert', 'Pompa merge fără apă. Coboară turația și deschide sursa.']; if (s.pout > 12) return ['alert', 'Peste 12 bar: servanții nu mai pot ține țeava. Scade turația.'];
  if (s.sursa === 'hid' && s.apa >= 1 && s.pin < 1.5 && s.Q > 60) return ['warn', 'Intrarea este sub 1,5 bar. Scade debitul, altfel furtunul se turtește și pompa cavitează.'];
  if (s.temp > 55) return ['warn', 'Pompa lucrează cu liniile închise și se încălzește. Deschide o linie sau recircularea.']; if (s.sursa === 'cis' && s.lvl <= 1) return ['alert', 'Cisterna s-a golit.'];
  return null;
}
