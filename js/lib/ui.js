import { html, put, $, icon } from './dom.js';

export function toast(msg, act) {
  let box = $('.toasts'); if (!box) { box = document.createElement('div'); box.className = 'toasts'; box.setAttribute('role', 'status'); document.body.append(box); }
  // același mesaj nu se adună, iar pe ecran stau cel mult două
  for (const x of [...box.children]) if (x.dataset.t === msg) x.remove();
  while (box.children.length > 1) box.firstElementChild.remove();
  const t = document.createElement('div'); t.className = 'toast'; t.dataset.t = msg; put(t, html`<span>${msg}</span>${act && html`<button type="button">${act[0]}</button>`}`);
  if (act) $('button', t).onclick = () => { act[1](); t.remove(); };
  box.append(t); setTimeout(() => t.remove(), act ? 7000 : 3600);
}

// foaie peste pagină; întoarce { el, close }
export function sheet(title, body, { wide = false, onClose } = {}) {
  const d = document.createElement('dialog'); d.className = 'pop' + (wide ? ' pop--wide' : '');
  put(d, html`<div class="pop__h"><h2>${title}</h2><button type="button" class="iconbtn" data-x aria-label="Închide">${icon('x')}</button></div><div class="pop__b"></div>`);
  put($('.pop__b', d), body); document.body.append(d);
  const close = () => { if (d.open) d.close(); };
  d.addEventListener('close', () => { d.remove(); removeEventListener('hashchange', close); onClose?.(); });
  d.addEventListener('click', e => { if (e.target === d || e.target.closest('[data-x]')) close(); });
  addEventListener('hashchange', close); d.showModal();
  return { el: $('.pop__b', d), box: d, close };
}
export function ask(title, text, yes = 'Da', { danger = false } = {}) {
  return new Promise(ok => { let r = false; const s = sheet(title, html`<p>${text}</p><div class="btnrow btnrow--fill"><button type="button" class="btn btn--line" data-x>Renunță</button><button type="button" class="btn ${danger ? 'btn--fire' : ''}" data-yes>${yes}</button></div>`, { onClose: () => ok(r) }); $('[data-yes]', s.el).onclick = () => { r = true; s.close(); }; });
}
export function askText(title, { label, value = '', yes = 'Salvează', multi = false, placeholder = '' } = {}) {
  return new Promise(ok => {
    let r = null; const s = sheet(title, html`<form><label class="lab">${label}${multi ? html`<textarea class="inp" placeholder="${placeholder}">${value}</textarea>` : html`<input class="inp" value="${value}" placeholder="${placeholder}" autocomplete="off">`}</label><div class="btnrow btnrow--fill" style="margin-top:1rem"><button type="button" class="btn btn--line" data-x>Renunță</button><button class="btn">${yes}</button></div></form>`, { onClose: () => ok(r) });
    const i = $('.inp', s.el); i.focus(); i.select?.(); $('form', s.el).onsubmit = e => { e.preventDefault(); r = i.value.trim(); s.close(); };
  });
}

export async function share({ title, text, url, file }) {
  const d = { title, text, url }; if (file && navigator.canShare?.({ files: [file] })) d.files = [file];
  if (navigator.share) { try { await navigator.share(d); return true; } catch (e) { if (e.name === 'AbortError') return false; } }
  if (file) { save(file.name, file); toast('Fișierul a fost salvat pe dispozitiv.'); return true; }
  return copy([text, url].filter(Boolean).join('\n'));
}
export async function copy(t) { try { await navigator.clipboard.writeText(t); toast('Copiat'); return true; } catch { const a = document.createElement('textarea'); a.value = t; document.body.append(a); a.select(); const ok = document.execCommand('copy'); a.remove(); toast(ok ? 'Copiat' : 'Browserul nu permite copierea'); return ok; } }
export function save(name, data, type = 'text/plain') { const b = data instanceof Blob ? data : new Blob([data], { type }), a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); }
export const pick = (accept, multiple = false) => new Promise(ok => { const i = document.createElement('input'); i.type = 'file'; i.accept = accept; i.multiple = multiple; i.onchange = () => ok([...i.files]); i.oncancel = () => ok([]); i.click(); });

// ține ecranul aprins cât timp o unealtă numără
let lock = null, want = 0;
const grab = async () => { if (want && !lock && document.visibilityState === 'visible') { try { lock = await navigator.wakeLock?.request('screen'); lock?.addEventListener('release', () => { lock = null; }); } catch { lock = null; } } };
document.addEventListener('visibilitychange', grab);
export function awake() { want++; grab(); let done = false; return () => { if (done) return; done = true; want--; if (!want && lock) { lock.release(); lock = null; } }; }
export const tick = (fn, ms = 1000) => { fn(); const t = setInterval(fn, ms); return () => clearInterval(t); };
