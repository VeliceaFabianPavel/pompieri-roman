// Autospeciale: compartimente, inventarul de pornire și datele tehnice. Fiecare subunitate își modifică lista din pagină.
export const ZONE = [['CAB', 'Cabina', 'Cabină'], ['S1', 'Stânga, primul', 'S1'], ['S2', 'Stânga, peste roată', 'S2'], ['S3', 'Stânga, ultimul', 'S3'], ['D1', 'Dreapta, primul', 'D1'], ['D2', 'Dreapta, peste roată', 'D2'], ['D3', 'Dreapta, ultimul', 'D3'], ['P', 'Spate, pompa', 'Pompă'], ['T', 'Acoperiș', 'Acoperiș']];
// [cod, bucăți]
export const INV0 = {
  CAB: [['arac', 4], ['but', 2], ['tic', 1], ['rad', 4], ['gaz', 1], ['med', 1], ['hal', 1], ['lan', 4]],
  S1: [['gen', 1], ['proi', 1], ['tamb', 1], ['mfl', 1], ['mdb', 1], ['benz', 1]],
  S2: [['grup', 1], ['dep', 1], ['foa', 1], ['cil', 1], ['pene', 1], ['geam', 1], ['cent', 1]],
  S3: [['vpp', 1], ['p6', 2], ['g5', 1], ['scul', 1], ['elec', 1], ['con', 1]],
  D1: [['furtB', 6], ['furtC', 10]],
  D2: [['dist', 1], ['col', 1], ['hid', 1], ['chei', 1], ['abc', 2], ['tevC', 2], ['turbo', 2], ['red', 2]],
  D3: [['tgs', 1], ['spum', 3], ['sorb', 1], ['fese', 1], ['corz', 1]],
  T: [['scara', 1], ['scf', 1], ['tub', 3], ['can', 1], ['lop', 1]],
  P: [],
};
// părți montate fix, cu ce fac
export const FIXE = {
  P: [['Racord de absorbție A', '110 mm. Intrarea apei din râu, din bazin sau, prin colector, de la hidrant.'], ['Racorduri de refulare B', 'De aici pleacă liniile de 75 mm. Fiecare are robinetul ei.'], ['Manovacuometru', 'Arată presiunea sau vidul de la intrare. Pe hidrant ții cel puțin 1,5–2 bar.'], ['Manometre de joasă și înaltă presiune', 'În mod obișnuit 8–10 bar pe joasă și până la 40 bar pe înaltă.'], ['Turometru și niveluri', 'Turația pompei, apa din rezervor și spumogenul.'], ['Dozator de spumogen', 'Amestec între 0,5 și 6 %.'], ['Tambur de înaltă presiune', 'Furtun semirigid de 50–60 m, pentru atac rapid la focare mici.']],
  T: [['Tun de apă și spumă', 'Montat fix. Se folosește doar cu mașina oprită și calată.'], ['Catarg de iluminat', 'Se ridică numai după ce te uiți după cabluri electrice.']],
};
export const DATE = {
  cap: ['', 'AT 4003', 'AT 5503'],
  rand: [['Apă', '4.000 l', '5.500 l'], ['Spumogen', '300 l', '300–500 l'], ['Pompă, joasă presiune', '2.500–3.000 l/min la 10 bar', '3.000–4.000 l/min la 10 bar'], ['Pompă, înaltă presiune', '250 l/min la 40 bar', '250–400 l/min la 40 bar'], ['Tun de pe acoperiș', '1.600–2.400 l/min, până la 60 m', 'până la 3.000 l/min, până la 60 m'], ['Echipaj', '1 + 5', '1 + 5'], ['Amorsare', 'cel mult 30–40 s de la 7,5 m', 'cel mult 30–40 s de la 7,5 m']],
};
export const REGULI = [
  ['Priza de putere', ['Se cuplează doar cu mașina oprită, frâna de parcare trasă și schimbătorul la punctul mort.', 'Ții ambreiajul apăsat 3–5 secunde, cuplezi, apoi îl eliberezi lent.']],
  ['Alimentare de la hidrant', ['La intrarea pompei păstrezi cel puțin 1,5–2 bar. Sub această valoare scazi debitul, altfel pompa cavitează și furtunul se turtește.']],
  ['După spumă', ['Speli pompa și armăturile 5–10 minute cu apă curată. Spumogenul rămas le corodează.']],
  ['Iarna', ['Apa trebuie să circule tot timpul: lași țeava puțin deschisă sau pompa pe recirculare.', 'La final deschizi toate golirile, inclusiv la filtru, distribuitor și tambur.']],
];
export const NIVELE = [['apa', 'Rezervorul de apă plin'], ['spum', 'Spumogen peste jumătate'], ['comb', 'Combustibil peste trei sferturi'], ['ulei', 'Ulei motor și lichid de răcire'], ['pneu', 'Pneuri și pierderi sub mașină'], ['sem', 'Girofaruri, sirenă, lumini'], ['pmp', 'Pompa pornită de probă, vidul ținut'], ['aer', 'Butelii ARAC peste 270 bar']];
