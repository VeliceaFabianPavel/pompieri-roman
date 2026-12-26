import { html, put, $, icon, stepper, steppers } from '../lib/dom.js';
import { nr, metri } from '../lib/fmt.js';
import { log } from '../lib/jurnal.js';
import { toast } from '../lib/ui.js';
// ERG 2024, tabelul BLEVE: litri, kg propan, minute până la cedare (jet de foc), minute până la golire, raza globului m,
// distanța echipelor m, evacuare minimă m, evacuare recomandată m, apă de răcire l/min
const T = [[100, 40, 4, 8, 10, 90, 154, 307, 97], [400, 160, 4, 12, 16, 90, 244, 488, 195], [2000, 800, 5, 18, 28, 111, 417, 834, 435], [4000, 1600, 5, 20, 35, 140, 525, 1050, 615], [8000, 3200, 6, 22, 44, 176, 661, 1323, 870], [22000, 8800, 7, 28, 62, 247, 926, 1852, 1443], [42000, 16800, 7, 32, 77, 306, 1149, 2200, 1994], [82000, 32800, 8, 40, 96, 383, 1435, 2200, 2786], [140000, 56000, 9, 45, 114, 457, 1715, 2200, 3640]];
const EX = [[27, 'Butelie de aragaz'], [80, 'Butelie de 80 l'], [2700, 'Rezervor casnic'], [5000, 'Skid GPL auto'], [40000, 'Cisternă auto'], [100000, 'Vagon']];
const row = v => T.find(r => r[0] >= v) || T[T.length - 1];

export default function (el) {
  put(el, html`<header class="band"><div><h1>Butelii și cisterne GPL în foc</h1><p>Un recipient încălzit de flăcări poate exploda în câteva minute, chiar dacă supapa funcționează. Fenomenul se numește BLEVE.</p></div></header><div class="wrap">
  <section class="sheet"><div class="seg" id="rec">${EX.map(([v, t]) => html`<button type="button" data-v="${v}">${t}</button>`)}</div><div style="max-width:22rem">${stepper({ id: 'v', label: 'Capacitatea recipientului', value: 40000, min: 5, max: 140000, step: 500, unit: 'litri' })}</div>
    <div class="vals vals--2 vals--6" id="val" aria-live="polite"></div><p class="muted" id="n"></p><button type="button" class="btn btn--line" id="j">${icon('clipboard-list')}Notează în jurnal</button></section>
  <div class="grid grid--2"><section class="sheet"><h2>Semne că urmează explozia</h2><ul class="dots"><li>Supapa șuieră tot mai tare sau flacăra ei crește.</li><li>Mantaua își schimbă culoarea, se umflă ori se decojește vopseaua.</li><li>Flacăra bate pe partea de sus a recipientului, unde nu mai este lichid.</li></ul><div class="note note--stop">${icon('alert-triangle')}<p><b>La orice semn, retrageți-vă imediat, fără să așteptați ordin.</b></p></div></section>
  <section class="sheet"><h2>Ce faci</h2><ul class="steps"><li>Evacuează întâi, pe distanța recomandată. Nu sta în dreptul capetelor cisternei: bucățile zboară cel mai departe într-un con de 45° de o parte și de alta a lor.</li><li>Răcește partea de sus a recipientului cu tunuri fixate, fără oameni lângă ele. Dacă nu ai debitul din tabel, nu te apropia.</li><li>Nu stinge flacăra de la supapă sau de la fisură dacă nu poți opri gazul.</li><li>După stingere, continuă răcirea până când mantaua rămâne rece.</li></ul></section></div>
  <section class="sheet"><h2>Tabelul complet</h2><div class="scrollx" tabindex="0" role="region" aria-label="Tabelul complet"><table class="tbl tbl--num"><thead><tr><th>Litri</th><th>Cedează în</th><th>Glob de foc</th><th>Echipele la</th><th>Evacuare minimă</th><th>Recomandată</th><th>Apă de răcire</th></tr></thead><tbody>${T.map(r => html`<tr><th scope="row">${nr(r[0])}</th><td>${r[2]} min</td><td>${r[4]} m</td><td>${r[5]} m</td><td>${nr(r[6])} m</td><td>${nr(r[7])} m</td><td>${nr(r[8])} l/min</td></tr>`)}</tbody></table></div><p class="muted">Sursa: Emergency Response Guidebook 2024, pentru propan. Timpii sunt orientativi: au existat explozii și mai repede. Nu îți baza viața pe ei.</p></section></div>`);
  const S = steppers(el, () => draw());
  const draw = () => {
    const v = S.get('v'), r = row(v); el.querySelectorAll('#rec button').forEach(b => b.setAttribute('aria-pressed', +b.dataset.v === v));
    put($('#val', el), html`<div class="val val--big"><span>Evacuează populația la</span><b>${nr(r[7])}<small> m</small></b></div><div class="val val--big"><span>Echipele, cel mai aproape la</span><b>${nr(r[5])}<small> m</small></b></div><div class="val"><span>Raza globului de foc</span><b>${r[4]}<small> m</small></b></div><div class="val"><span>Arsuri în două secunde până la</span><b>${nr(r[4] * 4)}<small> m</small></b></div><div class="val"><span>Poate ceda după</span><b>${r[2]}<small> min</small></b></div><div class="val"><span>Apă de răcire</span><b>${nr(r[8])}<small> l/min</small></b></div>`);
    $('#n', el).textContent = `Valori pentru un recipient de ${nr(r[0])} litri, prima treaptă din tabel care îl acoperă pe al tău.`;
  };
  $('#rec', el).onclick = e => { const b = e.target.closest('button'); if (b) S.set('v', +b.dataset.v); };
  $('#j', el).onclick = () => { const v = S.get('v'), r = row(v); log('adr', `Recipient GPL de ${nr(v)} l în foc: evacuare ${metri(r[7])}, echipele la cel puțin ${r[5]} m, răcire ${nr(r[8])} l/min.`); toast('Notat în jurnal'); };
  draw();
}
