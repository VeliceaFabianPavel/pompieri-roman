// Atelierul de descarcerare: misiunile, uneltele, piesele mașinii și tot ce spune jocul. Regulile sunt în js/lib/simextragere.js.
const P = { S: 'stânga', D: 'dreapta' };
export const USA = { FS: 'ușa șoferului', SS: 'ușa din spate, stânga', FD: 'ușa din față, dreapta', SD: 'ușa din spate, dreapta' };
export const GEAM = { FS: 'geamul șoferului', SS: 'geamul din spate, stânga', FD: 'geamul din față, dreapta', SD: 'geamul din spate, dreapta', LN: 'luneta', PB: 'parbrizul' };
export const stalp = id => `stâlpul ${id[0]}, ${P[id[1]]}`;

export const MISIUNI = [
  { id: 'usa', t: 'Ușa blocată', g: 'Ușor', d: 'Izbitură în ușa șoferului. Scoți ușa și ai pe unde să îl aduci afară.', o: 'Mașină lovită în ușa șoferului. El vorbește, îl doare gâtul, iar ușa lui nu se mai deschide.' },
  { id: 'lateral', t: 'Lovită din lateral', g: 'Mediu', d: 'Tabla a intrat peste șofer. O ușă scoasă nu ajunge: deschizi toată laterala.', o: 'Impact lateral puternic, în ușa șoferului. Este conștient și respiră greu.' },
  { id: 'frontal', t: 'Picioare prinse', g: 'Greu', d: 'Bordul stă pe picioarele șoferului. Scoți plafonul, apoi împingi bordul.', o: 'Impact frontal. Șoferul este conștient, dar nu își poate mișca picioarele: bordul este pe ele.' },
  { id: 'electrica', t: 'Electrică, în stâlp', g: 'Greu', d: 'Nu face zgomot, dar poate porni. Întâi o oprești de tot.', o: 'Mașină electrică intrată într-un stâlp. Șoferul este prins sub bord, iar pe ecran scrie READY.' },
];

// atelierul liber: ce mașină și ce accident
export const TIP = [['hatch', 'Hatchback'], ['berlina', 'Berlină'], ['suv', 'SUV']];
export const ACC = [['frontal', 'Frontal'], ['lateral', 'Lateral'], ['stalp', 'În stâlp'], ['usa', 'Ușă blocată'], ['rasturnat', 'Plafon turtit'], ['intacta', 'Neatinsă']];

// numele de pe buton și ce face unealta
export const UNELTE = {
  cala: ['Cale', 'Stau sub prag, la stâlpii A și C. Sub stâlpul B pui un bloc când urmează să împingi bordul.'],
  pana: ['Pene', 'Două la aceeași roată, de o parte și de alta.'],
  cheie: ['Contact', 'P, frâna de mână, contactul oprit, cheia departe de mașină.'],
  bat: ['Baterie', 'Întâi borna minus, apoi plus.'],
  bucla: ['Bucla', 'Cablul cu etichetă galbenă, arătat de fișa de salvare. Tăiat, oprește înalta tensiune.'],
  medic: ['Paramedic', 'Ține capul în ax și acoperă victima. Îi trebuie un minut până este gata.'],
  punct: ['Punctator', 'Pentru geamurile securizate: lateralele și luneta.'],
  geam: ['Fierăstrău', 'Pentru parbriz, care este laminat și nu se sparge.'],
  peel: ['Peel & Peek', 'Tragi capitonajul de pe stâlp și te uiți unde este butelia airbagului.'],
  foa: ['Foarfecă', 'Taie stâlpii și balamalele unei uși deschise.'],
  dep: ['Depărtător', 'Deschide ușile înțepenite. După ce ai tăiat stâlpul B, împinge toată laterala.'],
  cil: ['Cilindru', 'Se sprijină pe prag, la stâlpul B, și împinge bordul de pe picioare.'],
  plaf: ['Plafon', 'Îl ridică patru oameni, după ce stâlpii sunt tăiați sus.'],
  huse: ['Huse', 'Acoperi muchiile tăiate înainte să treacă victima pe lângă ele.'],
  scoate: ['Extragere', 'Pe targă, în ax, la comanda celui care ține capul.'],
  tai: ['Taie liber', 'Trage cu degetul pe tablă, de unde până unde tai. Ca să rotești mașina, tragi de lângă ea.'],
  lov: ['Lovește', 'Atinge tabla în locul pe care vrei să îl îndoi.'],
};

