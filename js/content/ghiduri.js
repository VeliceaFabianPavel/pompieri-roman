// Textul ghidurilor. Un capitol are: id, titlu, rezumat, cuvinte de căutare și blocuri.
// Blocuri: text simplu, h (subtitlu), l (listă), n (pași), stop/nota/info/ok (mesaje), tab (tabel), fig (desen), go (legături).
const EIP = ['Costum de protecție de pompier', 'Cască cu vizor, ochelari și lanternă', 'Cagulă', 'Mănuși de protecție', 'Cizme sau bocanci de intervenție', 'Centură sau brâu de siguranță', 'Costum unic sau lenjerie personală, pe dedesubt', 'Stație radio portabilă', 'Fluier și briceag'];

export const GHIDURI = {
  roluri: {
    t: 'Roluri în echipaj', tone: 'ink', ic: 'helmet', art: 'casca', d: 'Cine ce face, de la alarmă până la întoarcerea în unitate.',
    cap: [
      { id: 'alertare', t: 'De la alarmă la plecare', s: 'Primii pași, la fel pentru toți, și ce face fiecare în plus', k: 'alarma semnal deplasare imbarcare', b: [
        { n: ['Oprești orice activitate.', 'Mergi la locul unde ții echipamentul individual de protecție (EIP).', 'Iei EIP-ul stabilit pentru alertare, mergi la locul de îmbarcare și te echipezi.', 'Te îmbarci. Îți așezi echipamentul astfel încât să nu te încurce în cabină.'] },
        { tab: { h: ['Funcția', 'Ce face în plus la alarmă'], r: [['Conducătorul auto', 'Aduce autospeciala la locul de îmbarcare. Pleacă la ordinul comandantului intervenției, al șefului gărzii sau al comandantului de echipaj.'], ['Comandantul de echipaj', 'Ia fișa de caz sau nota de anunțare de la punctul de comandă. Stabilește ce forțe pleacă. Verifică prezența și echiparea. Spune conducătorului auto destinația, locul în coloană și traseul.'], ['Servanții', 'Se îmbarcă împreună cu echipajul și își verifică reciproc echipamentul.']] } },
        { go: [['Echipare contra cronometru', 'echipare'], ['Ce porți', 'ghid/roluri/echipament']] },
      ] },
      { id: 'echipament', t: 'Ce porți', s: 'Obligatoriu la alertare și ce iei la fața locului', k: 'eip costum casca cagula manusi arac toporas halligan', b: [
        { h: 'Obligatoriu la alertare, pentru toți' }, { l: EIP },
        { h: 'La locul intervenției, după funcție' },
        { tab: { h: ['Echipament', 'Servant 1', 'Servant 2', 'Servant 3', 'Comandant'], c: 1, r: [['ARAC', 'da', 'da', 'da', 'da'], ['Mănuși de protecție', 'da', 'da', 'da', 'da'], ['Toporaș', 'da', '', '', 'da'], ['Halligan sau topor-târnăcop', '', '', 'da', ''], ['Geantă pentru chei și feșe', '', 'la nevoie', '', ''], ['Coardă sau cordiță de salvare', 'la nevoie', '', 'la nevoie', 'la nevoie'], ['Mănuși electroizolante', 'la nevoie', 'la nevoie', 'la nevoie', 'la nevoie'], ['Cizme de cauciuc', 'la nevoie', 'la nevoie', 'la nevoie', 'la nevoie'], ['Costum anticaloric', 'la nevoie', 'la nevoie', 'la nevoie', 'la nevoie']] } },
        'Conducătorul auto ia, la nevoie, ARAC, mănuși suplimentare și cizme de cauciuc.',
        { info: 'La ordin, un servant poate prelua prin cumul și sarcinile altuia.' },
      ] },
      { id: 'conducator', t: 'Conducătorul auto', s: 'Drumul, amplasarea, apa', k: 'sofer autospeciala alimentare apa sursa hidrant', b: [
        'Conduce autospeciala și lucrează cu instalațiile ei. Se subordonează direct comandantului de echipaj.',
        { h: 'Pe drum' }, { l: ['Respectă regulile de circulație pentru regimul prioritar.', 'Adaptează viteza la carosabil și la vreme: polei, zăpadă, vânt, caniculă.'] },
        { h: 'La fața locului' }, { n: ['Amplasează autospeciala cum i se ordonă, cu fața sau cu spatele spre intervenție, astfel încât să poată pleca repede.', 'Caută sursele de apă: hidranți, bazine, operatori economici.', 'Deschide compartimentele și desface prinderile scărilor.', 'Se aliniază cu servanții la capătul dispozitivului.'] },
        { info: 'Fără un ordin tactic clar, pregătește alimentarea cu apă, coboară rolele de furtun și accesoriile, eliberează scările.' },
        { h: 'Pe toată durata' }, { l: ['Răspunde de apă și de substanțele stingătoare.', 'Ține tehnica în funcțiune și cere din timp carburant și lubrifiant.', 'Ține legătura cu echipajul.', 'Raportează imediat orice defecțiune și ajută la refacerea capacității de intervenție.'] },
        { go: [['Cât ține apa', 'apa'], ['Panoul pompei', 'pompa'], ['Compartimentele', 'autospeciala']] },
      ] },
      { id: 'servant', t: 'Servanții', s: 'Ce fac 1, 2 și 3 și cum lucrează binomul', k: 'servant 1 2 3 binom linie furtun', b: [
        'Servantul lucrează cu tehnica, face căutare și salvare și dă prim ajutor. Se subordonează comandantului de echipaj.',
        { h: 'Dispozitivul preliminar' }, { n: ['Te echipezi complet și îți pregătești accesoriile funcției tale.', 'Deschizi compartimentele și treci scările în poziție de așteptare.', 'Întinzi liniile de furtun pe direcțiile ordonate.', 'Duci lângă distribuitor accesoriile de protecție, de apă și spumă, scările, ventilatorul.', 'Te aduni în linie cu ceilalți servanți.'] },
        { h: 'În timpul intervenției' }, { l: ['Viața are prioritate, apoi bunurile și mediul.', 'Lucrezi în binom: intrați împreună, ieșiți împreună.', 'Ții legătura permanent cu comandantul de echipaj.', 'La ordin, urmărești aerul binoamelor aflate înăuntru.', 'Balizezi și delimitezi zona.'] },
        { stop: 'Dacă apare un pericol iminent, te retragi imediat, fără să aștepți ordin.' },
        { h: 'Autospeciale speciale' }, { l: ['Ventilare, iluminat, comunicații: împământare, perimetru, cabluri.', 'Autoplatformă: calezi mașina și pregătești accesoriile.', 'Roboți și drone: cobori robotul, pregătești drona după misiune.'] },
        { go: [['Control ARAC', 'arac'], ['Ce porți', 'ghid/roluri/echipament']] },
      ] },
      { id: 'comandant', t: 'Comandantul de echipaj', s: 'Recunoaștere, decizie, ordin', k: 'comandant ordin interventie recunoastere binom', b: [
        'Comandă echipajul și se subordonează comandantului intervenției sau șefului de sector. La ordin, poate conduce singur intervenții din urgența I.',
        { h: 'Dispozitivul preliminar: ce ordoni' }, { l: ['Unde și cum se amplasează autospeciala.', 'De unde se alimentează cu apă.', 'Pe unde trec liniile de furtun și unde stă distribuitorul.', 'Cum se echipează servanții și ce accesorii iau.', 'Cine formează binomul și cu ce dotare.'] },
        { h: 'Ordinul de intervenție' }, 'După recunoaștere, spune pe scurt și în aceeași ordine:', { n: ['**Situația:** unde arde, ce suprafață, ce pericole, câte victime.', '**Misiunea echipajului** și tactica.', '**Misiunea fiecărui servant.**', '**Cu cine cooperezi.**', '**Măsurile de protecție** și calea de retragere.', '**Locul în dispozitiv** și regulile de comunicații.'] },
        { h: 'Pe toată durata' }, { l: ['Urmărești echipamentul de protecție și aerul din ARAC.', 'Reevaluezi pericolele și raportezi.', 'Propui ventilarea, când e cazul.', 'Pentru protecție și evacuare nu aștepți ordin.'] },
        { go: [['Jurnalul intervenției', 'jurnal'], ['Harta SITAC', 'sitac'], ['Control ARAC', 'arac']] },
      ] },
      { id: 'dispozitiv', t: 'Dispozitivul preliminar', s: 'Cum arată la sol, văzut de sus', k: 'distribuitor linie b c hidrant amplasare', b: [
        { fig: 'dispozitiv' }, { l: ['Autospeciala stă cu ieșirea liberă, în afara zonei de prăbușire și a fumului.', 'Linia B merge până la distribuitor. De acolo pleacă liniile C.', 'Lasă rezervă de furtun la intrare, desfăcută în bucle, ca binomul să poată înainta.', 'A doua linie este pregătită înainte ca primul binom să intre.'] },
        { go: [['Presiunea la pompă', 'apa/presiune'], ['Autospeciala pe compartimente', 'autospeciala']] },
      ] },
      { id: 'etape', t: 'Etapele intervenției', s: 'Cele 17 operațiuni, de la alertare la informare', k: 'alarmare recunoastere localizare regrupare retragere proces verbal raport', b: [
        { n: ['Alertarea sau alarmarea unităților.', 'Informarea conducerii și a eșalonului superior.', 'Deplasarea la locul intervenției.', 'Intrarea în acțiune, amplasarea mijloacelor, dispozitivul preliminar.', 'Dispozițiile preliminare.', 'Recunoașterea, analiza situației, decizia și ordinul de intervenție.', 'Evacuarea, salvarea și protejarea oamenilor, animalelor și bunurilor.', 'Adaptarea și finalizarea dispozitivului la situația concretă.', 'Manevra de forțe.', 'Localizarea și limitarea efectelor.', 'Înlăturarea unor efecte negative.', 'Regruparea forțelor după îndeplinirea misiunii.', 'Stabilirea cauzei probabile și a condițiilor favorizante.', 'Procesul-verbal de intervenție.', 'Retragerea în locul de dislocare permanentă.', 'Restabilirea capacității de intervenție și raportul.', 'Informarea inspectorului și a eșalonului superior.'] },
      ] },
      { id: 'poa', t: 'Punctul operativ avansat', s: 'POA, nivelurile Bravo și Charlie, PRM, PMA', k: 'poa pc bravo charlie ocz prm pma dsm prv comanda', b: [
        'POA este locul din care comandantul conduce intervenția. Se așază în afara zonei de risc, la vedere, cu acces și legătură radio.',
        { fig: 'poa' },
        { tab: { h: ['Prescurtare', 'Ce este'], r: [['POA', 'Punct operativ avansat: harta SITAC, evidența forțelor, evidența mesajelor.'], ['Bravo', 'Structura de bază: mesaje și informații, operații și dispecerizare, mijloace și logistică.'], ['Charlie', 'Completează Bravo la intervenții mari: șef POA, suport anticipativ, comunicații și IT, comunicare publică.'], ['OCZ', 'Ofițer de coordonare a zonei. Lucrează în afara POA, direct cu comandantul.'], ['PRM', 'Punct de regrupare a mijloacelor: aici așteaptă autospecialele venite în sprijin.'], ['PRV', 'Punct de regrupare a victimelor.'], ['PMA', 'Punct medical avansat: triaj, stabilizare, evacuare.'], ['DSM', 'Directorul salvării medicale, conduce partea medicală.']] } },
        { info: 'Personalul din POA poartă echipament de protecție complet, stație radio și vesta care arată funcția. Rezumat după materiale publice; textul oficial are prioritate.' },
        { go: [['Pune punctele pe hartă', 'sitac']] },
      ] },
    ],
  },

  stingere: {
    t: 'Stingere', tone: 'foc', ic: 'flame', art: 'camera', d: 'Ce arde, cum se poartă focul într-o încăpere și cum folosești apa.',
    cap: [
      { id: 'clase', t: 'Clasele de incendiu', s: 'A, B, C, D, F, L și curentul electric', k: 'clasa a b c d f l iso 3941 en 2 electric', b: [
        { tab: { h: ['Clasa', 'Ce arde', 'Cu ce stingi', 'Ce nu faci'], r: [['A', 'Solide care fac jar: lemn, hârtie, textile, cauciuc', 'Apă, spumă, pulbere ABC', 'Nu lăsa jarul neudat'], ['B', 'Lichide: benzină, motorină, vopsele, alcooli', 'Spumă, pulbere, CO₂', 'Fără jet compact de apă'], ['C', 'Gaze: GPL, metan, acetilenă, hidrogen', 'Închizi gazul; pulbere; apă pentru răcire', 'Nu stinge flacăra dacă nu poți opri gazul'], ['D', 'Metale: magneziu, sodiu, potasiu', 'Pulbere specială, nisip uscat', 'Fără apă, spumă sau CO₂'], ['F', 'Ulei și grăsime de gătit', 'Agent clasa F, capac, pătură', 'Niciodată apă'], ['L', 'Baterii litiu-ion', 'Multă apă pentru răcire, imersie', 'Nu te baza pe pulbere sau CO₂']] } },
        { info: 'Clasa L a fost introdusă de ISO 3941 în 2026. Pe stingătoarele mai vechi nu o vei găsi scrisă.' },
        { h: 'Instalații sub tensiune' }, 'Taie curentul întâi. Dacă nu se poate, CO₂ sau pulbere până la 1.000 V, de la cel puțin 1 metru. Spuma și jetul compact conduc curentul.',
        { go: [['Cu ce sting? Alege ce arde', 'agent'], ['Calcul pentru spumă', 'apa/spuma']] },
      ] },
      { id: 'flashover', t: 'Flashover', s: 'Când arde dintr-odată toată încăperea', k: 'aprindere generalizata rollover flameover strat de fum radiatie', b: [
        'Focul trece brusc de la un obiect la toată încăperea. Fumul fierbinte de sub tavan radiază atât de tare încât se aprind deodată mobila, podeaua și fumul. Se întâmplă de obicei când plafonul ajunge la 500–600 °C, iar la podea radiația trece de 20 kW/m². În costumul de protecție ai câteva secunde.',
        { fig: 'flashover' },
        { h: 'Semne' }, { l: ['Stratul de fum coboară repede și se îndesește.', 'Apar limbi de foc în fum, sub tavan (rollover).', 'Căldura crește brusc și te obligă să te lași jos.', 'Mobila scoate fum fără să fie atinsă de flacără.'] },
        { h: 'Ce faci' }, { n: ['Rămâi jos.', 'Răcești fumul cu pulsuri scurte, îndreptate în sus, la circa 45°.', 'Ataci focarul imediat ce îl vezi.', 'Ceri ventilare doar coordonat cu atacul.'] },
        { stop: 'Dacă pulsurile nu mai schimbă nimic, ieși. Închide ușa după tine.' },
        { go: [['Încearcă în camera în flăcări', 'camera'], ['Cum folosești țeava', 'ghid/stingere/jeturi']] },
      ] },
      { id: 'backdraft', t: 'Backdraft', s: 'Explozia fumului când intră aer', k: 'explozie fum aport oxigen usa ventilare incendiul respira', b: [
        'Într-un spațiu închis, focul rămâne fără aer, dar gazele rămân fierbinți și nearse. Când deschizi ușa sau crapă un geam, aerul intră pe jos, se amestecă și totul se aprinde cu suflu.',
        { fig: 'backdraft' },
        { h: 'Semne' }, { l: ['Fumul iese pe la crăpături, apoi este tras înapoi: incendiul „respiră”.', 'Fum dens, galben-maroniu sau negru.', 'Geamuri înnegrite, fierbinți, care vibrează.', 'Ușa sau clanța frig, dar nu vezi flăcări.', 'Zgomote înfundate, șuierat când intră aer.'] },
        { h: 'Ce faci' }, { n: ['Nu deschizi ușa și nu stai în dreptul ei.', 'Ceri deschidere sus, prin acoperiș sau partea de sus a ferestrelor, dacă se poate face în siguranță.', 'Sau răcești din exterior, printr-o deschidere mică.', 'La deschidere, binomul stă lateral, la adăpostul peretelui, jos, cu țeava pregătită.'] },
        { go: [['Provoacă unul în simulator', 'camera'], ['Intrarea pe ușă', 'ghid/stingere/usa']] },
      ] },
      { id: 'usa', t: 'Intrarea pe ușă', s: 'Verifici, crapi, răcești, închizi, decizi', k: 'usa fierbinte camera termica binom intrare', b: [
        { n: ['Citește ușa: fum pe la margini, vopsea care se umflă, abur când o stropești. Folosește camera termică sau dosul mâinii, de jos în sus.', 'Pune linia plină cu apă la ușă. Verifică jetul și aerul.', 'Unul stă la clanță, protejat de perete sau de foaia ușii. Celălalt ține țeava, jos, pe partea care se deschide.', 'Crapă ușa. Două-trei pulsuri scurte în sus, spre fum, apoi închide.', 'Numără câteva secunde și ascultă ce face fumul înăuntru.', 'Repetă până când gazele se liniștesc, apoi intrați jos, unul după altul, cu mâna pe furtun.', 'Lasă ușa cât mai închisă pe furtun. Aerul care intră hrănește focul.'] },
        { stop: 'Dacă fumul este tras înăuntru când crapi ușa, închide-o. Este semnul de backdraft.' },
      ] },
      { id: 'cautare', t: 'Căutarea în fum', s: 'Perete, contact, uși, locurile în care se ascund oamenii', k: 'cautare salvare victima fum binom coarda perete camera termica copil pat dulap', b: [
        'Nu intri niciodată singur. Binomul ține legătura prin voce, prin atingere sau pe coardă, iar furtunul și coarda rămân drumul sigur înapoi.',
        { n: ['Înainte să intri, afli câți oameni lipsesc și unde dorm. Stabiliți presiunea la care vă întoarceți.', 'Începi cât mai aproape de foc, unde oamenii au cel mai puțin timp, apoi te îndepărtezi de el.', 'Mergi jos. Ții mereu aceeași mână pe perete, iar cu cealaltă, cu piciorul sau cu o unealtă mături podeaua.', 'În camerele mici, unul rămâne la ușă și vorbește, celălalt face turul camerei și se întoarce la vocea lui.', 'Pipăi pe pat și sub el, în spatele ușii, între mobile, în cadă, sub ferestre. În dulap bagi mâna, nu corpul.', 'Te oprești des și asculți: geamăt, tuse, bătăi, alarma unui alt aparat.', 'Închizi ușa camerei verificate, ca să oprești fumul, și anunți prin stație ce ai căutat și ce presiune aveți.'] },
        { h: 'Camera termică' }, { l: ['Nu vede prin sticlă, prin apă sau prin pereți. O oglindă sau faianța lucioasă îți pot arăta propria căldură.', 'Un om sub plapumă sau după canapea nu apare. Verifici și cu mâna.', 'Privești încet, de la tavan spre podea, apoi lași camera jos și mergi. Nu mergi cu ochii în ecran.'] },
        { stop: 'Dacă te-ai rătăcit sau nu mai ai aer, anunți imediat, spui unde crezi că ești și ce auzi, apoi cauți un perete, o ușă sau o fereastră. Nu aștepta să sune fluierul.' },
        { go: [['Încearcă în Labirintul ARAC', 'labirint'], ['Control ARAC', 'arac'], ['Intrarea pe ușă', 'ghid/stingere/usa']] },
      ] },
      { id: 'jeturi', t: 'Cum folosești țeava', s: 'Puls scurt, puls lung, pictat, scut', k: 'turbojet puls scurt lung painting scut hidraulic con ceiling test', b: [
        { fig: 'jeturi' },
        { tab: { h: ['Tehnica', 'Con', 'Cum', 'La ce folosește'], r: [['Testul la tavan', '45–60°', 'Un puls scurt în sus', 'Cad picături: gazele nu sunt încă foarte fierbinți. Sfârâie și nu cade nimic: pericol'], ['Puls scurt', '45–60°', 'Sub o secundă, spre fum', 'Răcește fumul fără să te opărești cu abur'], ['Puls lung', '30–60°', 'Două până la cinci secunde', 'Încăperi mari sau gaze care nu se răcesc'], ['Pictat', 'jet aproape închis, debit mic', 'Apa se prelinge pe pereți și plafon', 'Oprește materialul să mai scoată gaze'], ['Scut', '90–120°', 'Debit mare, continuu', 'Te protejează la retragere sau lângă un robinet de gaz aprins']] } },
        { info: 'Prea multă apă în fum înseamnă abur, iar aburul te arde prin costum și împinge fumul în jos. Pulsuri scurte, apoi privești ce s-a schimbat.' },
      ] },
      { id: 'ventilare', t: 'Ventilarea', s: 'Când ajută și când omoară', k: 'vpp ventilator suprapresiune evacuare fum tiraj', b: [
        'Ventilarea scoate fumul și căldura, dar aduce aer. Se face doar când apa este gata și știi unde este focul.',
        { n: ['Găsești focul și faci întâi gura de ieșire a fumului, cât mai aproape de el.', 'Binomul este pe poziție, cu apă.', 'Deschizi intrarea aerului. Ventilatorul stă la 2–3 metri de ușă, cu jetul de aer acoperind tot tocul.', 'Atacul merge odată cu aerul, în direcția lui.'] },
        { stop: 'Nu ventila dacă nu știi unde arde, dacă vezi semne de backdraft sau dacă pe drumul fumului spre ieșire sunt oameni.' },
      ] },
      { id: 'boilover', t: 'Boilover și BLEVE', s: 'Rezervoare și cisterne în foc', k: 'rezervor titei cisterna gpl explozie supapa', b: [
        { h: 'Boilover' }, 'La un rezervor deschis cu țiței sau păcură, căldura coboară încet prin lichid. Când ajunge la apa de pe fund, aceasta devine dintr-odată abur, cu un volum de aproape 1.700 de ori mai mare, și aruncă afară produsul aprins.',
        { fig: 'boilover' }, { l: ['Semne: flacăra devine mai mare și mai luminoasă, fumul își schimbă culoarea, se aud șuierături sau pocnituri.', 'Se poate întâmpla după ore de ardere aparent liniștită.', 'Retrage oamenii din timp și urmărește unde a ajuns stratul fierbinte, pe mantaua rezervorului.'] },
        { h: 'BLEVE' }, 'Recipientul cu gaz lichefiat, încălzit de flacără, se rupe. Tot lichidul fierbe într-o clipă și ia foc. Rezultatul: glob de foc, suflu și bucăți de metal aruncate departe.',
        { l: ['Semne: supapa șuieră tot mai tare, mantaua se decolorează sau se umflă.', 'Răcești partea de sus, de departe, cu tunuri fixate.', 'La o cisternă auto în foc, izolezi 1.600 m în jur. Pentru cele mari, evacuarea recomandată ajunge la 2.200 m.'] },
        { go: [['Distanțe pentru fiecare recipient', 'bleve']] },
      ] },
      { id: 'baterii', t: 'Baterii litiu-ion', s: 'Trotinete, mașini electrice, acumulatoare', k: 'litiu ev trotineta bess thermal runaway reaprindere hf', b: [
        'O celulă încălzită, lovită sau defectă se descompune singură și le aprinde pe vecine. Reacția nu are nevoie de aer, de aceea pulberea și CO₂ sting flacăra, dar nu opresc bateria.',
        { h: 'Semne că pornește' }, { l: ['Pocnituri, șuierat, fum alb sau gri aruncat cu presiune.', 'Carcasă umflată, miros dulceag, lichid scurs.', 'Temperatură care crește pe camera termică.'] },
        { h: 'Ce faci' }, { n: ['ARAC de la început. Fumul conține monoxid de carbon, hidrogen și acid fluorhidric.', 'Nu lăsa fumul să se adune într-un spațiu închis: se poate aprinde cu suflu.', 'Răcește cu multă apă, cât mai aproape de baterie. La mașini, pe sub podea.', 'Verifică temperatura cu camera termică și continuă până nu mai crește.', 'Predă vehiculul cu avertizarea că se poate reaprinde și după zile sau săptămâni. Stă afară, la cel puțin 15 metri de alte mașini și de clădiri.'] },
        { info: 'O trotinetă mică se poate scufunda într-un recipient cu apă, afară. Apa rămasă este contaminată.' },
        { go: [['Mașini electrice la descarcerare', 'ghid/descarcerare/electrice'], ['Fișa bateriilor, UN 3480', 'adr/3480']] },
      ] },
      { id: 'sitac', t: 'Culorile din SITAC', s: 'Ce înseamnă fiecare culoare pe schiță', k: 'sitac culori semne conventionale legenda rosu albastru verde', b: [
        { fig: 'culori' },
        'Culoarea spune despre ce este vorba. Linia plină arată ce există acum, linia întreruptă arată ce este planificat.',
        { go: [['Deschide harta', 'sitac'], ['Prescurtările POA, PRM, PMA', 'ghid/roluri/poa']] },
      ] },
    ],
  },

  descarcerare: {
    t: 'Descarcerare', tone: 'ink', ic: 'car-crash', art: 'masina', d: 'Scoatem mașina din jurul victimei, nu victima din mașină.',
    cap: [
      { id: 'etape', t: 'Cele șase etape', s: 'De la oprirea autospecialei la predarea pacientului', k: 'recunoastere 360 balizare fend off', b: [
        { fig: 'balizare' },
        { n: ['**Oprește în siguranță.** Autospeciala stă oblic, la circa 30° față de drum, cu 15–20 m înainte de accident, ca un scut. Balizează.', '**Fă un tur complet.** Câte mașini, câte victime, ce curge, ce cabluri sunt căzute. Uită-te și sub mașină și în jur, după persoane aruncate.', '**Pregătește stingerea.** Linie cu apă sau spumă și un stingător, înainte de prima tăietură.', '**Stabilizează și taie curentul.**', '**Ajungi la victimă.** Un salvator intră și rămâne cu ea până la capăt.', '**Faci spațiu, extragi, predai.**'] },
        { h: 'Cât de repede' }, { tab: { h: ['Planul', 'Când', 'Cum'], r: [['A, imediat', 'Stop cardiac, hemoragie care nu se oprește, foc', 'Scoți victima în 1–2 minute, cu cât mai puține tăieturi'], ['B, controlat', 'Victimă stabilă', 'Faci spațiu mare și o scoți în ax, fără să îi îndoi coloana']] } },
        { info: 'Stabiliți ambele planuri de la început. Dacă starea se strică, treceți la A fără discuții.' },
        { go: [['Atelierul de descarcerare', 'atelier'], ['Evaluarea pacientului', 'pacient']] },
      ] },
      { id: 'stabilizare', t: 'Stabilizarea', s: 'Pe roți, pe o parte, pe plafon', k: 'cale pene tije struts chingi stabilizare', b: [
        { fig: 'stabilizare' },
        { h: 'Pe roți' }, { l: ['Cale în trepte sub praguri, în dreptul stâlpilor A și C, pe ambele părți.', 'Pene la roți.', 'Dezumfli anvelopele doar dacă așezi astfel mașina ferm pe cale și mai ai înălțime pentru unelte.'] },
        { h: 'Pe o parte sau pe plafon' }, { l: ['Tije telescopice în triunghi, cu chinga întinsă la bază.', 'Pene în toate golurile dintre caroserie și sol.', 'Verifici din nou după fiecare tăietură: greutatea se mută.'] },
        { stop: 'Nu te sprijini de o mașină răsturnată și nu băga mâna sub ea până nu este asigurată.' },
      ] },
      { id: 'geamuri', t: 'Geamurile', s: 'Securizat se sparge, laminat se taie', k: 'parbriz sticla punctator fierastrau securizat laminat duplex', b: [
        { tab: { h: ['Geamul', 'Unde îl găsești', 'Cum îl scoți'], r: [['Securizat', 'Lateral și luneta, la majoritatea mașinilor', 'Punctator cu arc, într-un colț de jos. Se face bucăți mici.'], ['Laminat', 'Parbrizul. La multe mașini noi și lateralele', 'Fierăstrău de parbriz sau sabie. Udă tăietura, ca să nu respirați praful.']] } },
        { n: ['Anunță: „Geam!”', 'Acoperă victima și salvatorul dinăuntru cu o folie transparentă.', 'Ochelari și mască pentru praf la toți cei din jur.', 'Scoate geamurile înainte să tai stâlpii, nu după.'] },
        { info: 'Caută marcajul din colțul geamului: „laminated” sau „tempered”.' },
      ] },
      { id: 'airbag', t: 'Airbaguri nedeclanșate', s: 'Distanțe și locul buteliilor de gaz', k: 'airbag srs volan pasager cortina peel peek butelie pretensionator', b: [
        { fig: 'airbag' },
        { tab: { h: ['Airbagul', 'Ții distanța'], r: [['Lateral, cortină, scaun', '13 cm'], ['Volan', '25 cm'], ['Pasager, în bord', '50 cm']] } },
        'Este regula americană 5-10-20 inchi. Distanțele nu acoperă toate mașinile, deci tratează orice airbag nedeclanșat ca pe unul care pornește acum.',
        { n: ['Decuplează bateria de 12 V: întâi minus, apoi plus. Sistemul rămâne încărcat câteva minute.', 'Nu pune nimic pe bord, pe volan sau între airbag și victimă.', 'Montează protecția de volan, dacă o ai.', 'Înainte de orice tăietură, scoate capitonajul de pe stâlp și uită-te (Peel & Peek).'] },
        { stop: 'Nu tăia butelia de gaz a airbagului și nici pretensionatorul centurii. Pot exploda și arunca schije.' },
      ] },
      { id: 'electrice', t: 'Mașini electrice și hibride', s: 'Identifici, imobilizezi, deconectezi', k: 'ev hev phev inalta tensiune portocaliu service plug cut loop ready', b: [
        { stop: 'Cablurile portocalii sunt de înaltă tensiune, 400–800 V. Nu le tăia, nu le strivi, nu le atinge.' },
        { fig: 'electric' },
        { h: 'Identifici' }, { l: ['Priză de încărcare, embleme, lipsa țevii de eșapament. Numerele verzi ajută, dar nu sunt obligatorii și nu se dau la hibride.', 'Bordul arată READY? Mașina poate pleca fără zgomot.', 'Caută fișa de salvare: aplicația gratuită Euro Rescue merge și fără internet.'] },
        { h: 'Imobilizezi și deconectezi' }, { n: ['Blochează roțile. Stai lateral, nu în față sau în spate.', 'Frâna de parcare, P, apoi butonul Start/Stop.', 'Du cheia la cel puțin 5–10 metri.', 'Deconectează bateria de 12 V. Ea ține închise releele de înaltă tensiune.', 'Taie bucla pentru pompieri sau scoate conectorul de serviciu, unde arată fișa și cu mănuși electroizolante.', 'Așteaptă timpul din fișă ca să se descarce condensatoarele. La multe mașini sunt 5–10 minute.'] },
        { h: 'Unde nu tai' }, { l: ['Podeaua și pragurile: acolo este bateria.', 'Zona dintre roți, pe dedesubt, pe unde trec cablurile.', 'Partea cu priza de încărcare.'] },
        { go: [['Baterii litiu-ion în foc', 'ghid/stingere/baterii']] },
      ] },
      { id: 'tehnici', t: 'Tehnici hidraulice', s: 'Portieră, laterală, plafon, bord', k: 'decapotare plafon usa balama third door dash roll dash lift relief cut cilindru', b: [
        { fig: 'taieturi' },
        { h: 'Portiera' }, { n: ['Fă loc uneltei: strivești aripa sau pragul geamului cu depărtătorul.', 'Lucrezi la balamale sau la broască, cu depărtătorul împingând portiera în afară.', 'Tai balamalele sau rupi broasca. Un coleg ține portiera.'] },
        { h: 'Toată laterala' }, { n: ['Portiera din spate, apoi stâlpul B tăiat sus.', 'O tăietură jos, la baza stâlpului B.', 'Depărtătorul împinge stâlpul în jos; laterala se deschide ca un întreg.'] },
        { h: 'Plafonul' }, { n: ['Peel & Peek pe toți stâlpii. Parbrizul tăiat.', 'Un salvator ține capul victimei. Ceilalți susțin plafonul.', 'Tai A, B și C, cât mai jos. Pui huse pe cioturi.', 'Patru oameni ridică plafonul și îl duc departe.'] },
        { h: 'Bordul peste picioare' }, { n: ['Cale sub prag, la baza stâlpului B. Acolo se va sprijini forța.', 'Tăietură de detensionare la baza stâlpului A.', 'Cilindrul se sprijină jos pe pragul întărit, la stâlpul B, și sus pe stâlpul A.', 'Împingi încet. Salvatorul dinăuntru spune ce se întâmplă cu picioarele.', 'Pui pene în tăietură, ca bordul să nu revină.'] },
        { go: [['Încearcă pe mașina 3D', 'atelier'], ['Uneltele, piesă cu piesă', 'materiale']] },
      ] },
    ],
  },

  smurd: {
    t: 'Prim ajutor calificat', tone: 'med', ic: 'ambulance', art: 'tors', d: 'După ghidurile europene din 2025. Protocolul serviciului tău are prioritate.',
    cap: [
      { id: 'evaluare', t: 'Evaluarea XABCDE', s: 'Ordinea în care cauți și rezolvi', k: 'xabcde abcde trauma coloana guler', b: [
        'Siguranța ta vine întâi: mănuși, mască, zona asigurată. Apoi lucrezi în ordine și rezolvi fiecare problemă înainte să treci mai departe.',
        { tab: { h: ['Litera', 'Cauți', 'Rezolvi'], r: [['X', 'Hemoragie masivă', 'Apăsare, umplerea plăgii, garou'], ['A', 'Cale aeriană blocată, coloană', 'Ridici mandibula, aspiri, imobilizezi capul'], ['B', 'Respirație rară, greu, inegală', 'Oxigen, balon, pansament cu valvă'], ['C', 'Puls slab, piele rece, sângerare ascunsă', 'Culcat, la cald, centură pelvină'], ['D', 'Nu răspunde, pupile inegale', 'Glasgow, glicemie'], ['E', 'Răni pe care nu le-ai văzut', 'Dezbraci, apoi acoperi']] } },
        { go: [['Lista de verificat, cu ore', 'pacient'], ['Scala Glasgow', 'pacient/glasgow']] },
      ] },
      { id: 'rcp', t: 'RCP și defibrilator', s: 'Adult, copil și sugar, după ghidul din 2025', k: 'bls resuscitare compresiuni ventilatii dea padele 30:2 15:2', b: [
        'Începi când nu răspunde și nu respiră normal. Respirațiile rare și zgomotoase nu sunt respirație. Verificarea durează cel mult 10 secunde.',
        { tab: { h: ['', 'Adult', 'Copil, 1 an – pubertate', 'Sugar, sub 1 an'], r: [['Începi cu', '30 de compresiuni', '5 ventilații', '5 ventilații'], ['Raport, în echipaj', '30:2', '15:2', '15:2'], ['Adâncime', '5–6 cm', 'o treime, circa 5 cm', 'o treime, circa 4 cm'], ['Mâinile', 'două, centrul pieptului', 'una sau două', 'două police, palmele în jurul toracelui'], ['Ritm', '100–120', '100–120', '100–120']] } },
        { fig: 'dea' },
        { h: 'Defibrilatorul' }, { n: ['Pornește-l imediat ce ajunge. Compresiunile continuă cât se lipesc padelele.', 'Adult: o padelă sub clavicula dreaptă, lângă stern; cealaltă pe stânga, sub axilă.', 'Sub 25 kg: mod pediatric dacă există, o padelă pe piept și una pe spate, între omoplați.', 'Șterge pieptul ud, scoate plasturii cu medicamente, depărtează masca de oxigen la 1 metru.', '„Nu atingeți pacientul!” Te uiți, apoi apeși.', 'După șoc reiei imediat compresiunile, încă 2 minute.'] },
        { info: 'Fiecare minut până la primul șoc scade șansa de supraviețuire cu circa 10%.' },
        { go: [['Metronom și cronologie', 'rcp'], ['Exersează ritmul', 'rcp/exercitiu']] },
      ] },
      { id: 'inecare', t: 'Se îneacă cu ceva', s: 'Dezobstrucția căii aeriene', k: 'corp strain heimlich obstructie lovituri interscapulare', b: [
        { h: 'Tușește, vorbește, respiră' }, 'Încurajează-l să tușească. Nu îl lovi pe spate. Rămâi lângă el.',
        { h: 'Nu mai poate tuși, vorbi sau respira' },
        { tab: { h: ['Cine', 'Întâi', 'Apoi, alternativ'], r: [['Adult și copil peste 1 an', '5 lovituri între omoplați, aplecat în față', '5 compresiuni abdominale, între ombilic și stern'], ['Gravidă sau persoană obeză', '5 lovituri între omoplați', '5 compresiuni pe stern'], ['Sugar', '5 lovituri între omoplați, culcat pe antebraț, cu capul în jos', '5 compresiuni pe piept, cu două police']] } },
        { stop: 'La sugari nu se fac compresiuni abdominale.' },
        { h: 'Devine inconștient' }, 'Așază-l pe spate, pe ceva tare. Scoate din gură doar ce vezi. Începe resuscitarea: adultul cu 30 de compresiuni, copilul cu 5 ventilații.',
        'Oricine a primit compresiuni abdominale trebuie văzut de medic.',
      ] },
      { id: 'hemoragii', t: 'Hemoragii', s: 'Apăsare, umplere, garou', k: 'garou cat turniquet pansament compresiv packing', b: [
        { n: ['Apasă direct pe plagă, cu ambele mâini, fără să te oprești ca să verifici.', 'Nu se oprește? Umple plaga cu fașă hemostatică până la fund și apasă încă 3 minute, apoi pansament compresiv.', 'La braț sau picior, garou la 5–7 cm deasupra plăgii, nu pe cot sau genunchi, direct pe piele dacă poți.', 'Strânge până când sângele se oprește. Doare tare, este normal.', 'Scrie ora pe garou și în fișă. Nu îl slăbi și nu îl acoperi.'] },
        { fig: 'garou' },
        { info: 'Dacă un garou nu oprește sângele, pune al doilea lângă primul, mai sus.' },
        { go: [['Pornește ora garoului', 'pacient/ore']] },
      ] },
      { id: 'arsuri', t: 'Arsuri', s: 'Răcire, acoperire, cine merge la spital', k: 'arsura termica chimica racire folie wallace', b: [
        { n: ['Oprește arderea și scoate victima din pericol.', 'Scoate hainele care nu s-au lipit, inelele, ceasul, cureaua.', 'Răcește cu apă curgătoare 20 de minute. Începe cât mai repede; ajută și în primele 3 ore.', 'Ține restul corpului la cald.', 'Acoperă cu folie alimentară, așezată, nu înfășurată strâns, sau cu pansament care nu se lipește.'] },
        { stop: 'Fără gheață, fără creme, fără să spargi bășicile.' },
        { h: 'Arsuri chimice' }, 'Pulberea se scutură întâi. Apoi spală cu apă multă, cel puțin 20 de minute; la corozive, cel puțin 30. Protejează-te și pe tine.',
        { h: 'Cer spital' }, { l: ['Peste 10% din corp la copil sau 15% la adult.', 'Fața, mâinile, picioarele, perineul, articulațiile.', 'Fum inhalat, curent electric, substanțe chimice.', 'Arsuri adânci, albe sau negre, care nu dor.'] },
        { go: [['Calculează suprafața', 'pacient/arsuri']] },
      ] },
      { id: 'triaj', t: 'Triaj START', s: 'Multe victime, puțini salvatori', k: 'start jumpstart cod rosu galben verde negru', b: [
        { tab: { h: ['Codul', 'Criteriul'], r: [['Verde', 'Poate merge.'], ['Roșu', 'Respiră doar după eliberarea căii aeriene; sau peste 30 de respirații pe minut; sau fără puls la încheietură; sau nu execută comenzi.'], ['Galben', 'Nu merge, dar respirația, pulsul și răspunsul sunt bune.'], ['Negru', 'Nu respiră nici după eliberarea căii aeriene.']] } },
        'Codul se schimbă. Reia triajul când pacientul ajunge la punctul de regrupare a victimelor și ori de câte ori starea lui se modifică.',
        { go: [['Triaj pas cu pas', 'triaj'], ['Exercițiu cu zece victime', 'exercitiu-triaj']] },
      ] },
      { id: 'speciale', t: 'Înec, frig, fum', s: 'Când începi altfel', k: 'inec hipotermie intoxicatie fum monoxid carbon cianura', b: [
        { h: 'Înec' }, { l: ['Începe cu 5 ventilații, apoi 30:2 la adult, 15:2 la copil.', 'Nu încerca să scoți apa din plămâni.', 'Usucă pieptul înainte de padele.', 'Nu intra în apă adâncă fără pregătire și echipament.'] },
        { h: 'Hipotermie' }, { l: ['Pulsul și respirația pot fi foarte slabe: verifică până la un minut.', 'Mișcă pacientul cu blândețe, orizontal.', 'Scoate hainele ude, izolează de sol, acoperă și capul.', 'Resuscitarea continuă până la spital: rece nu înseamnă mort.'] },
        { h: 'Fum și monoxid de carbon' }, { l: ['Oxigen la debit maxim, pe mască cu rezervor sau balon, pentru oricine a stat în fum.', 'Pulsoximetrul poate arăta normal deși lipsește oxigenul.', 'Durere de cap, amețeală, greață la mai mulți oameni din aceeași casă: ieșiți și măsurați aerul.', 'Funingine la nas, voce răgușită, șuierat: calea aeriană se poate închide. Cere echipaj medical.'] },
        { go: [['Cât ține butelia de oxigen', 'pacient/oxigen']] },
      ] },
    ],
  },
};
