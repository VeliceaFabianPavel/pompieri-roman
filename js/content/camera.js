// Camera în flăcări: fenomenele de văzut și misiunile de rezolvat.
import { nou, pas } from '../lib/simfoc.js';

// rulează incendiul până la o condiție și păstrează istoricul pentru grafic
export function pregateste(o, gata, dupa) {
  const s = nou(o), h = [[0, 20, 21]]; let n = 0; while (!gata(s) && n++ < 1500) { pas(s, .5); if (n % 4 === 0) h.push([s.t, s.T, s.O]); } if (dupa) for (const [f, t] of dupa) { f(s); for (let i = 0; i < t; i++) { pas(s, 1); if (i % 2) h.push([s.t, s.T, s.O]); } } return { s, h };
}
export const FENOMENE = [
  { id: 'flashover', t: 'Flashover', d: 'Toată camera se aprinde deodată', usa: 1, g: 'flashover', mis: 'dormitor', semne: ['Stratul de fum coboară repede și se îndesește.', 'Limbi de foc prin fum, sub tavan.', 'Căldura te apasă spre podea.', 'Mobila scoate fum fără să fie atinsă de flacără.'],
    cap: [[s => s.T < 90, 'Arde un singur fotoliu. Fumul abia se strânge sub tavan.'], [s => s.T < 300, 'Fumul iese pe sus, aerul intră pe jos, albastru în desen. Cu ușa deschisă, focul are tot ce îi trebuie.'], [s => s.roll < .55, 'Plafonul trece de 300 °C și încălzește de sus toată mobila.'], [s => !s.fo, 'Rollover: limbile de foc de sub tavan sunt ultimul avertisment.'], [() => true, 'Flashover. Au trecut circa patru minute de la prima flacără.']], gata: s => s.fo && s.t - s.tFo > 14, fin: 'Tot ce era în cameră s-a aprins în câteva secunde. Din acest moment nu se mai intră: se atacă din prag, continuu.' },
  { id: 'rollover', t: 'Rollover', d: 'Flăcări care aleargă pe sub tavan', usa: 1, g: 'flashover', mis: 'dormitor', semne: ['Flăcările aleargă pe tavan, dinspre focar spre ușă.', 'Podeaua încă nu arde.', 'Este ultimul avertisment înainte de flashover.', 'Răspunsul: pulsuri scurte, îndreptate în sus.'],
    cap: [[s => s.T < 90, 'Arde un singur fotoliu.'], [s => s.T < 300, 'Fumul este combustibil nears. Se strânge sub tavan și se încălzește.'], [s => s.roll < .55, 'Plafonul urcă. La peste 400 °C, fumul începe să ardă singur.'], [() => true, 'Rollover. Arde fumul, nu mobila.']], gata: s => s.roll > .86, fin: 'Aici se câștigă sau se pierde camera. Dă câteva pulsuri la plafon și vezi cum se retrag flăcările.', liber: true },
  { id: 'backdraft', t: 'Backdraft', d: 'Aerul nou aprinde gazele acumulate', usa: 0, g: 'backdraft', mis: 'usa', semne: ['Aproape fără flăcări: oxigenul a scăzut sub 13 %.', 'Fum galben-maroniu, care iese și este tras înapoi pe la crăpături.', 'Geam înnegrit și fierbinte.', 'La deschidere, aerul intră jos, apoi suflul iese spre tine.'],
    cap: [[s => s.T < 90 && s.t < 120, 'Același fotoliu, dar ușa și fereastra sunt închise.'], [s => s.O > 15 && !s.usa, 'Fumul umple camera, iar oxigenul scade.'], [s => s.G < .3 && !s.usa, 'Flăcările se sufocă. Mobila fierbinte scoate în continuare gaze.'], [s => !s.usa, 'Din hol: fumul iese pe la toc, apoi este tras înapoi. Incendiul „respiră”.'], [s => s.exp < .01 && s.jurnal.every(j => j.k !== 'bd'), 'Cineva deschide ușa. Aerul intră pe jos și se amestecă cu gazele.'], [() => true, 'Backdraft. Gazele s-au aprins dintr-odată și au ieșit cu suflu pe ușă.']], gata: s => s.jurnal.some(j => j.k === 'bd') && s.exp < .02, fin: 'Între deschidere și suflu trec câteva secunde, destul cât să pășești exact în fața ușii. De aceea stai lateral și răcești prin crăpătură.' },
];
const stins = s => s.ud >= .97, aerisit = s => stins(s) && s.T < 115 && s.z > 1.65;
export const MISIUNI = [
  { id: 'dormitor', t: 'Ușa deschisă', d: 'Mai ai sub un minut până la flashover', norma: 65, g: 'flashover', zi: 'Fotoliul arde de aproape trei minute, iar ușa a rămas deschisă. Oprește flashoverul și stinge.', start: () => pregateste({ usa: 1 }, s => s.T > 335),
    scop: [['Fără flashover', s => !s.fo], ['Focarul stins', stins], ['Fumul scos', aerisit]], cum: 'Pulsuri scurte la plafon, una la câteva secunde, până scade temperatura. Apoi atacă focarul până se stinge și abia la final deschide fereastra. Dacă nu ești gata, închide ușa: câștigi timp.' },
  { id: 'usa', t: 'Ușa închisă', d: 'Citești fumul din hol și decizi', norma: 90, g: 'backdraft', hol: true, zi: 'Proprietarul a închis ușa când a ieșit, acum cinci minute. Citește semnele din hol și intră în siguranță.', start: () => pregateste({}, s => s.t > 330),
    scop: [['Fără backdraft', s => s.jurnal.every(j => j.k !== 'bd')], ['Focarul stins', stins], ['Fumul scos', aerisit]], cum: 'Crapă ușa, dă două pulsuri prin deschidere, închide și așteaptă câteva secunde. Repetă până când fumul nu mai este tras înăuntru, apoi deschide, atacă focarul și ventilează.' },
  { id: 'fereastra', t: 'Flăcări pe fereastră', d: 'Ardere generalizată, cu ușa închisă', norma: 80, g: 'ventilare', zi: 'Camera arde generalizat, iar flăcările ies pe fereastră. Ușa dinspre hol este închisă.', start: () => pregateste({ usa: 1 }, s => s.fo && s.t - s.tFo > 30, [[s => { s.geam = 1; s.usa = 0; s.jurnal.length = 0; }, 25]]),
    scop: [['Fără tiraj spre hol', (s, e) => !e.some(x => x.k === 'tiraj')], ['Focarul stins', stins], ['Fumul scos', aerisit]], cum: 'Cât timp ușa este închisă, jetul lucrează din exterior, prin fereastră. Ține-l continuu până cad flăcările, apoi deschide ușa și termină focarul. Dacă deschizi ușa întâi, faci tiraj și focul vine spre tine.' },
];
// greșelile, fiecare numărată o singură dată
export const GRESELI = {
  fo: ['Camera a ajuns la flashover.', 40], bd: ['Ai provocat un backdraft pe ușă.', 60], bdg: ['Gazele au explodat pe fereastră. Dacă erau oameni în stradă, îi lovea.', 30], geam: ['Ai spart fereastra înainte să fie stins focul: i-ai dat aer.', 20], abur: ['Prea multe pulsuri la rând. Aburul coboară și te opărește.', 10],
  fara: ['Ai început atacul fără să răcești fumul de deasupra ta.', 10], tiraj: ['Ai deschis ușa cu focul în plin: tirajul a adus flăcările în hol.', 25],
};