// semnul scurt de pe mașină
export const semn = (u, la) => ({ cala: { F: 'A', B: 'B', S: 'C' }[la[0]], pana: 'Roată', cheie: 'Contact', bat: la === 'minus' ? '−' : '+', bucla: 'Bucla', medic: 'Intră', punct: { LN: 'Lunetă', PB: 'Parbriz' }[la] || 'Geam', geam: 'Parbriz', peel: la[0], foa: 'ABC'.includes(la[0]) ? la[0] : 'Balamale', dep: la.length === 1 ? 'Laterala' : 'Ușă', cil: 'Bordul', plaf: 'Plafonul', huse: 'Muchiile', scoate: 'Victima' }[u]);
// același loc, spus întreg
export const loc = (u, la) => (u === 'cala' ? `sub ${stalp((la[0] === 'F' ? 'A' : la[0] === 'S' ? 'C' : 'B') + la[1])}` : u === 'pana' ? `roata din ${la[0] === 'F' ? 'față' : 'spate'}, ${P[la[1]]}` : u === 'bat' ? `borna ${la}` : u === 'punct' || u === 'geam' ? GEAM[la] : u === 'peel' ? stalp(la) : u === 'foa' ? ('ABC'.includes(la[0]) ? stalp(la) : `balamale, ${USA[la]}`) : u === 'dep' ? (la.length === 1 ? `laterala, ${P[la]}` : USA[la]) : u === 'cil' ? `bordul, din ${P[la]}` : semn(u, la).toLowerCase());
const Sus = s => s[0].toUpperCase() + s.slice(1);
// propoziția din jurnal; h = înălțimea tăieturii, tb = linia geamului pe stâlpul acela, plafon = cum a plecat plafonul
export const facut = ({ u, la, h }, { tb = 0, plafon = '', blocata = false } = {}) => ({
  cala: () => `Cală ${loc(u, la)}`, pana: () => `Pene la ${loc(u, la)}`, cheie: () => 'Contact oprit, cheia departe', bat: () => `${Sus(loc(u, la))}, desfăcută`, bucla: () => 'Bucla pentru pompieri, tăiată. Aștepți cât scrie în fișa de salvare', medic: () => 'Paramedicul a intrat în mașină', punct: () => (la === 'PB' ? 'Punctatorul, în parbriz' : `Spart: ${GEAM[la]}`), geam: () => 'Parbrizul, tăiat și scos',
  peel: () => `Capitonaj tras: ${stalp(la)}`, foa: () => ('ABC'.includes(la[0]) ? `Tăiat: ${stalp(la)}${la[0] === 'C' ? '' : h > tb ? ', sus' : h < tb * .8 ? ', la bază' : ', la mijloc'}` : `${Sus(USA[la])}, scoasă din balamale`), dep: () => (la.length === 1 ? `Laterala din ${P[la]}, deschisă` : `${Sus(USA[la])}, deschisă${blocata ? ' cu depărtătorul' : ''}`), cil: () => `Bordul, împins din ${P[la]}`,
  plaf: () => ({ spate: 'Plafonul, dat pe spate', fata: 'Plafonul, dat peste capotă' }[plafon] || 'Plafonul, scos'), huse: () => 'Huse pe muchiile tăiate', scoate: () => 'Victima, pe targă',
}[u]());

// de ce nu se poate acum
export const NU = {
  gata: 'Intervenția s-a încheiat.', calat: 'Aici este deja o cală.', penat: 'Roata are deja pene.', cheie: 'Contactul este oprit, iar cheia este departe.', borna: 'Borna este deja desfăcută.', fararHV: 'Mașina aceasta nu are înaltă tensiune.', bucla: 'Bucla este deja tăiată.', medic: 'Paramedicul este deja în mașină.',
  geam: 'Nu mai este niciun geam aici.', securizat: 'Geamul acesta este securizat. Îl spargi cu punctatorul.', peel: 'Capitonajul este deja jos.', taiat: 'Aici ai tăiat deja.', plecat: 'Bucata aceasta nu mai este pe mașină.', scoasa: 'Ușa este deja scoasă.', balamale: 'La balamale ajungi doar cu ușa deschisă. O deschizi cu depărtătorul.',
  laterala: 'Laterala este deja deschisă.', stalpB: 'Pentru laterală tai întâi stâlpul B, sus și la bază.', usaSpate: 'Întâi deschizi ușa din spate, pe aceeași parte.', deschisa: 'Ușa este deja deschisă.', bord: 'Bordul este deja împins.', cilUsa: 'Cilindrul nu are loc. Deschide sau scoate întâi ușa din față.',
  plafon: 'Plafonul este deja scos.', stalpi: 'Plafonul încă ține. Tai sus stâlpii A, B și C, pe ambele părți.', muchii: 'Nu ai nicio muchie tăiată.', huse: 'Muchiile sunt deja acoperite.', faraVictima: 'În mașina aceasta nu este nimeni.',
  iesireUsa: 'Nu ai pe unde să scoți victima în ax. Scoate întâi ușa șoferului.', iesire: 'Printr-o ușă nu o poți scoate în ax. Deschide laterala sau scoate plafonul.',
};

