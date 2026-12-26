// Lucrul împreună, fără server propriu: fiecare telefon trimite modificările lui prin servere MQTT publice,
// criptate cu o cheie făcută din codul echipei. Fiecare telefon ține harta întreagă.
import { html, put, $, icon, on, raw } from '../dom.js';
import { store } from '../store.js';
import { sheet, share, copy, toast, ask } from '../ui.js';
import { cate } from '../fmt.js';
import { Plan, uid } from './plan.js';

const SERV = ['wss://broker.emqx.io:8084/mqtt', 'wss://broker.hivemq.com:8884/mqtt', 'wss://test.mosquitto.org:8081/mqtt'];
const ALF = '23456789ABCDEFGHJKMNPQRSTUVWXYZ', enc = new TextEncoder(), dec = new TextDecoder();
const codNou = () => { let s = ''; while (s.length < 8) for (const b of crypto.getRandomValues(new Uint8Array(12))) if (b < 248 && s.length < 8) s += ALF[b % 31]; return s; };
export const curata = s => String(s || '').toUpperCase().replace(/[^2-9A-Z]/g, '').replace(/[ILO]/g, '').slice(0, 8);
export const scrieCod = c => c.slice(0, 4) + ' ' + c.slice(4);

/* ---------- MQTT 3.1.1 peste WebSocket, doar cât ne trebuie ---------- */
const lungime = n => { const o = []; do { let b = n % 128; n = Math.floor(n / 128); if (n) b |= 128; o.push(b); } while (n); return o; };
const sir = s => { const b = enc.encode(s); return [b.length >> 8, b.length & 255, ...b]; };
class Mqtt {
  constructor(url, topic, mesaj, stare) { Object.assign(this, { url, topic, mesaj, stare, gata: false, oprit: false, pauza: 1500 }); this.porneste(); }
  porneste() {
    if (this.oprit) return; let ws; try { ws = new WebSocket(this.url, 'mqtt'); } catch { this.iar(); return; } this.ws = ws; ws.binaryType = 'arraybuffer'; let rest = new Uint8Array(0);
    const t = setTimeout(() => ws.close(), 12000); ws.onopen = () => { const v = [...sir('MQTT'), 4, 2, 0, 50, ...sir('gp' + uid() + uid())]; ws.send(new Uint8Array([0x10, ...lungime(v.length), ...v])); };
    ws.onmessage = e => {
      const n = new Uint8Array(e.data), b = new Uint8Array(rest.length + n.length); b.set(rest); b.set(n, rest.length); let i = 0;
      while (i < b.length) { let L = 0, k = 1, j = i + 1, c; do { if (j >= b.length) { rest = b.slice(i); return; } c = b[j++]; L += (c & 127) * k; k *= 128; } while (c & 128); if (j + L > b.length) { rest = b.slice(i); return; } this.pachet(b[i], b.subarray(j, j + L), t); i = j + L; } rest = new Uint8Array(0);
    };
    ws.onclose = () => { clearTimeout(t); clearInterval(this.ping); const era = this.gata; this.gata = false; if (era) this.stare(); this.iar(); };
  }
  iar() { if (this.oprit) return; clearTimeout(this.tm); this.tm = setTimeout(() => this.porneste(), this.pauza); this.pauza = Math.min(30000, this.pauza * 1.8); }
  pachet(h, d, t) {
    const f = h >> 4; if (f === 2) { if (d[1]) { this.ws.close(); return; } const v = [0, 1, ...sir(this.topic), 0]; this.ws.send(new Uint8Array([0x82, ...lungime(v.length), ...v])); }
    if (f === 9) { clearTimeout(t); this.gata = true; this.pauza = 1500; this.ping = setInterval(() => { if (this.ws.readyState === 1) this.ws.send(new Uint8Array([0xc0, 0])); }, 30000); this.stare(this); }
    if (f === 3) { const n = d[0] << 8 | d[1]; this.mesaj(d.slice(2 + n + ((h >> 1 & 3) ? 2 : 0))); }
  }
  trimite(u) { if (!this.gata || this.ws.readyState !== 1) return; const t = sir(this.topic), l = lungime(t.length + u.length), b = new Uint8Array(1 + l.length + t.length + u.length); b[0] = 0x30; b.set(l, 1); b.set(t, 1 + l.length); b.set(u, 1 + l.length + t.length); this.ws.send(b); }
  opreste() { this.oprit = true; clearTimeout(this.tm); clearInterval(this.ping); try { if (this.ws?.readyState === 1) this.ws.send(new Uint8Array([0xe0, 0])); this.ws?.close(); } catch { /* era deja închis */ } }
}

/* ---------- criptare ---------- */
async function chei(cod) {
  const m = await crypto.subtle.importKey('raw', enc.encode(cod), 'PBKDF2', false, ['deriveBits']), b = new Uint8Array(await crypto.subtle.deriveBits({ name: 'PBKDF2', salt: enc.encode('ghidul-pompierului/sitac'), iterations: 250000, hash: 'SHA-256' }, m, 384));
  return { cheie: await crypto.subtle.importKey('raw', b.slice(0, 32), 'AES-GCM', false, ['encrypt', 'decrypt']), canal: [...b.slice(32)].map(x => x.toString(16).padStart(2, '0')).join('') };
}
const trece = async (u, f) => new Uint8Array(await new Response(new Blob([u]).stream().pipeThrough(f)).arrayBuffer());

