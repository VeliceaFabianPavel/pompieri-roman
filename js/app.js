import { html, put, $, $$, icon, on } from './lib/dom.js';
import { store } from './lib/store.js';
import { PAGES, GROUPS, inGroup } from './pages.js';
import { bandaActiva } from './lib/activ.js';

const VIEWS = { '': 'acasa', interventie: 'grupa', invata: 'grupa', antrenament: 'grupa', cauta: 'cauta', setari: 'setari', despre: 'despre' };
const TABS = [['', 'Acasă', 'home'], ['interventie', 'Intervenție', 'urgent'], ['invata', 'De învățat', 'book-2'], ['antrenament', 'Antrenament', 'school'], ['cauta', 'Caută', 'search']];
const root = document.documentElement, main = $('#main');

/* ---------- aspect ---------- */
const dark = matchMedia('(prefers-color-scheme: dark)');
export function applyLook() {
  const t = store.get('tema', 'auto');
  root.dataset.theme = t === 'auto' ? (dark.matches ? 'noapte' : 'zi') : t;
  root.toggleAttribute('data-tabla', store.get('tabla', false));
  root.style.setProperty('--zoom', store.get('tabla', false) ? '' : store.get('litera', 1));
  if (store.get('tabla', false)) root.style.removeProperty('--zoom');
  $('meta[name=theme-color]').content = getComputedStyle(root).getPropertyValue('--sheet').trim();
  $$('[data-tabla-btn]').forEach(b => b.setAttribute('aria-pressed', store.get('tabla', false)));
}
dark.addEventListener('change', applyLook);

/* ---------- schelet ---------- */
const link = p => html`<li data-tone="${p.tone}"><a href="#/${p.id}">${icon(p.ic)}<span>${p.t}</span></a></li>`;
put($('#side'), html`<a class="side__brand" href="#/"><img class="logo" src="icons/icon.svg" alt="" width="36" height="36">Ghidul pompierului</a>
  <a class="side__find" href="#/cauta">${icon('search')}<span>Caută în tot ghidul</span><kbd>/</kbd></a>
  <nav aria-label="Meniu">${Object.entries(GROUPS).map(([g, v]) => html`<h2><a href="#/${g}">${v.t}</a></h2><ul>${inGroup(g).map(link)}</ul>`)}
  <h2>Site</h2><ul><li><a href="#/setari">${icon('settings')}<span>Setări și offline</span></a></li><li><a href="#/despre">${icon('info-circle')}<span>Despre și surse</span></a></li></ul></nav>`);
put($('#tabbar'), html`${TABS.map(([h, t, i]) => html`<a href="#/${h}">${icon(i)}<span>${t}</span></a>`)}`);