// pasul următor: ce faci și de ce
export const DE = {
  cale: ['Pui cale sub prag', 'Mașina stă pe arcuri și se mișcă la fiecare tăietură, iar victima odată cu ea. Patru cale, la stâlpii A și C.'],
  pene: ['Pui pene la roți', 'Frâna de mână nu ajunge. Cu pene de o parte și de alta a roții, mașina nu mai pleacă.'],
  peneEV: ['Pui pene, înainte de orice', 'Cât timp scrie READY, mașina pleacă fără zgomot dacă se atinge pedala. Stai în lateral, nu în fața ei.'],
  cheie: ['Oprești contactul', 'P, frâna de mână, contactul oprit. Iei cheia cu tine.'],
  cheieEV: ['P, apoi Start/Stop', 'Te uiți să se stingă READY. Cheia o duci la 5–10 metri: de aproape, mașina o simte și poate porni din nou.'],
  medic: ['Trimiți paramedicul', 'Intră prin partea care se deschide, ține capul în ax și rămâne cu victima până la capăt.'],
  minus: ['Desfaci borna minus', 'Dacă atingi tabla cu cheia fixă la minus, nu se întâmplă nimic. La plus faci scurtcircuit.'],
  plus: ['Desfaci borna plus', 'Airbagurile mai au energie câteva minute. De aceea te uiți în stâlpi și după ce ai scos bateria.'],
  bucla: ['Tai bucla pentru pompieri', 'Cablul cu etichetă, nu cel portocaliu. Îl găsești în fișa de salvare. Porți mănuși electroizolante.'],
  geamFS: ['Spargi geamul șoferului', 'Anunți „Geam!” și te uiți ca victima să fie acoperită. Geamul se scoate înainte să forțezi ușa.'],
  geamuri: ['Scoți geamurile de lângă stâlpi', 'Un geam rămas în ramă se sparge singur când tai stâlpul.'],
  usaFS: ['Deschizi ușa șoferului', 'Depărtătorul prinde lângă broască și împinge ușa în afară, nu spre victimă.'],
  balamale: ['Tai balamalele', 'Cu ușa deschisă ajungi la ele. Un coleg ține ușa, ca să nu cadă.'],
  usaSpate: ['Deschizi ușa din spate', 'Toată laterala se rabate spre față, deci ușa din spate trebuie desprinsă de broască.'],
  peel: ['Tragi capitonajul de pe stâlp', 'Sub el poate sta butelia airbagului cortină. Te uiți înainte de fiecare tăietură, nu după.'],
  Bsus: ['Tai stâlpul B, sus', 'Cât mai aproape de plafon și departe de semnul roșu.'],
  Bjos: ['Tai stâlpul B, la bază', 'Pretensionatorul centurii stă chiar lângă prag. Tai deasupra lui.'],
  laterala: ['Împingi laterala', 'Depărtătorul apasă baza stâlpului în jos și în afară. Ușile și stâlpul se deschid împreună.'],
  parbriz: ['Tai parbrizul', 'Este laminat și ține plafonul lipit de mașină. Uzi tăietura, ca să nu respire nimeni praful.'],
  stalp: ['Tai stâlpii, pe rând', 'Cât mai jos, dar nu prin semnul roșu. A, B și C, pe ambele părți.'],
  plafon: ['Ridicați plafonul', 'Patru oameni, la comandă. Cel care ține capul nu îi dă drumul.'],
  calaB: ['Pui un bloc sub stâlpul B', 'Cilindrul împinge în prag exact aici. Fără bloc, coboară pragul în loc să se miște bordul.'],
  Asus: ['Tai stâlpul A, sus', 'Cât timp este întreg, plafonul ține bordul pe loc.'],
  detens: ['Tai stâlpul A, la bază', 'Este tăietura de detensionare. De aici se deschide tabla când împinge cilindrul.'],
  cilindru: ['Împingi bordul', 'Încet, cu ochii la picioarele victimei. La final pui pene în tăietură, ca bordul să nu revină.'],
  huse: ['Pui huse pe muchii', 'Un stâlp tăiat este o lamă. Îi acoperi pe toți înainte să miști victima.'],
  asteapta: ['Aștepți paramedicul', 'Încă pune folia peste victimă. Mai durează puțin.'],
  scoate: ['Scoateți victima', 'Pe targă, cu capul, gâtul și trunchiul în linie, la comanda celui care ține capul.'],
};

