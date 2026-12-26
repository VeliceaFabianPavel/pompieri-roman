import { html, put, $, icon, on } from '../lib/dom.js';
import { ora, data, cate } from '../lib/fmt.js';
import { askText, ask, share, toast } from '../lib/ui.js';
import { jurnale, curent, log, update, inchide, sterge, caText, FEL } from '../lib/jurnal.js';
const MOM = ['Alertare', 'Plecare din unitate', 'Sosire la fața locului', 'Dispozitiv preliminar', 'Recunoaștere făcută', 'Ordin de intervenție', 'Prima țeavă în lucru', 'Victimă găsită', 'Victimă evacuată', 'Incendiu localizat', 'Incendiu lichidat', 'Cerere de sprijin', 'Predare la ambulanță', 'Retragere'];

export default function (el, ctx) {
  let id = ctx.sub || curent()?.id;
  const draw = () => {
    const all = jurnale(), j = all.find(x => x.id === id) || null, alte = all.filter(x => x !== j);
    put(el, html`<header class="band band--slim"><div><h1>${j ? j.titlu || 'Intervenția de acum' : 'Jurnalul intervenției'}</h1><p>${j ? html`${data(j.start)}${j.loc ? `, ${j.loc}` : ''}` : 'Pornește singur când notezi ceva din orice unealtă.'}</p></div></header><div class="wrap wrap--read">
      ${(!j || !j.end) && html`<section class="sheet noprint"><h2>Notează acum</h2><div class="seg">${MOM.filter(m => /Victimă|Cerere/.test(m) || !j?.ev.some(e => e.x === m + '.')).slice(0, 9).map(m => html`<button type="button" data-m="${m}">${m}</button>`)}</div><form class="scrie"><input class="inp" name="x" placeholder="Sau scrie un mesaj" autocomplete="off" aria-label="Mesaj"><button class="btn">Adaugă</button></form></section>`}
      ${j && html`<section class="sheet"><div class="head"><h2>${cate(j.ev.length, 'Un eveniment', 'evenimente')}</h2><button type="button" class="textbtn noprint" data-ed>${icon('pencil')}Titlu și loc</button></div><ol class="crono">${[...j.ev].map((e, i) => [e, i]).sort((a, b) => b[0].t - a[0].t).map(([e, i]) => html`<li><time>${ora(e.t)}</time><span class="crono__i">${icon((FEL[e.k] || FEL.nota)[1])}</span><p>${e.x}</p><button type="button" class="iconbtn noprint" data-x="${i}" aria-label="Șterge evenimentul de la ${ora(e.t)}">${icon('x')}</button></li>`)}</ol>
        <div class="btnrow btnrow--fill noprint"><button type="button" class="btn" data-sh>${icon('share')}Trimite</button><button type="button" class="btn btn--line" data-pr>${icon('printer')}Tipărește</button>${!j.end && html`<button type="button" class="btn btn--line" data-end>${icon('check')}Încheie intervenția</button>`}</div><button type="button" class="textbtn noprint" data-del style="color:var(--fire-t)">${icon('trash')}Șterge jurnalul</button></section>`}
      ${alte.length > 0 && html`<section class="noprint"><h2 class="mini">Alte intervenții</h2><ul class="rows">${alte.map(x => html`<li><a class="row" href="#/jurnal/${x.id}"><span class="row__t"><b>${x.titlu || 'Intervenție'}</b><span>${data(x.start)}, ${ora(x.start)}. ${cate(x.ev.length, 'Un eveniment', 'evenimente')}.</span></span>${icon('chevron-right')}</a></li>`)}</ul></section>`}</div>`);
  };
  const add = (k, t) => { const j = log(k, t); id = j.id; draw(); };
  on(el, 'click', '[data-m]', (e, b) => add('moment', b.dataset.m + '.'));
  on(el, 'submit', 'form', (e, f) => { e.preventDefault(); const v = f.x.value.trim(); if (v) { add('nota', v); $('.scrie input', el).focus(); } });
  on(el, 'click', '[data-x]', (e, b) => { const n = +b.dataset.x; let old; update(id, j => { [old] = j.ev.splice(n, 1); }); draw(); toast('Șters', ['Anulează', () => { update(id, j => j.ev.push(old)); draw(); }]); });
  on(el, 'click', '[data-ed]', async () => { const j = jurnale().find(x => x.id === id), t = await askText('Titlul intervenției', { label: 'Titlu', value: j.titlu, placeholder: 'Incendiu la casă, str. Ștefan cel Mare' }); if (t === null) return; const l = await askText('Locul', { label: 'Adresa sau coordonatele', value: j.loc || '' }); update(id, x => { x.titlu = t; if (l !== null) x.loc = l; }); draw(); });
  on(el, 'click', '[data-sh]', () => { const j = jurnale().find(x => x.id === id); share({ title: j.titlu || 'Jurnalul intervenției', text: caText(j) }); });
  on(el, 'click', '[data-pr]', () => print());
  on(el, 'click', '[data-end]', async () => { if (await ask('Închei intervenția?', 'Următoarea notă va deschide un jurnal nou. Pe acesta îl găsești mai jos în listă.', 'Încheie')) { inchide(id); id = undefined; draw(); toast('Intervenție încheiată'); } });
  on(el, 'click', '[data-del]', async () => { if (await ask('Ștergi jurnalul?', 'Nu îl mai poți recupera.', 'Șterge', { danger: true })) { sterge(id); id = curent()?.id; draw(); } });
  draw(); return { route: s => { id = s || curent()?.id; draw(); scrollTo(0, 0); } };
}
