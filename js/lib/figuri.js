// Figurile din ghiduri: scheme desenate din cod, cu legendă în text normal, ca să se citească pe telefon.
import { raw } from './dom.js';

const svg = (w, h, b, t) => `<svg viewBox="0 0 ${w} ${h}" class="fg" role="img" aria-label="${t}">${b}</svg>`;
const pas = (n, s, t, d) => `<li>${s}<p><b>${n ? n + '. ' : ''}${t}</b>${d}</p></li>`;
const serie = (l, cls = '') => `<ol class="fgs ${cls}">${l.join('')}</ol>`;
const sag = (x1, y1, x2, y2, c = 'l', k = 7) => { const a = Math.atan2(y2 - y1, x2 - x1), p = d => `${(x2 - k * Math.cos(a + d)).toFixed(1)} ${(y2 - k * Math.sin(a + d)).toFixed(1)}`; return `<path class="${c}" d="M${x1} ${y1}L${x2} ${y2}M${p(.5)}L${x2} ${y2}L${p(-.5)}"/>`; };
const cota = (x1, y1, x2, y2, t, tx, ty, an = 'middle') => { const a = Math.atan2(y2 - y1, x2 - x1), q = (x, y, s) => { const p = d => `${(x + s * 6 * Math.cos(a + d)).toFixed(1)} ${(y + s * 6 * Math.sin(a + d)).toFixed(1)}`; return `M${p(.45)}L${x} ${y}L${p(-.45)}`; }; return `<path class="l2" d="M${x1} ${y1}L${x2} ${y2}${q(x1, y1, 1)}${q(x2, y2, -1)}"/><text x="${tx}" y="${ty}" text-anchor="${an}">${t}</text>`; };

/* ---------- piese refolosite ---------- */
// flacără cu baza în (x, y), înălțime h
const foc = (x, y, h, c = '') => { const k = h / 40; return `<g transform="translate(${x} ${y}) scale(${k.toFixed(3)})" class="${c}"><path class="fo" d="M0 0C-13 0-18-9-14-19c1 4 3 6 6 7-3-13 4-20 9-28 0 9 11 14 13 26C16-6 11 0 0 0z"/><path class="fo2" d="M0 0c-6-1-8-6-5-12 2 3 3 3 4 3 0-4 1-7 4-10 0 5 5 7 5 12C8-3 5 0 0 0z"/></g>`; };
// salvator în genunchi, cu fața la dreapta; ancora este genunchiul din spate
const om = (x, y, k = 1, ex = '') => `<g transform="translate(${x} ${y}) scale(${k})"><g class="om"><path stroke-width="9" d="M16-46l-3 20"/><path stroke-width="13" d="M28-47l-5 21"/><path stroke-width="9" d="M23-22l-4 13M24-22l18 0"/><path stroke-width="8" d="M18-6H3M42-21v15"/><path stroke-width="6" d="M42-3h8"/><path stroke-width="6.5" d="M29-44l10 9 14-4"/></g><circle class="omf" cx="33" cy="-61" r="7"/><path class="omf" d="M22-60c-2-11 7-17 14-14 6 2 8 7 8 11l-11 1c-4 0-7 1-11 2z"/>${ex}</g>`;
const teavaOm = '<path class="om" stroke-width="5" d="M50-39l13-4"/><path class="omt" stroke-width="7" d="M62-43l5-1.5"/><path class="ap3" d="M50-39C38-20 60 6 24 4 10 3-4 4-20 4"/>';
const camera = (b, usa = 'deschisa') => `<path class="zd" d="M10 14h176v8H18v106h168v8H10z"/>${usa === 'deschisa' ? '<path class="zd" d="M178 14h8v32h-8z"/><path class="l" d="M178 46l26 6v80l-26-4"/>' : usa === 'inchisa' ? '<path class="zd" d="M178 14h8v32h-8z"/><path class="us" d="M178 46h8v82h-8z"/>' : '<path class="zd" d="M178 14h8v32h-8z"/>'}${b}`;
const fotoliu = '<path class="mob" d="M40 128v-10h-4v-22q0-6 6-6t6 6v10h28v-6q0-5 5-5t5 5v28z"/>', masa = '<path class="mob" d="M112 104h40v5h-4v19h-5v-19h-22v19h-5v-19h-4z"/>';
const MASINA = 'M24 122C20 118 20 100 24 92L28 84C34 66 52 52 74 49C110 44 160 44 186 50C206 56 226 70 240 82C270 84 300 88 316 98C324 104 326 114 324 124L288 126A25 25 0 0 0 238 126L103 126A25 25 0 0 0 53 126Z';
const GEAM = '<path class="ge" d="M64 80C70 66 80 58 94 56L128 54V80zM138 54L172 54C190 58 206 70 216 80H138z"/>';
const roata = (x, y, r = 22) => `<circle class="ro" cx="${x}" cy="${y}" r="${r}"/><circle class="ro2" cx="${x}" cy="${y}" r="${r * .55}"/>`;
const masina = (ex = '', rot = true) => `<path class="ma" d="${MASINA}"/>${GEAM}<path class="l3" d="M133 54V122M218 80q8 20 4 42M62 82l4 14q12 4 22 12M26 98h12M306 100l14 4M142 92h12M100 92h12"/>${rot ? roata(78, 128) + roata(263, 128) : ''}${ex}`;
const autoSus = (x, y, a, c = 'ma') => `<g transform="translate(${x} ${y}) rotate(${a})"><rect class="${c}" x="-22" y="-9.5" width="44" height="19" rx="5"/><path class="ge" d="M-12-7h20l3 2v10l-3 2h-20z"/><path class="${c}" d="M-7-7.5H4V7.5H-7z"/></g>`;
const camionSus = (x, y, a, s = 1) => `<g transform="translate(${x} ${y}) rotate(${a}) scale(${s})"><rect class="ca" x="-38" y="-13" width="76" height="26" rx="2"/><path class="ca2" d="M20-13v26M26-10h7v20h-7M-34-8H14M-34 8H14M-34-3H14M-34 3H14"/></g>`;
const nr = (n, x, y) => `<circle class="nb" cx="${x}" cy="${y}" r="10"/><text class="nt" x="${x}" y="${y + 4.6}" text-anchor="middle">${n}</text>`;