export class Live {
  constructor(A, cod, k, schimbat) {
    Object.assign(this, { A, cod, k, schimbat, eu: uid(), oameni: new Map(), are: new Map(), ultim: 0 }); A.P.eu = this.eu;
    const s = store.get('live-server', ''); this.s = (s ? [s] : SERV).map(u => new Mqtt(u, 'gp-sitac/' + k.canal, m => this.vine(m), c => { if (c) { this.afost = true; this.am(true); } this.schimbat(); }));
    this.t = setInterval(() => { this.am(true); for (const [i, o] of this.oameni) if (Date.now() - o.t > 70000) this.oameni.delete(i); this.schimbat(); }, 22000);
  }
  get conectat() { return this.s.filter(x => x.gata).length; }
  amprenta() { return this.A.P.ops.map(o => o.k + o.t.toString(36).slice(-4)); }
  async da(m) { const c = await trece(enc.encode(JSON.stringify({ ...m, e: this.eu, n: store.get('live-nume', '') })), new CompressionStream('deflate-raw')), iv = crypto.getRandomValues(new Uint8Array(12)), x = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, this.k.cheie, c)), u = new Uint8Array(12 + x.length); u.set(iv); u.set(x, 12); this.s.forEach(s => s.trimite(u)); }
  am(forta) { if (!forta && Date.now() - this.ultim < 2500) return; this.ultim = Date.now(); this.da({ q: 'am', k: this.amprenta(), x: [...this.A.P.x] }); }
  // modificările mele pleacă imediat; cele multe, în bucăți
  trimite(ops = [], x = []) { for (let i = 0; i < Math.max(1, ops.length); i += 120) this.da({ q: 'ops', ops: ops.slice(i, i + 120), x: i ? [] : x }); }
  async vine(u) {
    let m; try { m = JSON.parse(dec.decode(await trece(new Uint8Array(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: u.slice(0, 12) }, this.k.cheie, u.slice(12))), new DecompressionStream('deflate-raw')))); } catch { return; } if (m.e === this.eu || !this.A.P) return;
    const nou = !this.oameni.has(m.e); if (m.q === 'pa') { this.oameni.delete(m.e); this.schimbat(); return; } this.oameni.set(m.e, { n: String(m.n || 'Un coleg').slice(0, 40), t: Date.now() }); if (nou) { toast(`${this.oameni.get(m.e).n} vede harta.`); this.schimbat(); }
    if (m.q === 'ops') { m.ops?.forEach(o => this.are.set(o.k + (+o.t).toString(36).slice(-4), Date.now())); const gol = !this.A.P.obiecte().length; if (this.A.P.uneste(m.ops, m.x)) { this.A.dinAfara(); if (gol) this.A.incadreaza(); } return; }
    if (m.q === 'am') {
      const lor = new Set(m.k), ale = new Set(this.amprenta()), P = this.A.P; if (P.uneste([], m.x)) this.A.dinAfara(); const xl = new Set(m.x), px = [...P.x].filter(k => !xl.has(k)), lipsa = P.ops.filter(o => !lor.has(o.k + o.t.toString(36).slice(-4)));
      if (lipsa.length || px.length) setTimeout(() => { const l = lipsa.filter(o => Date.now() - (this.are.get(o.k + o.t.toString(36).slice(-4)) || 0) > 4000); l.forEach(o => this.are.set(o.k + o.t.toString(36).slice(-4), Date.now())); if (l.length || px.length) this.trimite(l, px); }, 60 + Math.random() * 500);
      if (m.k.some(k => !ale.has(k))) this.am();
    }
  }
  opreste() { this.da({ q: 'pa' }).finally(() => setTimeout(() => this.s.forEach(s => s.opreste()), 150)); clearInterval(this.t); this.A.P.eu = ''; }
}

