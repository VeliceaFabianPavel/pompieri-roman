// Toate paginile site-ului. Meniul, pagina de start și căutarea se construiesc de aici.
// g: grupa din meniu, tone: culoarea SITAC, go: modulul care desenează pagina.
export const GROUPS = {
  interventie: { t: 'La intervenție', p: 'Unelte pe care le deschizi cu mănușile pe mâini. Merg și fără internet.' },
  invata: { t: 'De învățat', p: 'Ghiduri scurte, cu desene și modele 3D, scrise ca să le poți folosi mâine la instrucție.' },
  antrenament: { t: 'Antrenament', p: 'Simulatoare și teste. Greșești aici, nu pe teren.' },
};
export const PAGES = [
  { id: 'adr', g: 'interventie', t: 'Substanțe periculoase', ts: 'Substanțe', d: 'Numărul de pe placa portocalie: distanțe, stingere, protecție', tone: 'chim', ic: 'biohazard', go: 'adr', k: 'adr onu un placa portocalie kemler erg ghid substanta chimic cisterna izolare evacuare gaz toxic coroziv' },
  { id: 'arac', g: 'interventie', t: 'Control ARAC', d: 'Presiunea binoamelor, timpul rămas și ora retragerii', tone: 'ink', ic: 'arac', go: 'arac', k: 'aparat de respirat aer comprimat butelie autonomie binom bari presiune retragere evidenta' },
  { id: 'rcp', g: 'interventie', t: 'Resuscitare', d: 'Metronom, 30:2 sau 15:2, analiză la 2 minute, cronologie', tone: 'med', ic: 'heartbeat', go: 'rcp', k: 'rcp resuscitare stop cardiac compresiuni metronom dea defibrilator sugar copil adult bls' },
  { id: 'pacient', g: 'interventie', t: 'Evaluarea pacientului', d: 'XABCDE, Glasgow, arsuri, butelia de oxigen, ora garoului', tone: 'med', ic: 'first-aid-kit', go: 'pacient', k: 'xabcde abcde glasgow gcs arsuri regula lui 9 oxigen garou cronometru avpu' },
  { id: 'triaj', g: 'interventie', t: 'Triaj START', d: 'Decizia pas cu pas și numărătoarea victimelor', tone: 'med', ic: 'users', go: 'triaj', k: 'triaj start victime multiple rosu galben verde negru cod' },
  { id: 'sitac', g: 'interventie', t: 'Harta SITAC', d: 'Semne, linii, zone, vânt, fișă și distribuire', tone: 'cmd', ic: 'map-2', go: 'sitac', k: 'sitac harta plan situatie tactica semne conventionale hidranti roman piatra neamt 3d vant' },
  { id: 'apa', g: 'interventie', t: 'Apă, presiune, spumă', d: 'Cât ține cisterna, ce presiune dai la pompă, cât spumogen', tone: 'apa', ic: 'droplet', go: 'apa', k: 'apa debit presiune pompa autonomie cisterna furtun pierderi calcul spuma spumogen hidrant' },
  { id: 'agent', g: 'interventie', t: 'Cu ce sting?', d: 'Clasele A, B, C, D, F, L și instalațiile electrice', tone: 'foc', ic: 'fire-extinguisher', go: 'agent', k: 'clase incendiu stingator agent pulbere co2 spuma apa litiu baterie electric ulei metal gaz' },
  { id: 'bleve', g: 'interventie', t: 'Butelii și cisterne GPL în foc', ts: 'GPL în foc', d: 'Raza globului de foc, retragerea și apa de răcire', tone: 'foc', ic: 'flame', go: 'bleve', k: 'bleve gpl propan butelie cisterna explozie glob de foc distanta racire' },
  { id: 'jurnal', g: 'interventie', t: 'Jurnalul intervenției', d: 'Orele și mesajele, gata pentru raport', tone: 'cmd', ic: 'clipboard-list', go: 'jurnal', k: 'jurnal mesaje ore raport proces verbal cronologie' },

  { id: 'ghid/roluri', g: 'invata', t: 'Roluri în echipaj', d: 'Conducător auto, servanți, comandant, etapele intervenției', tone: 'ink', ic: 'helmet', go: 'ghid', k: 'conducator auto servant comandant echipaj echipament eip poa bravo charlie prm pma etape' },
  { id: 'autospeciala', g: 'invata', t: 'Autospeciala', d: 'Compartimente 3D, inventar editabil, date tehnice', tone: 'apa', ic: 'firetruck', go: 'autospeciala', k: 'autospeciala camion at 4003 5503 compartimente inventar accesorii unde este' },
  { id: 'ghid/stingere', g: 'invata', t: 'Stingere', d: 'Clase, flashover, backdraft, tehnici de refulare', tone: 'foc', ic: 'flame', go: 'ghid', k: 'stingere flashover backdraft rollover boilover bleve puls scurt gaze fum ventilare' },
  { id: 'ghid/descarcerare', g: 'invata', t: 'Descarcerare', d: 'Stabilizare, airbaguri, tehnici hidraulice, mașini electrice', tone: 'ink', ic: 'car-crash', go: 'ghid', k: 'descarcerare stabilizare airbag geamuri parbriz ev electrice hibride dash roll decapotare peel peek' },
  { id: 'ghid/smurd', g: 'invata', t: 'Prim ajutor calificat', d: 'XABCDE, RCP și DEA după ghidul din 2025, arsuri, triaj', tone: 'med', ic: 'ambulance', go: 'ghid', k: 'smurd prim ajutor calificat rcp dea heimlich dezobstructie arsuri triaj hemoragie garou' },
  { id: 'noduri', g: 'invata', t: 'Noduri', d: 'Unsprezece noduri 3D, pas cu pas, pe care le poți roti', tone: 'ink', ic: 'nod', go: 'noduri', k: 'nod noduri coarda alpinism prusik cabestan bulina opt fluture klemheist' },
  { id: 'materiale', g: 'invata', t: 'Materiale și accesorii', ts: 'Materiale', d: 'Fișe cu piese și utilizare, pentru biletele de examen', tone: 'ink', ic: 'tool', go: 'materiale', k: 'materiale accesorii bilet examen piese componente distribuitor turbojet sorb hidrant scara stingator' },
  { id: 'video', g: 'invata', t: 'Filme pentru studiu', d: 'Clipuri alese și curba incendiului într-o cameră', tone: 'foc', ic: 'brand-youtube', go: 'video', k: 'video filme youtube flashover backdraft curba incendiu studiu' },
  { id: 'galerie', g: 'invata', t: 'Intervențiile noastre', d: 'Fotografii și lecții învățate, păstrate pe dispozitivul tău', tone: 'cmd', ic: 'photo', go: 'galerie', k: 'galerie poze fotografii interventii lectii invatate' },

  { id: 'teste', g: 'antrenament', t: 'Teste', d: 'Pe capitole sau amestecate, cu greșelile reluate', tone: 'cmd', ic: 'list-check', go: 'teste', k: 'test teste intrebari grila quiz examen' },
  { id: 'echipare', g: 'antrenament', t: 'Echipare contra cronometru', ts: 'Echipare', d: 'Ce pui pe tine la alertare și ce iei la fața locului', tone: 'ink', ic: 'stopwatch', go: 'echipare', k: 'echipare eip alerta joc cronometru' },
  { id: 'pompa', g: 'antrenament', t: 'Panoul pompei', d: 'Pornire, amorsare, refulare, fără cavitație', tone: 'apa', ic: 'gauge', go: 'pompa', k: 'pompa panou pto priza de putere amorsare cavitatie refulare manovacuometru simulator' },
  { id: 'camera', g: 'antrenament', t: 'Camera în flăcări', d: 'Vezi când apare flashoverul și ce îl oprește', tone: 'foc', ic: 'flame', go: 'camera', k: 'camera incendiu simulator flashover backdraft ventilare usa fereastra' },
  { id: 'labirint', g: 'antrenament', t: 'Labirintul ARAC', d: 'Căutare și salvare în fum, cu aer limitat', tone: 'foc', ic: 'labirint', go: 'labirint', k: 'simulator labirint arac fum victima cautare salvare camera termica joc' },
  { id: 'atelier', g: 'antrenament', t: 'Atelier de descarcerare', ts: 'Atelier', d: 'Mașină 3D, scule hidraulice, pacient și cronometru', tone: 'ink', ic: 'car', go: 'atelier', k: 'simulator descarcerare atelier misiune foarfeca departator cilindru masina 3d' },
  { id: 'exercitiu-triaj', g: 'antrenament', t: 'Exercițiu de triaj', d: 'Zece victime, câteva secunde pentru fiecare', tone: 'med', ic: 'users', go: 'triaj', k: 'triaj exercitiu victime joc start' },
];
export const byId = id => PAGES.find(p => p.id === id);
export const inGroup = g => PAGES.filter(p => p.g === g);