/* ---------- figurile ---------- */
const F = {
  dispozitiv: () => `${svg(360, 262, `
    <rect class="st" x="0" y="172" width="360" height="62"/><path class="ax" d="M0 203h360"/>
    <path class="zd2" d="M196 18h146v112H196z"/><path class="l3" d="M196 18l36 34h74l36-34M196 130l36-32h74l36 32M232 52v46M306 52v46"/>
    ${foc(290, 66, 34)}<path class="us2" d="M222 130h22"/>
    <path class="pr" d="M178 0v150M178 150h182"/>
    ${camionSus(86, 190, 0, 1.15)}
    <path class="ap3" d="M26 246v-34q0-14 14-16"/><circle class="hi" cx="26" cy="246" r="9"/><text class="hit" x="26" y="250.5" text-anchor="middle">H</text>
    <path class="ap4" d="M130 184c22 0 8-34 34-32 14 1 10 12 24 6"/><path class="di" d="M186 148h20v18h-20z"/>
    <path class="ap3" d="M206 152c14-2 26 4 27-16 0-14 8-22 26-30"/><path class="ap3 re" d="M206 162c22 4 10 10 30 8s8-14 22-14 10 12 24 10"/>
    <g transform="translate(262 104) rotate(-28)"><path class="omt" stroke-width="6" d="M0 0h10"/></g>
    ${nr(1, 86, 158)}${nr(2, 52, 246)}${nr(3, 146, 140)}${nr(4, 220, 150)}${nr(5, 262, 128)}${nr(6, 306, 164)}`, 'Vedere de sus: autospeciala pe stradă, hidrant, distribuitor, linia de atac și linia de rezervă')}
    <ol class="fgl"><li>Autospeciala, cu ieșirea liberă, dincolo de înălțimea clădirii</li><li>Alimentarea din hidrant</li><li>Linia B</li><li>Distribuitorul</li><li>Linia C de atac, pe la intrare</li><li>Linia C de rezervă, cu bucle desfăcute</li></ol>`,

  poa: () => `<div class="org"><div class="org__c"><b>Comandantul intervenției</b></div><div class="org__r"><section><h4>POA, nivelul Bravo</h4><ul><li>Mesaje și informații</li><li>Operații și dispecerizare</li><li>Mijloace și logistică</li></ul></section><section class="is-c"><h4>Nivelul Charlie adaugă</h4><ul><li>Șef POA</li><li>Suport anticipativ</li><li>Comunicații și IT</li><li>Comunicare publică</li></ul></section></div><div class="org__e"><span><b>OCZ</b> în zona de lucru</span><span><b>PRM</b> pentru mijloace</span><span><b>PRV, PMA</b> pentru victime</span></div></div>`,

  flashover: () => serie([
    pas(1, svg(210, 146, camera(`<path class="fu1" d="M18 22h160v14q-20 6-40 1t-40 2-40-1-40 1z"/>${fotoliu}${masa}${foc(62, 98, 44)}${sag(202, 122, 150, 122, 'ap1')}`), 'Un fotoliu arde, fumul se adună sub tavan'), 'Focul crește', 'Arde un singur obiect. Fumul se adună sub tavan.'),
    pas(2, svg(210, 146, camera(`<path class="fu2" d="M18 22h160v50q-20 7-40 1t-40 3-40-3-40 2z"/>${fotoliu}${masa}${foc(62, 98, 58)}<path class="fo" d="M70 40c14-12 26-6 36-10-4 6-2 8 6 8 12-8 24-4 38-10-6 8-2 10 8 12-20 8-34 2-48 6s-28 2-40-6z"/>${sag(96, 78, 96, 98, 'ra')}${sag(126, 78, 126, 96, 'ra')}${sag(154, 78, 154, 98, 'ra')}`), 'Stratul de fum coboară, limbi de foc sub tavan, radiație spre podea'), 'Rollover', 'Limbi de foc în fum. Radiația lovește podeaua.'),
    pas(3, svg(210, 146, camera(`<path class="fu3" d="M18 22h160v106H18z"/>${fotoliu}${masa}${foc(40, 128, 74)}${foc(76, 128, 92)}${foc(112, 128, 80)}${foc(146, 128, 90)}<path class="fo" d="M176 30c10 4 22 2 30-8-1 12 2 18-6 24 6 0 8 4 8 8-10-2-20 2-32-2z"/>`), 'Toată încăperea arde și flăcările ies pe ușă'), 'Flashover', 'Arde tot, inclusiv fumul. Focul iese pe ușă.'),
  ]),

  backdraft: () => serie([
    pas(1, svg(210, 146, camera(`<path class="fu3" d="M18 22h160v106H18z"/>${fotoliu}<path class="ja" d="M44 128c-2-8 4-12 8-10 2-6 10-6 12 0 6-2 10 4 8 10z"/><path class="fv" d="M188 52c8-2 6-10 14-10M188 66c6 0 6-6 12-6"/>${sag(204, 120, 190, 120, 'ap1', 6)}`, 'inchisa'), 'Cameră închisă, plină de fum, cu jar; fumul iese și intră pe lângă ușă'), 'Focul se sufocă', 'Jar, căldură și gaze nearse. Fumul „respiră” pe la crăpături.'),
    pas(2, svg(210, 146, camera(`<path class="fu3" d="M18 22h160v72q-24 22-60 14t-100 18z"/>${fotoliu}<path class="ja" d="M44 128c-2-8 4-12 8-10 2-6 10-6 12 0 6-2 10 4 8 10z"/><path class="fv" d="M182 62c10 0 10-10 22-12"/>${sag(204, 122, 90, 120, 'ap1')}${sag(204, 112, 130, 110, 'ap1')}`), 'Ușa se deschide, aerul intră pe jos'), 'Cineva deschide', 'Aerul rece intră pe jos și se amestecă cu gazele.'),
    pas(3, svg(210, 146, camera(`<path class="fo" d="M18 26c30 10 40-2 66 6s50-8 94 4c12 0 20-14 30-12-6 10 2 18 2 26-8-2-8 6 0 12-10 0-6 12 0 20-12-4-12 10-2 20-14-2-10 14-2 24-14-4-20 2-28 2H18z"/><path class="fo2" d="M18 60c30 14 60-8 92 6s46 0 80 6c-8 8-2 14 0 20-20 4-14 14-6 24-24-6-40 6-70 2s-56 8-96 6z"/>`), 'Explozie, focul iese prin ușă'), 'Backdraft', 'Se aprinde tot deodată, cu suflu, spre deschidere.'),
  ]),

  jeturi: () => serie([
    pas('', svg(210, 128, `<path class="l" d="M4 118h202M4 8h202"/><path class="fu2" d="M4 8h202v26q-24 7-50 1t-50 3-50-3-52 2z"/>${om(24, 114, 1, teavaOm)}<path class="ap0" d="M92 68L118 14 150 34z"/><g class="pi"><circle cx="112" cy="42" r="2.2"/><circle cx="121" cy="34" r="2.2"/><circle cx="126" cy="46" r="2.2"/><circle cx="116" cy="54" r="2.2"/><circle cx="134" cy="36" r="2.2"/><circle cx="106" cy="55" r="2.2"/><circle cx="122" cy="24" r="2.2"/></g>`, 'Puls scurt, în sus, spre stratul de fum'), 'Puls scurt', 'Con larg, sub o secundă, în fum. Apoi te uiți.'),
    pas('', svg(210, 128, `<path class="l" d="M4 118h202M4 8h202"/><path class="fu2" d="M4 8h202v38q-24 7-50 1t-50 3-50-3-52 2z"/>${om(8, 114, 1, teavaOm)}<path class="ap0" d="M76 68L176 12 192 56z"/><path class="pi2" d="M96 58l66-34M100 60l76-20M100 64l72-6"/>`, 'Puls lung, spre fumul din adâncime'), 'Puls lung', 'Două până la cinci secunde, pentru încăperi mari.'),
    pas('', svg(210, 128, `<path class="l" d="M4 118h202M4 8h194v110"/>${om(8, 114, 1, teavaOm)}<path class="ap3" d="M77 70C120 46 160 34 194 30"/><path class="ap1" d="M194 30v76M188 34v58M182 38v34"/><path class="fv" d="M170 112c4-6-2-8 2-14"/>`, 'Jet slab care se prelinge pe perete'), 'Pictat', 'Debit mic, apa se prelinge pe perete.'),
    pas('', svg(210, 128, `<path class="l" d="M4 118h202"/>${om(14, 114, 1, teavaOm)}<path class="ap0" d="M84 68L116 14Q138 66 122 118z"/><path class="pi2" d="M88 64l30-40M92 67l36-16M92 69l38 6M88 74l36 30"/>${foc(172, 118, 74)}`, 'Con foarte larg, ca un scut între om și foc'), 'Scut', 'Con foarte larg, continuu, între tine și foc.'),
  ], 'fgs--4'),

  boilover: () => serie([
    pas(1, svg(210, 150, `<path class="l" d="M4 142h202"/><path class="re1" d="M44 52v90h122V52"/><path class="tt" d="M46 62h118v26H46z"/><path class="ti" d="M46 88h118v36H46z"/><path class="aa" d="M46 124h118v17H46z"/>${foc(76, 62, 46)}${foc(106, 62, 58)}${foc(136, 62, 44)}${sag(105, 68, 105, 84, 'lb')}<text class="tw" x="105" y="110" text-anchor="middle">țiței</text><text class="tw" x="105" y="137" text-anchor="middle">apă</text>`, 'Rezervor cu țiței care arde; stratul fierbinte coboară spre apa de pe fund'), 'Arde liniștit', 'Stratul fierbinte coboară, ore întregi, spre apa de pe fund.'),
    pas(2, svg(210, 150, `<path class="l" d="M4 142h202"/><path class="re1" d="M44 82v60h122V82"/><path class="tt" d="M46 92h118v49H46z"/><path class="fo" d="M46 92C20 84 10 60 18 40c4 8 10 10 14 8C28 24 48 8 66 4c-2 12 6 16 12 14C88 6 104 2 120 4c-4 8 2 14 10 12 12-4 26 2 32 12-6 0-8 6-4 10 14 0 26 12 28 28-6-4-12-2-14 4 8 6 4 18-8 22z"/><path class="fo2" d="M62 92c-10-20 4-40 20-42 0 8 6 10 10 6 4-10 14-16 24-16-2 8 4 12 10 10 12 6 18 24 10 42z"/><g class="pi3"><circle cx="78" cy="122" r="6"/><circle cx="104" cy="116" r="8"/><circle cx="132" cy="124" r="6"/><circle cx="118" cy="104" r="5"/><circle cx="90" cy="104" r="5"/></g><path class="tt" d="M14 132q4-8 8 0M182 128q4-8 8 0M28 116q3-6 6 0"/>`, 'Apa devine abur și aruncă țițeiul aprins'), 'Boilover', 'Apa devine abur și aruncă afară produsul aprins.'),
  ], 'fgs--2'),

  culori: () => `<ul class="cul">${[['fire', 'Roșu', 'foc, pericol, zonă de excludere', '<path d="M20 34c-9 0-13-7-10-14 1 3 3 4 5 4-2-9 3-14 7-19 0 7 8 10 9 18 1 7-4 11-11 11z" fill="currentColor"/>'], ['water', 'Albastru', 'apă: surse, linii, mijloace de stingere', '<path d="M4 28c8-14 24-14 32 0M36 28l-2-9M36 28l-9-1"/>'], ['med', 'Verde', 'oameni: victime, medical, evacuare', '<path d="M20 6v28M6 20h28"/>'], ['chem', 'Portocaliu', 'substanțe și riscuri speciale', '<path d="M20 6l16 28H4zM20 17v8M20 29v.500"/>'], ['cmd', 'Violet', 'comandă: puncte de comandă, sectoare', '<path d="M10 36V5h22l-6 7 6 7H10"/>'], ['ink', 'Negru', 'autospeciale și alte mijloace', '<path d="M4 12h24v18H4zM28 17h6l3 6v7h-9"/><circle cx="12" cy="31" r="3.5" fill="currentColor"/><circle cx="30" cy="31" r="3.5" fill="currentColor"/>']].map(([c, t, d, i]) => `<li style="--c:var(--${c})"><svg viewBox="0 0 40 40" aria-hidden="true">${i}</svg><p><b>${t}</b>${d}</p></li>`).join('')}</ul>`,

  balizare: () => `${svg(360, 204, `<rect class="st" x="0" y="50" width="360" height="110"/><path class="ax" d="M0 105h360"/><path class="mg" d="M0 54h360M0 156h360"/>
    <circle class="z2" cx="272" cy="128" r="62"/><circle class="z1" cx="272" cy="128" r="36"/>
    ${autoSus(262, 128, 18, 'ma3')}${autoSus(292, 118, -72, 'ma3')}${camionSus(132, 124, -30, 1)}
    <g class="co">${[[20, 148], [44, 138], [66, 126], [86, 112]].map(([x, y]) => `<path d="M${x - 5} ${y}h10l-3.5-10h-3z"/>`).join('')}</g>
    ${sag(4, 122, 36, 122, 'l2')}${sag(60, 78, 26, 78, 'l2')}${sag(352, 78, 318, 78, 'l2')}
    ${cota(168, 176, 262, 176, '15–20 m', 215, 194)}<text x="132" y="86" text-anchor="middle">30°</text>
    `, 'Vedere de sus: autospeciala stă oblic înaintea accidentului, ca un scut, cu conuri în spate')}
    <ul class="fgl fgl--c"><li><i style="background:var(--fire)"></i>La 5 m de mașini: doar cine lucrează</li><li><i style="background:var(--amber)"></i>La 10 m: unelte, pacient, comandă</li><li><i style="background:var(--chem)"></i>Conuri, începând cu cel mai îndepărtat</li></ul>`,

  stabilizare: () => serie([
    pas('', svg(346, 168, `<path class="l" d="M4 150h338"/>${masina(`<g class="ca3">${[[112], [208]].map(([x]) => `<path d="M${x} 150h34v-6h-7v-6h-7v-6h-7v-6h-13z"/>`).join('')}<path d="M36 150h20l0-9zM286 150h20l-20-9z"/></g>`)}`, 'Mașină pe roți, cu cale în trepte sub praguri și pene la roți'), 'Pe roți', 'Cale în trepte sub praguri, la stâlpii A și C. Pene la roți.'),
    pas('', svg(346, 168, `<path class="l" d="M4 150h338"/><g transform="translate(173 150)"><path class="ma" d="M-46 0C-52-20-52-96-46-118q4-7 14-7h26c10 0 14 10 26 14 14 4 24 8 26 18v58c-2 10-12 14-26 18C8-13 4 0-6 0z"/><path class="ge" d="M22-104c10 3 18 6 20 12v60c-2 6-10 9-20 12z"/><path class="ro" d="M-62-112h18v34h-18zM-62-40h18v34h-18z"/></g><g class="tj"><path d="M128 62L62 146M206 48L290 146"/></g><path class="ch" d="M62 146H290"/><g class="ca3"><path d="M50 150h24v-6H50zM278 150h24v-6h-24zM180 150h22l-22-10zM128 150h-18l18-9z"/></g>`, 'Mașină pe o parte, sprijinită cu două tije legate cu o chingă'), 'Pe o parte', 'Tije pe ambele fețe, legate jos cu o chingă. Pene în goluri.'),
  ], 'fgs--2'),

  airbag: () => `${svg(360, 214, `<defs><clipPath id="cAb"><path d="M52 18h300v178H52q-34-10-34-89t34-89z"/></clipPath></defs>
    <path class="ma" d="M52 18h300v178H52q-34-10-34-89t34-89z"/>
    <g clip-path="url(#cAb)"><path class="ab1" d="M96 18h256v13H96zM96 183h256v13H96z"/><path class="ab3" d="M84 34h50v68H84z"/><circle class="ab2" cx="116" cy="148" r="44"/></g>
    <path class="bo" d="M62 30h22v154H62q-10-32-10-77t10-77z"/>
    <path class="mob" d="M176 38h48q8 0 8 8v40q0 8-8 8h-48q-6 0-6-6V44q0-6 6-6zM232 40h12q6 0 6 6v40q0 6-6 6h-12zM176 120h48q8 0 8 8v40q0 8-8 8h-48q-6 0-6-6v-44q0-6 6-6zM232 122h12q6 0 6 6v40q0 6-6 6h-12zM300 38h30v138h-30z"/>
    <path class="vo" d="M116 129v38"/><path class="om" stroke-width="4" d="M84 148h32"/>
    ${cota(84, 74, 134, 74, '50 cm', 109, 66)}${cota(116, 200, 160, 200, '25 cm', 138, 213)}<path class="l3" d="M116 170v32M160 150v52"/>
    ${cota(276, 17, 276, 32, '', 0, 0)}<text x="276" y="50" text-anchor="middle">13 cm</text>`, 'Habitaclul văzut de sus, cu zonele airbagurilor desenate la scară: 13 cm la uși, 25 cm la volan, 50 cm la pasager')}
    <p class="fgn">Desen la scară, cu mașina văzută de sus și botul în stânga.</p>`,

  electric: () => `${svg(346, 176, `<path class="l" d="M4 150h338"/>${masina(`<path class="hv" d="M106 114h128v11H106z"/><path class="hvc" d="M234 118c14 0 8-16 26-16M106 119C92 119 96 96 60 96 44 96 42 92 38 92"/><rect class="hv" x="258" y="93" width="26" height="15" rx="2"/><circle class="hv" cx="37" cy="91" r="5"/><rect class="b12" x="290" y="96" width="16" height="11" rx="1"/><path class="hvc" stroke-dasharray="3 3" d="M284 100h6"/>`)}
    ${nr(1, 170, 106)}${nr(2, 238, 100)}${nr(3, 271, 80)}${nr(4, 306, 82)}${nr(5, 40, 70)}`, 'Mașină electrică din profil: bateria în podea, cablurile portocalii, motorul, bateria de 12 V și priza de încărcare')}
    <ol class="fgl"><li>Bateria de înaltă tensiune, în toată podeaua</li><li>Cabluri portocalii, pe sub mașină</li><li>Motor și invertor</li><li>Bateria de 12 V; la unele modele este în portbagaj</li><li>Priza de încărcare</li></ol>`,

  taieturi: () => `${svg(346, 176, `<path class="l" d="M4 150h338"/>${masina(`<path class="ca3" d="M112 150h34v-6h-7v-6h-7v-6h-7v-6h-13z"/><g class="tai"><path d="M212 58l-14 16M126 62h14M126 74h14M66 62l16 10M232 108l-16 6M126 116h14"/></g>`)}
    <text class="tl" x="226" y="62">A</text><text class="tl" x="133" y="44" text-anchor="middle">B</text><text class="tl" x="38" y="56">C</text>${nr(1, 184, 74)}${nr(2, 112, 68)}${nr(3, 92, 74)}${nr(4, 200, 112)}${nr(5, 154, 112)}`, 'Mașină din profil cu locurile de tăiere pe stâlpii A, B și C')}
    <ol class="fgl"><li>Stâlpul A, cât mai jos, după parbriz</li><li>Stâlpul B sus, sub retractorul centurii</li><li>Stâlpul C, deasupra buteliei de airbag</li><li>Tăietura de detensionare pentru bord</li><li>Baza stâlpului B, când deschizi toată laterala</li></ol>`,

  dea: () => serie([
    pas('', svg(170, 170, `<path class="pl" d="M66 6v18C66 38 34 36 22 50 12 62 12 96 14 130l14 4 6-52v84h102V82l6 52 14-4c2-34 2-68-8-80-12-14-44-12-44-26V6z"/><path class="l3" d="M85 44v50M44 56q22-10 41-6 19-4 41 6M52 74q14 12 30 6M118 74q-14 12-30 6"/><rect class="pad" x="46" y="52" width="30" height="22" rx="4" transform="rotate(-18 61 63)"/><rect class="pad" x="112" y="96" width="22" height="32" rx="4" transform="rotate(12 123 112)"/>`, 'Piept de adult: o padelă sub clavicula dreaptă, una sub axila stângă'), 'De la 25 kg', 'Sub clavicula dreaptă, lângă stern; și pe stânga, sub axilă.'),
    pas('', svg(230, 170, `<path class="pl" d="M46 12v12C46 34 24 34 16 44c-6 8-6 34-6 60l10 3 4-38v84h64V69l4 38 10-3c0-26 0-52-6-60-8-10-30-10-30-20V12z"/><rect class="pad" x="42" y="58" width="22" height="30" rx="4"/><path class="pl" d="M164 12v12c0 10-22 10-30 20-6 8-6 34-6 60l10 3 4-38v84h64V69l4 38 10-3c0-26 0-52-6-60-8-10-30-10-30-20V12z"/><path class="l3" d="M174 40v100M154 56q8 10 6 26M194 56q-8 10-6 26"/><rect class="pad" x="163" y="58" width="22" height="30" rx="4"/><text x="56" y="166" text-anchor="middle">față</text><text x="174" y="166" text-anchor="middle">spate</text>`, 'Copil: o padelă pe piept, puțin la stânga, și una pe spate, între omoplați'), 'Sub 25 kg', 'Una pe piept, puțin la stânga; una pe spate, între omoplați.'),
  ], 'fgs--2'),

  garou: () => `${svg(360, 150, `<path class="pl" d="M0 34C60 26 110 34 150 40c16-8 34-8 48 2 40 2 86 4 122 14 10-4 20-12 26-10 8 3 4 14 2 24l-6 38c-1 6-8 6-10 0l-6-14c-40 6-88 8-128 4-16 10-36 8-50-2C108 104 60 114 0 112z"/><path class="l3" d="M160 56q14-8 28 2M162 92q12 8 26-2"/>
    <path class="ga" d="M78 26h20l-2 90H76z"/><rect class="ga2" x="66" y="60" width="44" height="7" rx="3" transform="rotate(-24 88 64)"/><path class="ran" d="M128 62q12-8 24 0 4 8-6 12-16 4-18-12z"/><path class="pic" d="M138 76q-4 10 0 14 4-4 0-14z"/>
    ${cota(98, 134, 128, 134, '5–7 cm', 113, 150)}<path class="l3" d="M98 110v26M128 74v62"/><path class="lb" d="M166 52l24 40M190 52l-24 40"/><text x="206" y="26" text-anchor="start">nu pe articulație</text><path class="l3" d="M204 24l-18 22"/>`, 'Picior cu garoul strâns la 5–7 cm deasupra plăgii, nu pe genunchi')}`,
};
// aceeași cameră, în fiecare moment al incendiului (folosită la curba incendiului)
const jar = '<path class="ja" d="M44 128c-2-8 4-12 8-10 2-6 10-6 12 0 6-2 10 4 8 10z"/>';
const SCENE = {
  inceput: () => camera(`<path class="fu1" d="M18 22h160v6q-20 4-40 1t-40 1-40-1-40 1z"/>${fotoliu}${masa}${foc(62, 98, 24)}${sag(202, 122, 150, 122, 'ap1')}`),
  crestere: () => camera(`<path class="fu1" d="M18 22h160v24q-20 6-40 1t-40 2-40-1-40 1z"/>${fotoliu}${masa}${foc(62, 98, 48)}${sag(202, 122, 150, 122, 'ap1')}`),
  rollover: () => camera(`<path class="fu2" d="M18 22h160v50q-20 7-40 1t-40 3-40-3-40 2z"/>${fotoliu}${masa}${foc(62, 98, 58)}<path class="fo" d="M70 40c14-12 26-6 36-10-4 6-2 8 6 8 12-8 24-4 38-10-6 8-2 10 8 12-20 8-34 2-48 6s-28 2-40-6z"/>${sag(96, 78, 96, 98, 'ra')}${sag(126, 78, 126, 96, 'ra')}${sag(154, 78, 154, 98, 'ra')}`),
  flashover: () => camera(`<path class="fu3" d="M18 22h160v106H18z"/>${fotoliu}${masa}${foc(40, 128, 74)}${foc(76, 128, 92)}${foc(112, 128, 80)}${foc(146, 128, 90)}<path class="fo" d="M176 30c10 4 22 2 30-8-1 12 2 18-6 24 6 0 8 4 8 8-10-2-20 2-32-2z"/>`),
  regresie: () => camera(`<path class="fu1" d="M18 22h160v46q-24 8-60 1t-60 3-40-2z"/><path class="mob" d="M36 128l4-16 6 4 4-10 8 14 10-4 6 12zM108 128l10-8 12 4 14-6 8 10z"/>${jar}${foc(126, 124, 14)}`),
  sufocat: () => camera(`<path class="fu3" d="M18 22h160v106H18z"/>${fotoliu}${masa}${jar}<path class="fv" d="M188 52c8-2 6-10 14-10M188 66c6 0 6-6 12-6"/>${sag(204, 120, 190, 120, 'ap1', 6)}`, 'inchisa'),
  inchis: () => camera(`<path class="fu2" d="M18 22h160v44q-20 6-40 1t-40 2-40-1-40 1z"/>${fotoliu}${masa}${foc(62, 98, 34)}`, 'inchisa'),
  explozie: () => camera(`<path class="fo" d="M18 26c30 10 40-2 66 6s50-8 94 4c12 0 20-14 30-12-6 10 2 18 2 26-8-2-8 6 0 12-10 0-6 12 0 20-12-4-12 10-2 20-14-2-10 14-2 24-14-4-20 2-28 2H18z"/><path class="fo2" d="M18 60c30 14 60-8 92 6s46 0 80 6c-8 8-2 14 0 20-20 4-14 14-6 24-24-6-40 6-70 2s-56 8-96 6z"/>`),
};
export const scena = n => raw(svg(210, 146, SCENE[n](), 'Camera văzută din profil'));
export const FIG = Object.keys(F);
export const fig = n => (F[n] ? raw(`<figure class="fig fig--${n}">${F[n]()}</figure>`) : '');