/* ---------- foaia „Lucrați împreună” ---------- */
export async function impreuna(A, ctx, cod) {
  A.inchide(); let s; const url = c => `${location.origin}${location.pathname}#/sitac?cod=${c}`, stare = L => { const n = L.conectat, m = [...L.oameni.values()]; return html`<p class="lv"><i class="${n ? 'on' : ''}"></i>${n ? (m.length ? `Conectat. ${m.map(o => o.n).join(', ')} ${m.length > 1 ? 'văd' : 'vede'} harta.` : 'Conectat. Aștept colegii.') : navigator.onLine ? 'Caut un server care răspunde…' : 'Ești fără internet. Modificările pleacă imediat ce revine.'}</p>`; };
  const porneste = async (c, alMeu) => {
    if (!window.CompressionStream || !crypto.subtle) { toast('Browserul este prea vechi pentru lucrul împreună. Actualizează-l.'); return null; } const k = await chei(c); if (!alMeu) { const id = 'L' + k.canal.slice(0, 9); if (A.P.id !== id) { await A.acum(); const p = await Plan.deschide(id) || new Plan({ id, v: A.P.v }); p.id = id; A.deschide(p); } }
    const L = new Live(A, c, k, () => { ctx.set(L); const q = s?.box.isConnected && $('#lv', s.el); if (q) put(q, stare(L)); }); ctx.set(L); return L;
  };
  const arata = async L => {
    const u = url(L.cod); let d = '', N = 0; try { const { qrcode } = await import('../../../vendor/qrcode.js'), q = qrcode(0, 'M'); q.addData(u); q.make(); N = q.getModuleCount(); for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (q.isDark(y, x)) d += `M${x} ${y}h1v1h-1z`; } catch { N = 0; }
    s = sheet('Lucrați împreună', html`<div id="lv">${stare(L)}</div><p class="codm">${scrieCod(L.cod)}</p>${N > 0 && html`<div class="qr">${raw(`<svg viewBox="-3 -3 ${N + 6} ${N + 6}" role="img" aria-label="Cod QR pentru harta comună"><path d="M-3 -3h${N + 6}v${N + 6}h${-N - 6}z" fill="#fff"/><path d="${d}" fill="#000" shape-rendering="crispEdges"/></svg>`)}</div>`}<p>Colegii citesc codul cu camera sau îl scriu la „Hărți”, „Lucrați împreună”.</p>
      <div class="btnrow btnrow--fill"><button type="button" class="btn" data-l="tr">${icon('share')}Trimite linkul</button><button type="button" class="btn btn--line" data-l="cp">${icon('copy')}Copiază</button><button type="button" class="btn btn--line" data-l="st">${icon('x')}Ieși din harta comună</button></div><p class="muted">Cine are codul poate vedea și schimba harta, așa că dă-l doar echipei. Dacă ieși, harta rămâne la tine, salvată.</p>`);
    on(s.el, 'click', '[data-l]', async (e, b) => { const k = b.dataset.l; if (k === 'tr') share({ title: 'Harta comună SITAC', text: `Cod: ${scrieCod(L.cod)}`, url: u }); if (k === 'cp') copy(u); if (k === 'st' && await ask('Ieși din harta comună?', 'Colegii rămân pe ea. La tine rămâne o copie salvată.', 'Ieși')) { L.opreste(); ctx.set(null); s.close(); A.deseneaza(); toast('Ai ieșit. Harta de pe ecran este copia ta.'); } });
  };
  if (ctx.live()) { arata(ctx.live()); return; }
  const c0 = curata(cod); if (c0.length === 8 && store.get('live-nume')) { history.replaceState(history.state, '', '#/sitac'); const L = await porneste(c0, false); if (L) toast('Ai intrat pe harta comună.'); return; } if (c0) history.replaceState(history.state, '', '#/sitac');
  s = sheet('Lucrați împreună', html`<label class="lab">Numele tău, cum te știu colegii<input class="inp" id="ln" value="${store.get('live-nume', '')}" autocomplete="off" placeholder="Popa, AT 5503"></label>
    <form id="lf" class="forma"><label class="lab">Ai primit un cod<input class="inp inp--cod" id="lc" value="${c0 ? scrieCod(c0) : ''}" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="ABCD 2345" maxlength="11"></label><button class="btn btn--wide">Intră pe harta lor</button></form>
    ${!c0 && html`<div class="sit__g"><h3>Sau pornește tu</h3><button type="button" class="btn btn--line btn--wide" data-nou>${icon('users')}Dă un cod pentru harta de pe ecran</button></div>`}
    <details class="det"><summary>Cum funcționează</summary><p>Site-ul nu are server. Modificările trec prin servere publice gratuite (EMQX, HiveMQ, Mosquitto), criptate cu codul vostru: cine nu are codul nu le poate citi. Serverele astea pot fi oprite sau aglomerate, de aceea fiecare telefon păstrează harta întreagă și o completează când revine legătura. Pentru lucruri importante, stația radio rămâne prima.</p><label class="lab">Server propriu, dacă unitatea are unul<input class="inp" id="ls" value="${store.get('live-server', '')}" placeholder="wss://…" autocomplete="off"></label></details>`);
  const nume = () => { store.set('live-nume', $('#ln', s.el).value.trim() || 'Coleg'); const v = $('#ls', s.el).value.trim(); if (/^wss?:\/\/./.test(v)) store.set('live-server', v); else store.del('live-server'); };
  $('#lf', s.el).onsubmit = async e => { e.preventDefault(); const c = curata($('#lc', s.el).value); if (c.length !== 8) { toast('Codul are 8 litere și cifre.'); return; } nume(); const f = s; const L = await porneste(c, false); f.close(); if (L) toast('Ai intrat pe harta comună. Semnele apar imediat ce răspunde un coleg.'); };
  const n = $('[data-nou]', s.el); if (n) n.onclick = async () => { nume(); n.disabled = true; const f = s, L = await porneste(codNou(), true); f.close(); if (L) arata(L); };
}
