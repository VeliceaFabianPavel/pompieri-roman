// Baza de substanțe: ADR 2023 (denumiri, clase, număr de pericol) și ERG 2024 (ghiduri, distanțe).
import { html, raw, plain } from './dom.js';

let P;
export const load = () => (P ||= Promise.all(['data/adr.json', 'data/erg_guides.json'].map(u => fetch(u).then(r => { if (!r.ok) throw new Error(u); return r.json(); }))).then(([A, G]) => {
  const rows = A.map(([un, ro, en, cls, v, guide, dist, gaze, syn, flag]) => {
    const n = String(un).padStart(4, '0'), hin = [...new Set(v.map(x => x[5]).filter(Boolean))];
    return { un: n, ro, en, cls, v: v.map(([cod, gr, et, cat, tun, h]) => ({ cod, gr, et: et ? et.split('+') : [], cat, tun, hin: h })), hin, g: String(guide), dist: dist || null, gaze: gaze || null, flag, a: plain(ro.join(' ')), b: plain(syn + ' ' + en.join(' ')) };
  });
  const by = new Map(rows.map(r => [r.un, r]));
  return { rows, by, G };
}).catch(e => { P = null; throw e; }));

export function find(db, q, max = 40) {
  const t = plain(q); if (!t) return [];
  const num = t.replace(/^(un|onu|nr|numar)\s*/, '');
  // placa întreagă, „33 1203”, sau numai numărul de sus, „cod 33”, „X423”
  const doua = num.match(/^x?\d{2,3} (\d{4})$/); if (doua && db.by.has(doua[1])) return [db.by.get(doua[1])];
  const cod = t.match(/^(?:cod|kemler|pericol) (x?\d{2,3})$/) || t.match(/^(x\d{2,3})$/); if (cod) return cuNumar(db, cod[1].toUpperCase()).slice(0, max);
  if (/^\d{1,4}$/.test(num)) { const ex = db.by.get(num.padStart(4, '0')); const pre = db.rows.filter(r => r.un.startsWith(num) && r !== ex); return [...(num.length > 3 && ex ? [ex] : []), ...pre].slice(0, max); }
  // întâi cuvintele întregi, apoi alte forme („baterie”, „baterii”); numai dacă nu iese nimic, fără ultimele două litere
  const w = t.split(' '), l = new Set(cuvinte(db, w, 0)); cuvinte(db, w, 1).forEach(r => l.add(r)); return (l.size ? [...l] : cuvinte(db, w, 2)).slice(0, max);
}
// substanțele cu numărul de pericol dat, cele obișnuite primele
export const cuNumar = (db, h) => db.rows.filter(r => r.hin.includes(h)).sort((a, b) => COMMON.has(b.un) - COMMON.has(a.un));
function cuvinte(db, w, taie) {
  const out = [];
  for (const r of db.rows) {
    let s = 0;
    for (const x of w) {
      let y = x, i = r.a.indexOf(y), j = r.b.indexOf(y);
      if (taie && i < 0 && j < 0) { y = x.replace(/(ului|ilor|elor|ul|le)$/, ''); if (y.length > 2) { i = r.a.indexOf(y); j = r.b.indexOf(y); } }
      for (let cut = 1; cut <= taie && i < 0 && j < 0 && x.length - cut > 4 && (taie > 1 || /[aeiu]$/.test(x)); cut++) { y = x.slice(0, -cut); i = r.a.indexOf(y); j = r.b.indexOf(y); }
      if (i < 0 && j < 0) { s = -1; break; }
      const word = (h, k) => k >= 0 && (k === 0 || h[k - 1] === ' '), whole = (h, k) => word(h, k) && (k + y.length === h.length || h[k + y.length] === ' ');
      s += (i === 0 ? 40 : whole(r.a, i) ? 24 : word(r.a, i) ? 14 : i >= 0 ? 3 : 0) + (whole(r.b, j) ? 22 : word(r.b, j) ? 10 : j >= 0 ? 2 : 0);
    }
    if (s >= 0) out.push([s - Math.min(20, r.a.length / 12) - (r.flag === 3 ? 30 : 0) + (COMMON.has(r.un) ? 12 : 0), r]);
  }
  return out.sort((a, b) => b[0] - a[0]).map(x => x[1]);
}
export const COMMON = new Set('1202 1203 1965 1978 1971 1972 1005 1017 1789 1830 1824 1791 3257 1942 2067 1073 1977 1013 2187 1049 1170 1230 1263 1866 3082 3077 3480 3481 1950 2794 1001 1223 1267 1268 1428 1402 2031 2015 1748'.split(' '));

