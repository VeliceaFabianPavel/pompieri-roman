// Filme de pe YouTube, verificate pe 26 decembrie 2026. u: la ce te uiți.
export const CATEG = { fo: 'Flashover', bd: 'Backdraft', ro: 'Rollover', pr: 'Cum crește focul', te: 'Răcirea gazelor', li: 'Baterii litiu-ion', noi: 'Adăugate de tine' };
export const FILME = [
  { id: 'EnaicMWV9oI', c: 'fo', t: 'Backdraft și flashover', s: 'IGSU România', m: '2:49', ro: true, d: 'Cele două fenomene, explicate în română.', u: ['Ce diferență faci între ele?', 'Ce semne ai vedea de la ușă?'] },
  { id: 'BtMmymOxdjc', c: 'fo', t: 'Demonstrație de flashover', s: 'OakRidgeFD', m: '5:28', d: 'O cameră mobilată arde până la aprinderea generalizată.', u: ['Cât coboară fumul înainte de aprindere?', 'Cât trece de la prima flacără?'] },
  { id: '4H5oFCUTdSw', c: 'fo', t: 'Ce este flashoverul', s: 'NYU Fire Research', m: '2:15', d: 'Explicația scurtă, cu imagini din teste.', u: ['Când apar limbile de foc în fum?'] },
  { id: 'xh3XIIyxGJ0', c: 'fo', t: 'Piroliză și flashover', s: 'NYU Fire Research', m: '0:52', d: 'De ce scoate fum mobila care încă nu arde.', u: ['Ce obiecte scot fum fără flacără?'] },
  { id: 'FIybgIRrPnU', c: 'fo', t: 'Planul neutru', s: 'NYU Fire Research', m: '1:09', d: 'Unde se desparte fumul care iese de aerul care intră.', u: ['La ce înălțime este planul neutru? Coboară sau urcă?'] },
  { id: 'w4W82HIzUcc', c: 'fo', t: 'Testul NIST', s: 'AKFireTraining', m: '4:10', d: 'Flashover filmat în laborator.', u: ['Cât timp ai avea ca să ieși?'] },
  { id: 'PJiIwrF_XMc', c: 'bd', t: 'Flashover sau backdraft?', s: 'FireRescue Training Hub', m: '4:41', d: 'Diferența care contează când ești la ușă.', u: ['Ce lipsește la fiecare: aerul sau căldura?'] },
  { id: 'Izhvc4pHLxg', c: 'bd', t: 'Demonstrație din Coreea de Sud', s: 'Mike Pertz', m: '8:48', d: 'Backdraft provocat și explicat cadru cu cadru.', u: ['Vezi flăcări înainte de deschidere?', 'Cât trece de la intrarea aerului până la explozie?'] },
  { id: 'r3jWmx25jvY', c: 'bd', t: 'Introducere în backdraft', s: 'Matt Davis', m: '11:29', d: 'Lecție completă, cu machetă.', u: ['Cum se mișcă fumul la crăpături?'] },
  { id: 'Et_Y_kZXoQQ', c: 'bd', t: 'Antrenament în Țara Galilor', s: 'Keith Thomas', m: '3:26', d: 'Container de instruire.', u: ['Unde stau pompierii când se deschide ușa?'] },
  { id: 'eh6qnxmLCJk', c: 'bd', t: 'Backdraft pe machetă', s: 'Flashpoint Equipment', m: '0:48', d: 'Aceeași fizică, la scară mică.', u: ['Pe unde intră aerul, pe unde iese fumul?'] },
  { id: 'QvC9NmzXqSM', c: 'ro', t: 'Flăcări prin fum', s: 'skreberr', m: '0:40', d: 'Focul aleargă prin stratul de fum.', u: ['În ce direcție merg flăcările?', 'Arde podeaua?'] },
  { id: 'aV2bjCdqyTY', c: 'ro', t: 'Rollover văzut de sub cască', s: 'Fire Cam', m: '0:57', d: 'Filmat de un pompier aflat înăuntru.', u: ['Cât timp ai avea ca să răcești sau să ieși?'] },
  { id: '79rDCXSf-UM', c: 'ro', t: 'Container de instruire', s: 'Fire Engineering', m: '3:00', d: 'Cum se construiește și cum arde.', u: ['Când începe să coboare fumul?'] },
  { id: 'vmzkAe-ec_Y', c: 'pr', t: 'Cele patru stadii', s: 'UL Xplorlabs', m: '0:23', d: 'Incendiul unei camere, în 23 de secunde.', u: ['Recunoști stadiile de pe curba de mai sus?'] },
  { id: '87hAnxuh1g8', c: 'pr', t: 'Mobilă veche și mobilă nouă', s: 'Fire Safety Research Institute', m: '2:32', d: 'Materialele sintetice ajung la flashover mult mai repede.', u: ['Câte minute diferență sunt?'] },
  { id: 'bSP03BE74WA', c: 'pr', t: 'Ce face o ușă închisă', s: 'Fire Safety Research Institute', m: '5:46', d: 'Aceeași casă, cu ușa dormitorului închisă și deschisă.', u: ['Ce diferență de temperatură vezi?'] },
  { id: 'aDNPhq5ggoE', c: 'pr', t: 'Camera de acum 50 de ani', s: 'UL', m: '5:59', d: 'Comparație între două camere mobilate diferit.', u: ['Când arde generalizat fiecare?'] },
  { id: '7vz67z2Cufo', c: 'pr', t: 'Simularea unei case cu etaj', s: 'NIST', m: '12:08', d: 'Cum circulă fumul și căldura când se deschide o ușă.', u: ['Ce se schimbă pe scară după deschidere?'] },
  { id: 'jWtFn2oJ7oU', c: 'te', t: 'Pulsuri în fum', s: 'FireFighting Videos', m: '1:22', d: 'Răcirea gazelor, văzută de aproape.', u: ['Cât durează un puls?', 'Unde este îndreptat jetul?'] },
  { id: '3PHbIaT-TtM', c: 'li', t: 'De ce se aprind bateriile', s: 'StacheD Training', m: '3:08', d: 'Ambalarea termică, pe înțelesul tuturor.', u: ['Ce semne apar înainte de flacără?', 'De ce se reaprinde?'] },
];
// Curba incendiului: puncte [timp 0–100, °C la plafon], orientative.
export const CURBE = {
  aer: { t: 'Cu ușa deschisă', p: [[0, 20], [12, 45], [22, 110], [32, 230], [40, 400], [45, 560], [48, 780], [55, 930], [66, 1000], [76, 900], [86, 600], [94, 360], [100, 240]], f: [
    { la: 0, t: 'Început', s: 'inceput', v: 'Arde un singur obiect. Aerul ajunge, fumul este subțire.', c: 'Un stingător sau o linie C ajung.' },
    { la: 22, t: 'Creștere', s: 'crestere', v: 'Fumul se strânge sub tavan și încălzește tot ce este dedesubt.', c: 'Răcești gazele, ataci focarul, controlezi ușa.' },
    { la: 38, t: 'Rollover', s: 'rollover', v: 'Limbi de foc în fum. Căldura te apasă spre podea.', c: 'Pulsuri scurte, acum. Dacă nu ajută, ieși.' },
    { la: 45, t: 'Flashover și ardere generalizată', s: 'flashover', v: 'Arde tot, de la podea la tavan. Flăcările ies pe ușă și pe ferestre.', c: 'Nimeni înăuntru. Lucrezi din afara camerei și aperi vecinătățile.' },
    { la: 80, t: 'Regresie', s: 'regresie', v: 'S-a terminat combustibilul. Rămân jarul și o structură slăbită.', c: 'Ventilezi, cauți focare ascunse, te ferești de prăbușire. Păstrezi ARAC-ul.' },
  ] },
  inchis: { t: 'Cu totul închis', p: [[0, 20], [12, 45], [22, 110], [30, 210], [36, 300], [42, 330], [50, 285], [58, 240], [66, 215], [70, 205], [72, 420], [74, 820], [78, 960], [86, 930], [94, 760], [100, 610]], f: [
    { la: 0, t: 'Început', s: 'inceput', v: 'Arde un singur obiect, din aerul aflat în cameră.', c: 'Un stingător sau o linie C ajung.' },
    { la: 22, t: 'Creștere', s: 'inchis', v: 'Fumul umple camera. Oxigenul scade.', c: 'Pregătești apa înainte să deschizi ceva.' },
    { la: 44, t: 'Sufocare', s: 'sufocat', v: 'Flacăra scade, dar camera rămâne plină de gaze fierbinți. Fumul „respiră”.', c: 'Nu deschizi. Ceri deschidere sus sau răcești din exterior.' },
    { la: 70, t: 'Cineva deschide: backdraft', s: 'explozie', v: 'Aerul intră pe jos și totul se aprinde cu suflu, spre deschidere.', c: 'Stai lateral, la adăpostul peretelui, cu țeava pregătită.' },
    { la: 77, t: 'Ardere generalizată', s: 'flashover', v: 'Camera are acum aer și arde complet.', c: 'Ataci din afara camerei și aperi vecinătățile.' },
  ] },
};