// greșelile: ce ai făcut, ce faci data viitoare, capitolul din ghid
export const GRES = {
  necalat: ['Ai lucrat pe o mașină necalată.', 'Cel puțin trei cale înainte de orice unealtă grea. Fiecare mișcare a mașinii ajunge la coloana victimei.', 'stabilizare'],
  medicNecalat: ['Ai trimis paramedicul într-o mașină necalată.', 'Odată cu el, mașina se mișcă pe arcuri. Întâi calele, apoi omul.', 'stabilizare'],
  plusul: ['Ai început cu borna plus.', 'Întâi minus. Altfel, o cheie scăpată între plus și tablă face scântei.', 'airbag'],
  curent: ['Ai lucrat cu unelte hidraulice înainte să scoți bateria.', 'Airbagurile și pretensionatoarele erau încă alimentate. Minus, plus, apoi tai.', 'airbag'],
  ready: ['Ai lucrat lângă o electrică pornită.', 'Pene la roți, P, Start/Stop, cheia departe. Abia apoi te apropii cu uneltele.', 'electrice'],
  inalta: ['Ai tăiat înainte să oprești înalta tensiune.', 'Întâi bateria de 12 V, apoi bucla pentru pompieri sau conectorul de serviciu, după fișa de salvare.', 'electrice'],
  geamVictima: ['Ai spart geamul lângă o victimă neacoperită.', 'Întâi intră paramedicul și pune folia peste ea.', 'geamuri'],
  geamPlin: ['Un geam s-a spart singur.', 'Scoți geamurile înainte să forțezi ușa sau să tai stâlpul de lângă ele.', 'geamuri'],
  laminat: ['Ai încercat parbrizul cu punctatorul.', 'Este laminat: crapă și rămâne pe loc. Îl tai cu fierăstrăul.', 'geamuri'],
  fararPeel: ['Ai tăiat fără să te uiți sub capitonaj.', 'De data aceasta ai avut noroc. Peel & Peek la fiecare stâlp.', 'airbag'],
  butelie: ['Ai tăiat prin butelia unui airbag.', 'Aruncă schije în jur. Semnul roșu apare după ce tragi capitonajul: tai mai sus sau mai jos de el.', 'airbag'],
  pretens: ['Ai tăiat prin pretensionatorul centurii.', 'Are și el o încărcătură pirotehnică. Stă la baza stâlpului B, lângă prag.', 'airbag'],
  detens: ['Ai împins bordul fără să fi tăiat stâlpul A.', 'Întâi tai stâlpul A la bază, iar dacă plafonul este pe mașină, și sus. Altfel împingi în toată caroseria.', 'tehnici'],
  faraCala: ['Ai împins bordul fără bloc sub stâlpul B.', 'Acolo se sprijină toată forța cilindrului.', 'tehnici'],
  lipit: ['Ai tras de plafon cu parbrizul netăiat.', 'Parbrizul laminat îl ține lipit de mașină.', 'tehnici'],
  faraMedic: ['Ai mutat victima fără ca cineva să îi țină capul.', 'Paramedicul intră din primele minute și conduce extragerea.', 'etape'],
  prinse: ['Ai tras de victimă cu picioarele prinse.', 'Întâi împingi bordul, apoi verifici cu mâna că picioarele sunt libere.', 'tehnici'],
  muchii: ['Ai trecut victima pe lângă muchii tăiate.', 'Huse pe fiecare stâlp tăiat, înainte de extragere.', 'tehnici'],
};
export const CAP = { stabilizare: 'Stabilizarea', airbag: 'Airbaguri nedeclanșate', electrice: 'Mașini electrice', geamuri: 'Geamurile', tehnici: 'Tehnici hidraulice', etape: 'Cele șase etape' };

// ce se întâmplă între timp
export const EV = {
  medic: 'Paramedicul ține capul în ax și a acoperit victima.', stare75: 'Victima este palidă și respiră mai repede.', stare55: 'Victima răspunde tot mai greu la întrebări.', stare35: 'Victima nu mai răspunde. Grăbiți-vă.', stare18: 'Puls foarte slab.', stop: 'Victima a intrat în stop cardiac.',
  buclaVie: 'Bucla este tăiată. Rămâne și bateria de 12 V: ea ține închise releele de înaltă tensiune.', infipt: 'Parbrizul a crăpat și a rămas pe loc. Este laminat.', butelie: 'A explodat butelia airbagului!', pretens: 'A explodat pretensionatorul centurii!', pocnit: 'Geamul de lângă s-a spart singur.',
};
export const LEG = [['r', 'nu tăia: butelie, pretensionator'], ['g', 'airbag'], ['p', 'nu atinge: înaltă tensiune']];