export const numele = r => r.ro[0] || r.en[0] || 'UN ' + r.un;
export const hinOf = r => r.hin[0] || '';
export const apaRea = r => r.hin.some(h => h.startsWith('X')) || Boolean(r.gaze) || r.v.some(v => v.et.includes('4.3'));

// distanțele din ghid, scoase din textul verificat
export function ghidDist(db, g) {
  const b = db.G.g[g]?.b.find(x => x[0] === 'e'); if (!b) return {};
  const S = k => (b[1].find(x => x[0] === k)?.[1] || []).map(i => db.G.s[i]);
  const n = s => +(s?.match(/(\d+) m/)?.[1] || 0), im = S('Imediat')[0] || '', mare = S('Scurgere mare')[0] || '', foc = S('La incendiu')[0] || '';
  const two = im.match(/(\d+) m pentru lichide.*?(\d+) m pentru solide/);
  return { izo: two ? +two[1] : n(im), solid: two ? +two[2] : 0, mare: n(mare), vant: /vânt/.test(mare), foc: n(foc), evac: /evacuează, inclusiv/.test(foc) };
}

// Tabelul 3 din ERG: scurgeri mari, după recipient și vânt [izolare m, zi slab/moderat/puternic km, noapte ...]
export const REC = { vagon: 'Vagon-cisternă', auto: 'Cisternă auto', agri: 'Cisternă agricolă', tone: 'Mai multe butelii de o tonă', una: 'Butelii mici sau una de o tonă', mici: 'Mai multe butelii mici' };
const HCL = { vagon: [500, 3.7, 2, 1.7, 9.7, 3.3, 2.2], auto: [200, 1.5, .8, .6, 3.7, 1.5, .8], tone: [30, .4, .2, .1, 1, .3, .1], una: [30, .3, .2, .1, .9, .3, .2] };
export const T3 = {
  1005: { vagon: [300, 1.6, 1.2, 1, 4.1, 2.1, 1.3], auto: [150, .8, .5, .4, 1.8, .7, .6], agri: [60, .5, .3, .3, 1.4, .3, .3], mici: [30, .3, .2, .1, .7, .3, .2] },
  1017: { vagon: [1000, 9.6, 6.3, 5.1, 11.1, 8.9, 6.5], auto: [600, 5.6, 3.3, 2.5, 6.4, 4.7, 3.8], tone: [300, 1.9, 1.3, 1, 3.5, 2.3, 1.3], una: [150, 1.3, .7, .5, 2.4, 1.2, .6] },
  1040: { vagon: [200, 1.5, .8, .7, 3, 1.4, .8], auto: [100, .9, .5, .4, 2, .7, .4], una: [30, .4, .2, .1, .8, .3, .2] },
  1050: HCL, 2186: HCL,
  1052: { vagon: [500, 3.4, 2.1, 1.8, 6.4, 3, 1.9], auto: [200, 2, 1, .9, 3.6, 1.5, .9], una: [100, .8, .4, .3, 1.7, .5, .3] },
  1079: { vagon: [1000, 11.1, 11.1, 6.9, 11.1, 11.1, 9.6], auto: [1000, 11.1, 6, 5, 11.1, 7.9, 6], tone: [500, 5.2, 2.2, 1.7, 7.4, 4, 2.7], una: [200, 3.1, 1.5, 1.1, 5.6, 2.4, 1.5] },
};
export const VANT = [['Slab', 'sub 10 km/h: îl simți pe față, foșnesc frunzele'], ['Moderat', '10–20 km/h: ridică praf și hârtii, mișcă ramurile mici'], ['Puternic', 'peste 20 km/h: se mișcă ramurile groase']];
export const eNoapte = (d = new Date()) => { const h = d.getHours(), m = d.getMonth(), lung = [8, 7.3, 6.5, 6.5, 5.7, 5.4, 5.7, 6.3, 7, 7.6, 7.3, 7.8][m], scurt = [17, 17.8, 18.5, 20.1, 20.8, 21.2, 21, 20.3, 19.3, 18.3, 16.7, 16.5][m], x = h + d.getMinutes() / 60; return x < lung || x > scurt; };

