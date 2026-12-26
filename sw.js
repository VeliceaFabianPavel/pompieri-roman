// Păstrează site-ul pe dispozitiv. Lista de fișiere se generează cu: node unelte/versiune.mjs
const V = 'f7baf7ca5c';
const FILES = [/*FILES*/['css/app.css',1],['css/pagini.css',1],['data/adr.json',1],['data/erg_guides.json',1],['fonts/cond-ext.woff2',1],['fonts/cond-latin.woff2',1],['fonts/sans-ext.woff2',1],['fonts/sans-latin.woff2',1],['icons/icon-180.png',0],['icons/icon-192.png',0],['icons/icon-512.png',0],['icons/icon-mask-512.png',0],['icons/icon.svg',1],['icons/sprite.svg',1],['index.html',1],['js/app.js',1],['js/content/clase.js',0],['js/content/filme.js',0],['js/content/ghiduri.js',0],['js/content/intrebari.js',0],['js/lib/activ.js',1],['js/lib/adr.js',1],['js/lib/aer.js',1],['js/lib/cautare.js',1],['js/lib/desene.js',1],['js/lib/dom.js',1],['js/lib/figuri.js',1],['js/lib/fmt.js',1],['js/lib/jurnal.js',1],['js/lib/placa.js',1],['js/lib/pompier.js',1],['js/lib/recorduri.js',1],['js/lib/ritm.js',1],['js/lib/sound.js',1],['js/lib/store.js',1],['js/lib/ui.js',1],['js/pages.js',1],['js/views/acasa.js',1],['js/views/adr.js',1],['js/views/agent.js',1],['js/views/apa.js',1],['js/views/arac.js',1],['js/views/bleve.js',1],['js/views/cauta.js',1],['js/views/despre.js',1],['js/views/echipare.js',0],['js/views/galerie.js',0],['js/views/ghid.js',0],['js/views/grupa.js',1],['js/views/jurnal.js',1],['js/views/pacient.js',1],['js/views/rcp.js',1],['js/views/setari.js',1],['js/views/teste.js',0],['js/views/triaj.js',1],['js/views/video.js',0],['manifest.webmanifest',1]];
const SHELL = 'gp-site-' + V, TILES = 'gp-harta-1';
self.addEventListener('install', e => {
  e.waitUntil((async () => { const c = await caches.open(SHELL); await c.addAll(['./', ...FILES.filter(f => f[1]).map(f => f[0])]); await self.skipWaiting(); })());
});
self.addEventListener('activate', e => {
  e.waitUntil((async () => { for (const k of await caches.keys()) if (k.startsWith('gp-site-') && k !== SHELL) await caches.delete(k); await self.clients.claim(); rest(); })());
});
// restul (3D, hartă, simulatoare) se descarcă pe rând, după ce pagina e deja pornită
async function rest() { const c = await caches.open(SHELL); for (const [f, first] of FILES) { if (first || await c.match(f)) continue; try { const r = await fetch(f, { cache: 'no-cache' }); if (r.ok) await c.put(f, r); } catch { return; } } }
self.addEventListener('message', e => { if (e.data === 'rest') e.waitUntil(rest()); });
const MAPS = /tiles\.openfreemap\.org|server\.arcgisonline\.com|elevation-tiles-prod/;
async function trim(name, max) { const c = await caches.open(name), k = await c.keys(); for (let i = 0; i < k.length - max; i++) await c.delete(k[i]); }
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET') return;
  if (u.origin === location.origin) {
    e.respondWith((async () => {
      const c = await caches.open(SHELL), hit = await c.match(e.request, { ignoreSearch: true }) || (e.request.mode === 'navigate' && await c.match('./'));
      if (hit) return hit;
      const r = await fetch(e.request); if (r.ok && r.type === 'basic') c.put(e.request, r.clone()); return r;
    })());
  } else if (MAPS.test(u.host)) {
    e.respondWith((async () => {
      const c = await caches.open(TILES), hit = await c.match(e.request);
      if (hit) { if (/\.json|styles|planet$/.test(u.pathname)) e.waitUntil(fetch(e.request).then(r => r.ok && c.put(e.request, r)).catch(() => {})); return hit; }
      const r = await fetch(e.request); if (r.ok) { c.put(e.request, r.clone()); if (Math.random() < .02) e.waitUntil(trim(TILES, 4000)); } return r;
    })());
  }
});