/* ---------- rute ---------- */
let cleanup = null, token = 0, lastHash = null;
const parse = () => { const [path, qs] = decodeURI(location.hash.replace(/^#\/?/, '')).split('?'); return { path: path.replace(/\/$/, ''), q: new URLSearchParams(qs || '') }; };
const findPage = path => PAGES.filter(p => path === p.id || path.startsWith(p.id + '/')).sort((a, b) => b.id.length - a.id.length)[0];
const scrolls = new Map();

async function route() {
  const { path, q } = parse(), page = findPage(path), first = path.split('/')[0], my = ++token;
  if (lastHash != null) scrolls.set(lastHash, scrollY);
  const back = history.state?.seen; history.replaceState({ seen: true }, ''); lastHash = location.hash;
  const file = page?.go || VIEWS[first];
  const same = main.dataset.view === (page?.id || first) && cleanup?.route;
  if (same) { cleanup.route(path.slice((page?.id || first).length + 1), q); mark(page, first); watchTitle(); return; }
  try { cleanup?.off?.(); } catch (e) { console.error(e); }
  cleanup = null; delete root.dataset.plin; $$('dialog[open]').forEach(d => d.close());
  main.className = 'main'; main.dataset.view = page?.id || first; delete main.dataset.tone; if (page) main.dataset.tone = page.tone;
  document.title = (page ? page.t + ' · ' : GROUPS[first] ? GROUPS[first].t + ' · ' : '') + 'Ghidul pompierului';
  $('#title').textContent = page?.ts || page?.t || GROUPS[first]?.t || { cauta: 'Caută', setari: 'Setări', despre: 'Despre și surse' }[first] || '';
  $('.top').classList.toggle('is-home', !path); $('#brand').hidden = Boolean(path); $('#title').hidden = !path; $('#back').hidden = !path;
  $('#back').href = '#/' + (page ? (path !== page.id ? page.id : page.g) : '');
  mark(page, first);
  if (!file) { put(main, html`<div class="wrap"><h1>Pagina asta nu există</h1><p>Poate s-a schimbat adresa. Caută ce îți trebuie sau pornește de la început.</p><div class="btnrow"><a class="btn" href="#/cauta">${icon('search')}Caută</a><a class="btn btn--line" href="#/">Acasă</a></div></div>`); return; }
  const wait = setTimeout(() => { if (my === token) put(main, html`<div class="load"><i></i><p>Se încarcă…</p></div>`); }, 180);
  try {
    const mod = await import(`./views/${file}.js`);
    clearTimeout(wait); if (my !== token) return;
    main.replaceChildren();
    const r = await mod.default(main, { path, sub: page ? path.slice(page.id.length + 1) : path.split('/').slice(1).join('/'), q, page, first });
    if (my !== token) { r?.off?.(); return; }
    cleanup = r || null;
    if (page) { const v = store.get('recent', []).filter(x => x !== page.id); store.set('recent', [page.id, ...v].slice(0, 6)); }
  } catch (e) {
    clearTimeout(wait); console.error(e); if (my !== token) return;
    put(main, html`<div class="wrap"><h1>Nu s-a putut deschide pagina</h1><p>${navigator.onLine ? 'Ceva nu a mers la încărcare.' : 'Ești fără internet, iar partea asta nu a fost descărcată pe dispozitiv.'} Încearcă din nou.</p><div class="btnrow"><button type="button" class="btn" data-again>${icon('refresh')}Încearcă din nou</button><a class="btn btn--line" href="#/">Acasă</a></div></div>`);
    $('[data-again]', main).onclick = () => location.reload();
  }
  watchTitle();
  const y = back ? scrolls.get(location.hash) || 0 : 0; scrollTo(0, y); requestAnimationFrame(() => { if (my === token && y) scrollTo(0, y); });
  if (document.activeElement === document.body || !document.activeElement) main.focus({ preventScroll: true });
}
// titlul din bara de sus apare abia după ce titlul paginii iese din ecran
let io;
function watchTitle() {
  io?.disconnect(); const h = $('h1', main), t = $('#title'); t.classList.toggle('is-off', Boolean(h));
  if (!h) return; io = new IntersectionObserver(([e]) => { if (h.isConnected) t.classList.toggle('is-off', e.isIntersecting); else if ($('h1', main)) watchTitle(); }, { rootMargin: '-56px 0px 0px' }); io.observe(h);
}
function mark(page, first) {
  $$('#side li a, #side h2 a').forEach(a => { const h = a.getAttribute('href').slice(2); a.toggleAttribute('aria-current', h === (page?.id || first) && h !== ''); if (a.hasAttribute('aria-current')) a.setAttribute('aria-current', 'page'); });
  $$('#tabbar a').forEach(a => { const h = a.getAttribute('href').slice(2), is = h === (page ? page.g : first); if (is) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
}
export const go = h => { location.hash = '#/' + h; };

addEventListener('hashchange', route);
on(document, 'click', 'a[href^="#/"]', (e, a) => { if (a.getAttribute('href') === location.hash || (a.getAttribute('href') === '#/' && !location.hash)) { e.preventDefault(); scrollTo({ top: 0, behavior: 'smooth' }); } });
$('.skip').onclick = e => { e.preventDefault(); main.focus(); };
$$('[data-tabla-btn]').forEach(b => { b.onclick = () => { store.set('tabla', !store.get('tabla', false)); applyLook(); }; });
addEventListener('keydown', e => {
  if (e.key === '/' && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName) && !e.ctrlKey && !e.metaKey) { e.preventDefault(); go('cauta'); }
  if (e.key === 'Escape' && root.hasAttribute('data-tabla') && !$('dialog[open]')) { store.set('tabla', false); applyLook(); }
});
addEventListener('gp:store', e => { if (['tema', 'litera', 'tabla'].includes(e.detail)) applyLook(); });

applyLook(); bandaActiva($('#run')); route();

if ('serviceWorker' in navigator && location.protocol === 'https:' || location.hostname === 'localhost') navigator.serviceWorker?.register('sw.js').catch(() => {});
addEventListener('beforeinstallprompt', e => { e.preventDefault(); window.gpInstall = e; dispatchEvent(new Event('gp:install')); });