const HIN = {
  20: 'gaz care îți ia aerul', 22: 'gaz lichefiat răcit, îți ia aerul', 223: 'gaz lichefiat răcit, inflamabil', 225: 'gaz lichefiat răcit, întreține arderea', 23: 'gaz inflamabil', 238: 'gaz inflamabil și coroziv', 239: 'gaz inflamabil, poate reacționa violent singur', 25: 'gaz care întreține arderea', 26: 'gaz toxic', 263: 'gaz toxic și inflamabil', 265: 'gaz toxic, întreține arderea', 268: 'gaz toxic și coroziv', 28: 'gaz coroziv',
  30: 'lichid inflamabil sau care se autoîncălzește', 323: 'lichid inflamabil, cu apa dă gaze inflamabile', 33: 'lichid foarte inflamabil', 333: 'lichid care se aprinde singur în aer', 336: 'lichid foarte inflamabil și toxic', 338: 'lichid foarte inflamabil și coroziv', 339: 'lichid foarte inflamabil, poate reacționa violent singur', 36: 'lichid inflamabil și toxic', 362: 'lichid inflamabil și toxic, cu apa dă gaze inflamabile', 368: 'lichid inflamabil, toxic și coroziv', 38: 'lichid inflamabil și coroziv', 382: 'lichid inflamabil și coroziv, cu apa dă gaze inflamabile', 39: 'lichid inflamabil, poate reacționa violent singur',
  40: 'solid inflamabil, autoreactiv sau care se autoîncălzește', 423: 'solid care, cu apa, dă gaze inflamabile', 43: 'solid care se aprinde singur în aer', 432: 'solid care se aprinde singur și dă gaze inflamabile cu apa', 44: 'solid inflamabil, transportat topit', 446: 'solid inflamabil și toxic, transportat topit', 46: 'solid inflamabil sau care se autoîncălzește, toxic', 462: 'solid toxic, cu apa dă gaze inflamabile', 48: 'solid inflamabil sau care se autoîncălzește, coroziv', 482: 'solid coroziv, cu apa dă gaze',
  50: 'oxidant, întreține arderea', 539: 'peroxid organic inflamabil', 55: 'oxidant puternic', 558: 'oxidant puternic și coroziv', 559: 'oxidant puternic, poate reacționa violent singur', 56: 'oxidant și toxic', 568: 'oxidant, toxic și coroziv', 58: 'oxidant și coroziv', 59: 'oxidant, poate reacționa violent singur',
  60: 'toxic', 606: 'infecțios', 623: 'lichid toxic, cu apa dă gaze inflamabile', 63: 'toxic și inflamabil', 638: 'toxic, inflamabil și coroziv', 639: 'toxic și inflamabil, poate reacționa violent singur', 64: 'solid toxic, inflamabil sau care se autoîncălzește', 642: 'solid toxic, cu apa dă gaze inflamabile', 65: 'toxic și oxidant', 66: 'foarte toxic', 663: 'foarte toxic și inflamabil', 664: 'solid foarte toxic, inflamabil sau care se autoîncălzește', 665: 'foarte toxic și oxidant', 668: 'foarte toxic și coroziv', 669: 'foarte toxic, poate reacționa violent singur', 68: 'toxic și coroziv', 69: 'toxic, poate reacționa violent singur',
  70: 'radioactiv', 768: 'radioactiv, toxic și coroziv',
  80: 'coroziv', 823: 'lichid coroziv, cu apa dă gaze inflamabile', 83: 'coroziv și inflamabil', 836: 'coroziv, inflamabil și toxic', 839: 'coroziv și inflamabil, poate reacționa violent singur', 84: 'solid coroziv, inflamabil sau care se autoîncălzește', 842: 'solid coroziv, cu apa dă gaze inflamabile', 85: 'coroziv și oxidant', 856: 'coroziv, oxidant și toxic', 86: 'coroziv și toxic', 88: 'foarte coroziv', 883: 'foarte coroziv și inflamabil', 884: 'solid foarte coroziv, inflamabil sau care se autoîncălzește', 885: 'foarte coroziv și oxidant', 886: 'foarte coroziv și toxic', 89: 'coroziv, poate reacționa violent singur',
  90: 'periculos pentru mediu sau cu pericole diverse', 99: 'transportat la temperatură ridicată',
};
export const kemler = h => { if (!h) return ''; if (/^1/.test(h)) return 'exploziv: numărul este codul de clasificare'; const x = h.startsWith('X'), t = HIN[h.replace('X', '')] || ''; return x ? (t ? t.replace(/, cu apa dă gaze( inflamabile)?/, '').replace(/ și dă gaze inflamabile cu apa/, '') + '; ' : '') + 'reacționează periculos cu apa' : t; };
export const CIFRE = [['2', 'Gaz eliberat sub presiune sau prin reacție'], ['3', 'Lichid inflamabil, vapori sau gaze inflamabile'], ['4', 'Solid inflamabil sau care se autoîncălzește'], ['5', 'Oxidant: întreține arderea'], ['6', 'Toxic sau cu risc de infecție'], ['7', 'Radioactiv'], ['8', 'Coroziv'], ['9', 'Poate reacționa violent singur']];

