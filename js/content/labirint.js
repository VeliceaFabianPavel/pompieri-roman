// Labirintul ARAC: textele jocului.
export const NIV = [
  { id: 'usor', t: 'Apartament', d: 'O victimă, un focar. Harta se desenează pe măsură ce cauți.', ordin: 'O persoană nu a ieșit. Arde în una dintre camere.', ex: 41 },
  { id: 'mediu', t: 'Casă', d: 'Două victime, două focare și o ușă fierbinte. Fără hartă.', ordin: 'Lipsesc două persoane. Arde în două camere.', ex: 12 },
  { id: 'greu', t: 'Pensiune', d: 'Trei victime, trei focare, fum gros. Aerul ajunge doar dacă nu te întorci din drum.', ordin: 'Lipsesc trei persoane, printre ele un copil. Arde în trei camere.', ex: 5 },
];
export const REGULI = [
  ['Stai jos.', 'Sub stratul de fum vezi mai departe și este mai răcoare.'],
  ['Palpează fiecare ușă închisă.', 'Dacă este fierbinte, o uzi până se răcește și abia apoi o deschizi, din lateral.'],
  ['Ține peretele.', 'Mergi pe lângă el de jur împrejur, ca să știi mereu unde este ușa. Caută sub paturi și în dulapuri: acolo se ascund copiii.'],
  ['Răspunde la radio.', 'Comandantul cere presiunea la 200, 150 și 100 de bari.'],
  ['Întoarce-te din timp.', 'Cu victima mergi mai încet și respiri mai mult decât la intrare.'],
];
export const DEGETE = [['Discul din stânga', 'înainte, înapoi, te întorci'], ['Degetul pe imagine', 'privești în jur'], ['Butonul mare', 'ce ai la îndemână: ușă, pat, victimă'], ['Apă', 'ții apăsat'], ['Termo', 'camera termică, un minut de baterie']];
export const TASTE = [['W A S D sau ↑ ↓', 'mergi'], ['← → sau mausul tras', 'privești în jur'], ['E', 'ce ai la îndemână: ușă, pat, victimă'], ['Spațiu', 'apă, ții apăsat'], ['C', 'jos sau în picioare'], ['T', 'camera termică, un minut de baterie'], ['R', 'răspunzi la radio'], ['P', 'pauză']];
export const FINAL = {
  bine: 'Toată lumea este afară.', iesit: 'Ai ieșit din clădire.', aer: 'Ai rămas fără aer. Echipa de intervenție rapidă te-a scos.', ranit: 'Ai fost rănit. Echipa de intervenție rapidă te-a scos.',
};
export const SFAT = {
  cald: 'Când starea scade, ieși din cameră și te lași jos. Focul îl uzi din prag.', arde: 'Dosul mâinii pe ușă, apoi apă până nu mai sfârâie. Deschizi jos, din lateral.', radio: 'Răspunsul la radio îi spune comandantului cât mai poți sta. Fără el, trimite după tine.', foc: 'Uzi focarul de la 3–4 metri, nu de lângă el.', sus: 'În camera cu foc mergi doar jos. La înălțimea capului sunt sute de grade.', rez: 'Fluierul nu este semnalul de plecare, ci dovada că ai plecat târziu.', aer: 'Presiunea la care te întorci se stabilește înainte să intri.', fara: 'Dacă ai aer, mai cauți. Dacă nu ai, spui prin stație ce camere au rămas.',
};