// ce este piesa atinsă și ce unelte merg pe ea
export const PIESE = {
  usa: ['Ușa', 'O țin broasca, în spate, și două balamale, în față. Înțepenită, se deschide dinspre broască.', ['punct', 'dep', 'foa']],
  geam: ['Geam lateral', 'De obicei securizat: se face bucăți mici când îl lovești într-un colț de jos. La mașinile noi poate fi laminat.', ['punct']],
  geamLN: ['Luneta', 'Securizată, ca majoritatea geamurilor laterale.', ['punct']],
  geamPB: ['Parbrizul', 'Laminat: două foi de sticlă, lipite cu o folie. Se taie, nu se sparge.', ['geam']],
  stalpA: ['Stâlpul A', 'Ține parbrizul și balamalele ușii din față. Sus poate avea butelia airbagului cortină.', ['peel', 'foa']],
  stalpB: ['Stâlpul B', 'La mașinile noi este din oțel foarte dur. De obicei are butelie sus și pretensionatorul centurii la bază.', ['peel', 'foa']],
  stalpC: ['Stâlpul C', 'Lat, cu mai multe foi de tablă. Foarfeca îl trece din două tăieturi.', ['peel', 'foa']],
  aripa: ['Aripa din față', 'Tablă subțire. Strivită cu depărtătorul, face loc la balamale.', []],
  sfert: ['Aripa din spate', 'Sudată de caroserie. La unele mașini, aici este priza de încărcare sau bușonul rezervorului.', []],
  prag: ['Pragul', 'Partea cea mai rezistentă de jos. Pe el stau calele și se sprijină cilindrul. La electrice nu îl tai: lângă el este bateria.', ['cala', 'cil']],
  bot: ['Botul', 'Stai în lateral, nu în față: mașina poate pleca, iar bara din față poate avea amortizoare sub presiune.', []],
  spate: ['Spatele', 'La multe mașini, bateria de 12 V este aici, în portbagaj.', []],
  capota: ['Capota', 'Sub ea este bateria de 12 V. Telescoapele cu gaz ale capotei pot exploda dacă le tai.', ['bat']],
  plafon: ['Plafonul', 'Se ridică după ce tai toți stâlpii și parbrizul. Pe margini trec airbagurile cortină.', ['plaf']],
  motor: ['Motorul', 'După un impact frontal poate curge lichid de răcire sau ulei. Ai linia de apă întinsă.', []],
  bord: ['Bordul', 'La impact frontal coboară pe picioare. În el este airbagul pasagerului: nu pune nimic deasupra.', ['cil']],
  volan: ['Volanul', 'Dacă airbagul nu s-a deschis, ții 25 cm distanță.', []],
  baterie: ['Bateria de 12 V', 'Întâi minus, apoi plus. Fixezi capetele departe de borne.', ['bat']],
  bucla: ['Bucla pentru pompieri', 'Un cablu de joasă tensiune, cu etichetă. Tăiat, oprește înalta tensiune. Fiecare mașină îl are în alt loc: te uiți în fișa de salvare.', ['bucla']],
  roata: ['Roata', 'Pene de o parte și de alta. Nu dezumfla anvelopa înainte să pui calele.', ['pana']],
  victima: ['Victima', 'Vorbește cu ea și spune-i dinainte ce urmează: zgomot, geam spart, mișcare.', ['medic', 'scoate']],
};

export const PASI = [['Oprești mașina pe loc.', 'Cale sub prag, pene la roți, contactul oprit.'], ['Trimiți paramedicul.', 'Capul ținut în ax, folie peste victimă.'], ['Scoți bateria.', 'Minus, apoi plus. La electrice, și bucla pentru pompieri.'], ['Scoți geamurile.', 'Cele securizate se sparg, parbrizul se taie.'], ['Te uiți, apoi tai.', 'Peel & Peek la fiecare stâlp, apoi foarfeca, depărtătorul, cilindrul.'], ['Acoperi și extragi.', 'Huse pe muchii, victima în ax, pe targă.']];
export const COMENZI = [['Alegi unealta', 'pe mașină apar locurile unde merge'], ['Atingi semnul', 'echipa se apucă de lucru'], ['Atingi mașina', 'afli ce piesă este și ce poți face cu ea'], ['Tragi cu degetul', 'te învârți în jurul ei; cu două degete te apropii']];