export const CLS = { 1: 'Explozivi', 2: 'Gaze', 3: 'Lichide inflamabile', '4.1': 'Solide inflamabile, autoreactive', '4.2': 'Substanțe care se aprind singure', '4.3': 'Substanțe care, cu apa, dau gaze inflamabile', '5.1': 'Oxidanți', '5.2': 'Peroxizi organici', '6.1': 'Substanțe toxice', '6.2': 'Substanțe infecțioase', 7: 'Materiale radioactive', 8: 'Substanțe corozive', 9: 'Alte substanțe periculoase' };
export const ETI = { 1: 'Exploziv', 1.4: 'Exploziv, pericol redus', 1.5: 'Exploziv puțin sensibil', 1.6: 'Exploziv extrem de puțin sensibil', 2.1: 'Gaz inflamabil', 2.2: 'Gaz neinflamabil, netoxic', 2.3: 'Gaz toxic', 3: 'Lichid inflamabil', 4.1: 'Solid inflamabil', 4.2: 'Se aprinde singur', 4.3: 'Cu apa dă gaze inflamabile', 5.1: 'Oxidant', 5.2: 'Peroxid organic', 6.1: 'Toxic', 6.2: 'Infecțios', '7X': 'Radioactiv', '7E': 'Material fisionabil', 8: 'Coroziv', 9: 'Pericole diverse', '9A': 'Baterii cu litiu' };

