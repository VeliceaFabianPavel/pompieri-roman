// Misiunile de la panoul pompei: ordinele vin pe rând, ca la stație.
const p = (s, a, b) => s.pout >= a && s.pout <= b, desch = (s, i) => s.l[i] > .78, inch = (s, i) => s.l[i] < .04, merge = s => s.pto && !s.amb && s.apa >= 1;
const PORNESTE = { zi: 'Pornește pompa din cisternă.', cum: 'Frâna de parcare, punctul mort, ambreiajul 3–5 secunde, priza de putere, apoi eliberezi ambreiajul și deschizi cisterna.', gata: merge, tine: 1, norma: 32 };
const OPRESTE = { zi: 'Gata. Oprește pompa.', cum: 'Turația la ralanti, închizi liniile, apoi în cabină: ambreiaj și decuplezi priza.', gata: s => !s.pto && s.l.every(v => v < .04), tine: .5, norma: 28 };
export const MISIUNI = [
  { id: 'casa', t: 'Casă în flăcări', d: 'Două linii din cisternă, apoi treci pe hidrant.', surse: ['cis'], hid: 4.8, pasi: [
    PORNESTE,
    { zi: 'Linia 1, apă! 7 bar la pompă.', cum: 'Deschizi lent linia 1, apoi crești turația până la 7 bar.', bar: [6.5, 7.5], arata: '6,5–7,5 bar, linia 1', gata: s => desch(s, 0) && p(s, 6.5, 7.5), tine: 3, norma: 22 },
    { zi: 'Linia 2, apă! Rămâi la 7 bar.', cum: 'Când deschizi a doua linie, presiunea scade. O aduci la loc din turație.', bar: [6.5, 7.5], arata: '6,5–7,5 bar, liniile 1 și 2', gata: s => desch(s, 0) && desch(s, 1) && p(s, 6.5, 7.5), tine: 3, norma: 22 },
    { zi: 'Hidrantul este cuplat. Treci pe el și umple cisterna.', cum: 'Alegi hidrantul, scazi turația fiindcă apa vine deja cu presiune, apoi deschizi umplerea. Intrarea rămâne peste 1,5 bar.', bar: [6.5, 7.5], arata: '6,5–7,5 bar, intrarea peste 1,5', cand: s => { s.surse = ['cis', 'hid']; }, gata: s => s.sursa === 'hid' && s.umple && s.pin >= 1.5 && desch(s, 0) && desch(s, 1) && p(s, 6.5, 7.5), tine: 3, norma: 32 },
    { zi: 'Servantul 1 a închis țeava. Ține 7 bar.', cum: 'Curge mai puțină apă, deci presiunea urcă. Scazi turația.', bar: [6.5, 7.5], arata: '6,5–7,5 bar', cand: s => { s.tv[0] = 0; }, gata: s => p(s, 6.5, 7.5), tine: 3, norma: 16 },
    { zi: 'Incendiul este lichidat. Oprește pompa.', cum: OPRESTE.cum, cand: s => { s.tv[0] = 1; }, gata: OPRESTE.gata, tine: .5, norma: 28 },
  ] },
  { id: 'bloc', t: 'Etajul IV', d: 'Presiune mai mare, hidrant slab și un furtun care se sparge.', surse: ['cis'], hid: 3, pasi: [
    PORNESTE,
    { zi: 'Linia 1 urcă la etajul IV. Dă 9 bar.', cum: 'Cu circa 12 m mai sus pierzi 1,2 bar, de aceea cere mai mult decât la parter.', bar: [8.5, 9.5], arata: '8,5–9,5 bar, linia 1', gata: s => desch(s, 0) && p(s, 8.5, 9.5), tine: 3, norma: 24 },
    { zi: 'Linia 2 la etajul III. Tot 9 bar.', cum: 'Deschizi lent linia 2 și refaci presiunea din turație.', bar: [8.5, 9.5], arata: '8,5–9,5 bar, ambele linii', gata: s => desch(s, 0) && desch(s, 1) && p(s, 8.5, 9.5), tine: 3, norma: 22 },
    { zi: 'Hidrantul este cuplat, dar are presiune mică. Ai grijă la intrare.', cum: 'Treci pe hidrant, scazi turația și urmărești manometrul de la intrare: nu coborî sub 1,5 bar.', bar: [8.5, 9.5], arata: '8,5–9,5 bar, intrarea peste 1,5', cand: s => { s.surse = ['cis', 'hid']; }, gata: s => s.sursa === 'hid' && s.pin >= 1.5 && desch(s, 0) && desch(s, 1) && p(s, 8.5, 9.5), tine: 3, norma: 28 },
    { zi: 'S-a spart furtunul pe linia 2! Închide-o.', cum: 'Închizi linia 2 fără să o trântești și ții 9 bar pe linia 1.', bar: [8.5, 9.5], arata: 'Linia 2 închisă, 8,5–9,5 bar', cand: s => { s.k[1] = 2.7; s.iertat = s.t + 7; }, gata: s => inch(s, 1) && desch(s, 0) && p(s, 8.5, 9.5), tine: 2, norma: 14 },
    { zi: 'Furtunul este schimbat. Din nou linia 2.', cum: 'O deschizi lent, ca servanții să aibă timp să se așeze.', bar: [8.5, 9.5], arata: '8,5–9,5 bar, ambele linii', cand: s => { s.k[1] = 1; }, gata: s => desch(s, 0) && desch(s, 1) && p(s, 8.5, 9.5), tine: 3, norma: 22 },
    OPRESTE,
  ] },
  { id: 'rau', t: 'Apă din râu', d: 'Amorsezi, lucrezi pe absorbție, apoi intră aer pe sorb.', surse: ['rau'], pasi: [
    { zi: 'Cuplează priza de putere. Sorbul este în apă.', cum: 'Frâna de parcare, punctul mort, ambreiajul 3–5 secunde, priza, apoi eliberezi ambreiajul.', gata: s => s.pto && !s.amb, tine: .5, norma: 24 },
    { zi: 'Amorsează pompa. Apa este cu 4 m mai jos.', cum: 'Alegi absorbția, ții liniile închise, urci turația la 1.100–1.600 și ții apăsat pe vid până ajunge apa.', arata: 'Apa la pompă', gata: merge, tine: .5, norma: 26 },
    { zi: 'Linia 1, 6 bar.', cum: 'Deschizi lent linia 1 și potrivești turația.', bar: [5.5, 6.5], arata: '5,5–6,5 bar, linia 1', gata: s => desch(s, 0) && p(s, 5.5, 6.5), tine: 3, norma: 22 },
    { zi: 'Dă apă și la tun. 6 bar.', cum: 'Tunul cere mult debit. Crești turația și te uiți la vid: sub −0,8 bar pompa cavitează.', bar: [5.5, 6.5], arata: '5,5–6,5 bar, linia 1 și tunul', gata: s => desch(s, 0) && desch(s, 2) && p(s, 5.5, 6.5), tine: 3, norma: 26 },
    { zi: 'Sorbul a ieșit din apă, s-a pierdut amorsarea. Ia-o de la capăt.', cum: 'Închizi liniile, aduci turația la 1.100–1.600, faci din nou vid, apoi redeschizi linia 1.', bar: [5.5, 6.5], arata: '5,5–6,5 bar, linia 1', cand: s => { s.apa = 0; s.vid = 0; }, gata: s => s.apa >= 1 && desch(s, 0) && p(s, 5.5, 6.5), tine: 3, norma: 45 },
    { zi: 'Gata, oprește. Este ger: golește pompa.', cum: 'Turația la ralanti, închizi liniile, decuplezi priza din cabină, apoi deschizi golirile la panou.', gata: s => !s.pto && s.l.every(v => v < .04) && s.goliri, tine: .5, norma: 36 },
  ] },
];
// în modul liber, panoul spune mereu ce urmează
export const urmeaza = s => !s.frana ? 'Trage frâna de parcare.' : !s.neutru ? 'Pune schimbătorul la punctul mort.' : !s.pto && !s.amb ? 'Calcă ambreiajul.' : !s.pto && s.tAmb < 3 ? 'Așteaptă 3–5 secunde, până se opresc pinioanele.' : !s.pto ? 'Cuplează priza de putere.' : s.amb ? 'Eliberează lin ambreiajul.'
  : !s.sursa ? 'La panou, deschide o sursă de apă: cisterna, hidrantul sau absorbția.' : s.sursa === 'rau' && s.apa < 1 ? (s.l.some(v => v > .03) ? 'Pentru vid, toate liniile trebuie să fie închise.' : s.tur < 1100 ? 'Urcă turația la 1.100–1.600 pentru amorsare.' : 'Ține apăsat pe vid până ajunge apa la pompă.') : s.apa < 1 ? 'Apa umple pompa.' : s.l.every(v => v < .1) ? 'Deschide lent o linie.'
    : s.pout < 6 ? 'Crește turația până la 7–8 bar.' : s.pout > 10 ? 'Scade turația: 8–10 bar ajung pentru o intervenție obișnuită.' : s.l.filter(v => v > .1).length < 2 ? 'Bine. Deschide încă o linie și vezi cum scade presiunea.' : s.sursa === 'cis' ? 'Cisterna se golește. Treci pe hidrant și umple-o la loc.' : 'Lucrezi stabil. Încearcă tunul și urmărește intrarea.';
