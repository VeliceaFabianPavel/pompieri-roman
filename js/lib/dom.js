// Ajutoare mici pentru DOM. Tot ce trece prin html`...` este scăpat automat.
const MAP = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
export const esc = v => String(v ?? '').replace(/[&<>"']/g, c => MAP[c]);
class Safe { constructor(s) { this.s = s; } toString() { return this.s; } }
export const raw = s => new Safe(String(s));
const part = v => (v == null || v === false || v === true ? '' : Array.isArray(v) ? v.map(part).join('') : v instanceof Safe ? v.s : esc(v));
export const html = (st, ...v) => new Safe(st.reduce((a, s, i) => a + part(v[i - 1]) + s));
export const put = (el, x) => { el.innerHTML = part(x); return el; };
export const $ = (s, r = document) => r.querySelector(s);
export const $$ = (s, r = document) => [...r.querySelectorAll(s)];
export const icon = (n, cls = '') => raw(`<svg class="ic ${cls}" aria-hidden="true"><use href="icons/sprite.svg#${n}"/></svg>`);

// ascultă evenimente delegate: on(el, 'click', '[data-x]', (e, țintă) => ...)
export function on(el, type, sel, fn, opt) {
  const f = e => { const t = e.target instanceof Element && e.target.closest(sel); if (t && el.contains(t)) fn(e, t); };
  el.addEventListener(type, f, opt);
  return () => el.removeEventListener(type, f, opt);
}

// text fără diacritice, pentru căutare
export const plain = s => String(s ?? '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();

// comenzi numerice mari, bune și cu mănuși
export function stepper({ id, label, value, min = 0, max = 9999, step = 1, unit = '', hint = '' }) {
  const ch = Math.max(String(max).length, String(value).length) + (step < 1 ? 1 : 0);
  return html`<div class="stp" data-stp="${id}" data-min="${min}" data-max="${max}" data-step="${step}">
    <label class="stp__l" for="f-${id}">${label}${hint && html`<span>${hint}</span>`}</label>
    <div class="stp__r" style="--ch:${ch}"><button type="button" data-d="-1" aria-label="Scade: ${label}">−</button><label><input id="f-${id}" inputmode="decimal" autocomplete="off" value="${String(value).replace('.', ',')}">${unit && html`<small>${unit}</small>`}</label><button type="button" data-d="1" aria-label="Crește: ${label}">+</button></div></div>`;
}
export function steppers(root, change) {
  const all = Object.fromEntries($$('[data-stp]', root).map(b => {
    const inp = $('input', b), min = +b.dataset.min, max = +b.dataset.max, step = +b.dataset.step, dec = (String(step).split('.')[1] || '').length;
    const clamp = v => Math.min(max, Math.max(min, v));
    const o = { v: parseFloat(inp.value.replace(',', '.')) || 0, set(v, quiet) { o.v = clamp(+(+v).toFixed(Math.max(dec, 2))); inp.value = String(+o.v.toFixed(Math.max(dec, 1))).replace('.', ','); if (!quiet) change?.(b.dataset.stp, o.v); } };
    inp.addEventListener('input', () => { const v = parseFloat(inp.value.replace(',', '.')); if (Number.isFinite(v) && v >= min && v <= max) { o.v = v; change?.(b.dataset.stp, v); } });
    inp.addEventListener('change', () => { const v = parseFloat(inp.value.replace(',', '.')); o.set(Number.isFinite(v) ? v : o.v); });
    inp.addEventListener('focus', () => inp.select());
    $$('[data-d]', b).forEach(k => {
      let t, n = 0;
      const go = () => { n++; const s = step * (n > 24 ? 10 : n > 10 ? 5 : 1); const v = o.v + k.dataset.d * s; o.set(Math.round(v / step) * step); };
      const stop = () => { clearTimeout(t); n = 0; };
      const rep = () => { go(); t = setTimeout(rep, n > 10 ? 70 : 130); };
      k.addEventListener('pointerdown', e => { if (e.button) return; e.preventDefault(); k.focus({ preventScroll: true }); go(); t = setTimeout(rep, 420); });
      ['pointerup', 'pointerleave', 'pointercancel'].forEach(ev => k.addEventListener(ev, stop));
      k.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); n = 0; } });
    });
    return [b.dataset.stp, o];
  }));
  return { get: id => all[id].v, set: (id, v, q) => all[id].set(v, q), vals: () => Object.fromEntries(Object.entries(all).map(([k, o]) => [k, o.v])) };
}

// grup de butoane din care alegi unul
export const seg = (name, opts, cur, cls = '') => html`<div class="seg ${cls}" role="group" data-seg="${name}">${opts.map(([v, t]) => html`<button type="button" data-v="${v}" aria-pressed="${String(v) === String(cur) ? 'true' : 'false'}">${t}</button>`)}</div>`;
export function segs(root, change) {
  return on(root, 'click', '[data-seg] > button', (e, b) => {
    const g = b.parentElement;
    [...g.children].forEach(x => x.setAttribute('aria-pressed', x === b));
    change(g.dataset.seg, b.dataset.v, b);
  });
}
