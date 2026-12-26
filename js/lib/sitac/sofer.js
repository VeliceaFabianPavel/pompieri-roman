// „Încape?”: conduci mijlocul pe hartă cu dimensiunile lui reale și vezi dacă trece printre clădiri.
import { html, put, $, icon } from '../dom.js';
import { SEMNE } from './semne.js';
import { mergi, rotund, dist } from './geo.js';
import { nr, metri } from '../fmt.js';

const RAD = Math.PI / 180, AX = .56, VIRAJ = 38;
const T = { ArrowUp: 'w', ArrowDown: 's', ArrowLeft: 'a', ArrowRight: 'd', w: 'w', s: 's', a: 'a', d: 'd' };
export function condu(A, id, card, gata) {
  const o = A.P.obiect(id), d = SEMNE[o.s], H = A.H, L = d.L, W = d.W, ap = {}; let c = o.c, u = o.u || 0, vir = 0, v = 0, t0 = performance.now(), viu = true, lovit = false, drum = 0, urma = [], n = 0; H.manere = () => {};
  put(card, html`<div class="ct"><div class="ct__t"><b>${o.n || d.t}</b><span id="cs">${nr(L, 1)} m lungime, ${nr(W, 1)} m lățime. Condu cu săgețile.</span></div><button type="button" class="btn btn--sm" data-ok>${icon('check')}Lasă aici</button><button type="button" class="iconbtn" data-nu aria-label="Pune-l la loc">${icon('x')}</button></div>
    <div class="vol"><button type="button" data-t="a" aria-label="Stânga">${icon('arrow-left')}</button><button type="button" data-t="d" aria-label="Dreapta">${icon('arrow-right')}</button><button type="button" data-t="s" aria-label="Înapoi">${icon('arrow-down')}</button><button type="button" data-t="w" aria-label="Înainte">${icon('arrow-up')}</button></div>`);
  const jos = e => { const k = T[e.key]; if (!k || /INPUT|TEXTAREA/.test(document.activeElement?.tagName)) return; e.preventDefault(); ap[k] = true; }, sus = e => { const k = T[e.key]; if (k) ap[k] = false; }; addEventListener('keydown', jos); addEventListener('keyup', sus);
  card.querySelectorAll('[data-t]').forEach(b => { const k = b.dataset.t; b.onpointerdown = e => { e.preventDefault(); b.setPointerCapture(e.pointerId); ap[k] = true; }; ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(x => b.addEventListener(x, () => { ap[k] = false; })); b.oncontextmenu = e => e.preventDefault(); });
  // colțurile și mijlocul laturilor, față de centru
  const colt = (c2, u2) => [[1, 1], [1, -1], [-1, 1], [-1, -1], [1, 0], [0, 1], [0, -1]].map(([a, b]) => mergi(mergi(c2, a * L / 2, u2), b * W / 2, u2 + 90)); const spune = x => { const e = $('#cs', card); if (e) e.textContent = x; };
  function pas(t) {
    if (!viu) return; const dt = Math.min(.05, (t - t0) / 1000); t0 = t; const tv = (ap.w ? 4.2 : 0) - (ap.s ? 2.6 : 0), ts = (ap.d ? 1 : 0) - (ap.a ? 1 : 0); v += Math.max(-9 * dt, Math.min(5 * dt, tv - v)); if (!tv && Math.abs(v) < .15) v = 0; vir += Math.max(-85 * dt, Math.min(85 * dt, ts * VIRAJ - vir));
    if (v) { // model de bicicletă: puntea din spate urmează direcția, cea din față virează
      const B = L * AX, sp = mergi(c, -B / 2, u), u2 = (u + v * dt / B * Math.tan(vir * RAD) / RAD + 360) % 360, sp2 = mergi(sp, v * dt, (u + u2) / 2 + (Math.abs(u2 - u) > 180 ? 180 : 0)), c2 = mergi(sp2, B / 2, u2), l = colt(c2, u2).some(p => H.cladire(p)) && !colt(c, u).some(p => H.cladire(p));
      if (l) { v = 0; if (!lovit) { lovit = true; navigator.vibrate?.(80); spune('Nu trece: atinge clădirea. Dă înapoi și ia virajul mai larg.'); } } else { drum += dist(c, c2); if (lovit && drum > 0 && Math.abs(v) > .5) { lovit = false; } c = c2; u = u2; const r = Math.abs(vir) > 4 ? B / Math.tan(Math.abs(vir) * RAD) + W / 2 : 0; if (!lovit && n % 12 === 0) spune(`${metri(Math.round(drum))} parcurși${r && r < 60 ? `, viraj cu raza de ${nr(r, 1)} m` : ''}`); if (n % 14 === 0) urma.push(c); }
    }
    if (n++ % 2 === 0 && (v || vir || n < 4)) { H.arata(H.obj.map(x => (x.id === id ? { ...x, c, u } : x)), null); H.date('ajutor', urma.length > 1 ? [{ type: 'Feature', geometry: { type: 'LineString', coordinates: [...urma, c] }, properties: { c: '#e6007e' } }] : []); A.trei3()?.arata(H.obj, A.P.vant); const q = H.map.project(c), k = H.map.getContainer(); if (q.x < k.clientWidth * .22 || q.x > k.clientWidth * .78 || q.y < k.clientHeight * .2 || q.y > k.clientHeight * .62) H.map.easeTo({ center: c, duration: 500 }); }
    requestAnimationFrame(pas);
  }
  const stop = salveaza => { viu = false; removeEventListener('keydown', jos); removeEventListener('keyup', sus); delete H.manere; H.date('ajutor', []); if (salveaza) A.P.pune({ ...o, c: rotund(c), u: Math.round(u) }); gata(); };
  $('[data-ok]', card).onclick = () => stop(true); $('[data-nu]', card).onclick = () => stop(false); H.map.easeTo({ center: c, zoom: Math.max(18.3, H.map.getZoom()), duration: 500 }); requestAnimationFrame(pas); return { opreste: () => { if (viu) stop(false); } };
}