// etichetele de pericol (romburi), desenate după modelele din ADR 5.2.2.2
const FLAME = c => `<path fill="${c}" d="M50 14c2 8-7 12-10 20-3 8 0 14 4 17-1-5 1-8 4-11 0 6 4 8 7 12 1-3 1-5 0-8 5 5 6 10 4 15-2 6-7 9-11 9-9 0-16-6-16-15 0-13 14-19 18-39z" transform="translate(2 -1) scale(.96)"/>`;
const SKULL = '<g fill="#111"><path d="M50 18c-9 0-15 6-15 14 0 5 3 8 6 10v5h18v-5c3-2 6-5 6-10 0-8-6-14-15-14z"/><path d="M30 46l36 15M70 46L34 61" stroke="#111" stroke-width="4.5" stroke-linecap="round"/><g fill="#fff"><circle cx="44" cy="33" r="3.6"/><circle cx="56" cy="33" r="3.6"/><path d="M50 37l2.4 4.5h-4.8z"/></g></g>';
const STRIPES = (y0, y1, c) => [0, 1, 2, 3, 4, 5, 6].map(i => { const x = 14 + i * 12, d = Math.abs(x - 50), a = Math.max(y0, d + 3), b = Math.min(y1, 97 - d); return b > a ? `<path d="M${x - 3} ${a + 1.5}H${x + 3}V${b - 1.5}H${x - 3}z" fill="${c}"/>` : ''; }).join('');
const E = {
  bomb: '<g fill="#111"><path d="M50 22l3 8 6-6-1 9 8-3-5 7 9 1-8 4 6 5-9-1 2 8-7-5-4 8-4-8-7 5 2-8-9 1 6-5-8-4 9-1-5-7 8 3-1-9 6 6z"/><circle cx="33" cy="56" r="3"/><circle cx="68" cy="57" r="2.5"/><circle cx="44" cy="62" r="2.2"/></g>',
  tub: c => `<path fill="${c}" d="M43 24c0-3 3-5 7-5s7 2 7 5v28c0 3-14 3-14 0zM46 14h8v3.5h-8z"/>`,
  oxi: '<path fill="#111" d="M50 15c1 6-6 9-7 15-1 4 1 7 3 9 0-3 1-5 3-7 0 4 3 5 4 8 1-2 1-4 0-6 4 4 5 8 2 12h-10c-5-2-8-6-8-11 0-9 11-11 13-20z"/><circle cx="50" cy="50" r="9.5" fill="none" stroke="#111" stroke-width="4"/><path d="M34 63h32" stroke="#111" stroke-width="3.5"/>',
  bio: '<g fill="none" stroke="#111" stroke-width="4"><circle cx="50" cy="29" r="8"/><circle cx="41" cy="44" r="8"/><circle cx="59" cy="44" r="8"/></g><circle cx="50" cy="39" r="4" fill="#111"/>',
  rad: '<g fill="#111"><circle cx="50" cy="36" r="3.6"/><path d="M50 36m-6.5 0a6.5 6.5 0 0 1 3.25-5.63L38.5 16A23 23 0 0 0 27 36zM53.25 30.37A6.5 6.5 0 0 1 56.5 36H73a23 23 0 0 0-11.5-20zM46.75 41.63a6.5 6.5 0 0 0 6.5 0L61.5 56a23 23 0 0 1-23 0z"/></g>',
  cor: '<g fill="#111"><path d="M28 24l15-6 1.5 3.5-15 6zM72 24l-15-6-1.5 3.5 15 6z"/><path d="M29 30v7M33 28.5v10M71 30v7M67 28.5v10" stroke="#111" stroke-width="2.2"/><path d="M22 43h20v4H22zM58 43c6-3 12-2 20 0l-2 5c-6 1-12 1-18-1z"/></g>',
  bat: '<g fill="#111"><path d="M30 60h12v11H30zM44 60h12v11H44zM58 60h12v11H58zM33 57h6v3h-6zM47 57h6v3h-6zM61 57h6v3h-6z"/></g><path d="M50 55l-3 6h3l-2 6 6-8h-3l2-4z" fill="#fff"/>',
};
const SH = { 1: ['#f5820b', E.bomb, '1'], 1.4: ['#f5820b', '<text x="50" y="50" font-size="30" text-anchor="middle" font-weight="800">1.4</text>', '1'], 1.5: ['#f5820b', '<text x="50" y="50" font-size="30" text-anchor="middle" font-weight="800">1.5</text>', '1'], 1.6: ['#f5820b', '<text x="50" y="50" font-size="30" text-anchor="middle" font-weight="800">1.6</text>', '1'],
  2.1: ['#e2231a', FLAME('#111'), '2'], 2.2: ['#0a9a4a', E.tub('#111'), '2'], 2.3: ['#fff', SKULL, '2'], 3: ['#e2231a', FLAME('#111'), '3'], 4.1: ['#fff', STRIPES(0, 100, '#e2231a') + FLAME('#111'), '4'], 4.2: ['#fff', '<path d="M3 50h94L50 97z" fill="#e2231a"/>' + FLAME('#111'), '4'], 4.3: ['#1f6fc4', FLAME('#111'), '4'],
  5.1: ['#ffd400', E.oxi, '5.1'], 5.2: ['#e2231a', '<path d="M3 50h94L50 97z" fill="#ffd400"/>' + FLAME('#111'), '5.2'], 6.1: ['#fff', SKULL, '6'], 6.2: ['#fff', E.bio, '6'], '7X': ['#fff', '<path d="M3 50h94L50 3z" fill="#ffd400"/>' + E.rad, '7'], '7E': ['#fff', '<text x="50" y="48" font-size="15" text-anchor="middle" font-weight="800">FISSILE</text>', '7'],
  8: ['#fff', '<path d="M3 50h94L50 97z" fill="#111"/>' + E.cor, '8', '#fff'], 9: ['#fff', STRIPES(0, 50, '#111'), '9'], '9A': ['#fff', STRIPES(0, 50, '#111') + E.bat, '9'] };
export const romb = (c, w = 56) => { const s = SH[c]; if (!s) return ''; return raw(`<svg class="romb" viewBox="0 0 100 100" width="${w}" height="${w}" role="img" aria-label="Eticheta ${c.replace('X', '').replace('E', '')}: ${ETI[c]}"><path d="M50 1.5L98.5 50 50 98.5 1.5 50z" fill="${s[0]}" stroke="#111" stroke-width="1.5"/>${s[1]}<path d="M50 6L94 50 50 94 6 50z" fill="none" stroke="${s[3] && c === '8' ? '#888' : '#111'}" stroke-width="1.2"/><text x="50" y="${c === '9A' ? 88 : 85}" font-size="16" font-weight="800" text-anchor="middle" fill="${s[3] || '#111'}"${/^9/.test(c) ? ' text-decoration="underline"' : ''} style="font-family:var(--cond)">${s[2]}</text></svg>`); };

export const placa = (hin, un, cls = '') => html`<span class="placa ${cls}" role="img" aria-label="Placă portocalie: ${hin || 'fără număr de pericol'} sus, ${un} jos"><b>${hin || '–'}</b><b>${un}</b></span>`;
export const placaInput = (id = 'pl', v = '') => html`<span class="placa placa--in"><b data-hin aria-hidden="true">${v ? '' : '··'}</b><b><input id="${id}" inputmode="numeric" pattern="[0-9]*" maxlength="4" placeholder="1203" value="${v}" autocomplete="off" aria-label="Numărul ONU, cele patru cifre de jos"></b></span>`;
