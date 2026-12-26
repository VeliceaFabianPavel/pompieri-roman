// Planul este o listă de modificări cu oră. Din ea ies anularea, derularea în timp și lucrul împreună.
import { planuri, store } from '../store.js';

export const uid = () => [...crypto.getRandomValues(new Uint8Array(5))].map(b => b.toString(36).padStart(2, '0')).join('').slice(0, 8);
const copie = x => (x == null ? x : JSON.parse(JSON.stringify(x)));

export class Plan {
  constructor(j = {}) { this.id = j.id || uid(); this.c = j.c || Date.now(); this.ops = Array.isArray(j.ops) ? j.ops.filter(o => o && o.k && o.i && Number.isFinite(o.t)) : []; this.x = new Set(j.x || []); this.v = j.v || null; this.img = j.img || {}; this.refa = []; this.eu = ''; this.act = () => {}; this.memo = null; }
  // starea la un moment dat: Map(id → valoare)
  stare(T) {
    if (T == null && this.memo) return this.memo; const m = new Map();
    for (const o of this.ops) { if (T != null && o.t > T) break; if (this.x.has(o.k)) continue; if (o.o == null) m.delete(o.i); else m.set(o.i, o.o); }
    if (T == null) this.memo = m; return m;
  }
  obiecte(T) { return [...this.stare(T)].filter(([i, o]) => i[1] !== ':' && o.f).map(([id, o]) => ({ ...o, id })); }
  obiect(id) { const o = this.stare().get(id); return o ? { ...o, id } : null; }
  camp(k, d = '') { return this.stare().get('f:' + k) ?? d; }
  get nume() { return this.camp('ev') || this.camp('adr') || ''; }
  get vant() { return this.camp('vant', null) || { d: 270, s: 0, a: 1 }; }
  get momente() { return [...this.stare()].filter(([i]) => i.startsWith('m:')).map(([i, o]) => ({ id: i, ...o })).sort((a, b) => a.t - b.t); }
  timp() { const u = this.ops[this.ops.length - 1]; return Math.max(Date.now(), u ? u.t + 1 : 0); }
  scrie(l) { const g = uid(), t = this.timp(), n = l.map(([i, o]) => ({ k: uid(), t, g, i, o: copie(o), ...(this.eu ? { a: this.eu } : {}) })); this.ops.push(...n); this.memo = null; this.act(n); return n; }
  // pune sau schimbă obiecte; întoarce id-urile
  pune(l) { l = (Array.isArray(l) ? l : [l]).map(o => ({ ...o, id: o.id || uid() })); this.refa = []; this.scrie(l.map(({ id, ...o }) => [id, o])); return l.map(o => o.id); }
  scoate(ids) { this.refa = []; this.scrie((Array.isArray(ids) ? ids : [ids]).map(i => [i, null])); }
  setCamp(k, v) { // scrisul repede în același câmp rămâne o singură modificare
    const i = 'f:' + k, u = [...this.ops].reverse().find(o => o.i === i && !this.x.has(o.k)); if (u && JSON.stringify(u.o) === JSON.stringify(v)) return;
    if (u && u === this.ops[this.ops.length - 1] && Date.now() - u.t < 20000) { u.o = copie(v); u.t = this.timp(); this.memo = null; this.act([u]); return; } this.scrie([[i, v === '' ? null : v]]);
  }
  moment(n) { this.scrie([['m:' + uid(), { n, t: Date.now() }]]); }
  ultim() { for (let j = this.ops.length - 1; j >= 0; j--) { const o = this.ops[j]; if (!this.x.has(o.k) && o.i[1] !== ':' && (!this.eu || o.a === this.eu)) return o.g; } return null; }
  get poateAnula() { return Boolean(this.ultim()); }
  anuleaza() { const g = this.ultim(); if (!g) return null; const l = this.ops.filter(o => o.g === g && !this.x.has(o.k)); l.forEach(o => this.x.add(o.k)); this.refa.push(l); this.memo = null; this.act([], l.map(o => o.k)); return l; }
  reface() { const l = this.refa.pop(); if (!l) return null; const n = l.map(o => ({ ...o, k: uid() })); this.ops.push(...n); this.ops.sort((a, b) => a.t - b.t); this.memo = null; this.act(n); return n; }
  // adună modificările venite de la altcineva
  uneste(ops = [], x = []) {
    const are = new Map(this.ops.map(o => [o.k, o])); let s = false;
    for (const o of ops) { if (!o || typeof o.k !== 'string' || typeof o.i !== 'string' || !Number.isFinite(o.t)) continue; const v = are.get(o.k); if (!v) { this.ops.push(o); are.set(o.k, o); s = true; } else if (o.t > v.t) { v.t = o.t; v.o = o.o; s = true; } }
    for (const k of x) if (!this.x.has(k)) { this.x.add(k); s = true; } if (s) { this.ops.sort((a, b) => a.t - b.t || (a.k < b.k ? -1 : 1)); this.memo = null; } return s;
  }
  json() { return { id: this.id, c: this.c, ops: this.ops.filter(o => !this.x.has(o.k)), v: this.v, img: this.img }; }
  async salveaza() { const o = this.obiecte(); await planuri.put({ id: this.id, n: this.nume, c: this.c, t: Date.now(), nr: o.length, d: this.json() }); store.set('plan-curent', this.id); }
  static async deschide(id) { const r = id && await planuri.get(id).catch(() => null); return r ? new Plan(r.d) : null; }
  // doar situația de acum, fără istoric: pentru link și cod QR
  scurt() { const f = {}, u = []; for (const [i, o] of this.stare()) { if (i.startsWith('f:')) f[i.slice(2)] = o; else if (i[1] !== ':' && o.f !== 'i') u.push(o.c || o.pt ? { ...o, ...(o.c ? { c: scurteaza(o.c) } : {}), ...(o.pt ? { pt: o.pt.map(scurteaza) } : {}) } : o); } return { v: 1, f, u, w: this.v && { ...this.v, c: scurteaza(this.v.c) } }; }
  static dinScurt(j) { if (!j || !Array.isArray(j.u)) throw new Error('plan'); const p = new Plan({ v: j.w }); p.scrie([...Object.entries(j.f || {}).map(([k, v]) => ['f:' + k, v]), ...j.u.filter(bun).map(o => [uid(), o])]); return p; }
}
const scurteaza = c => [+c[0].toFixed(6), +c[1].toFixed(6)];
const pctBun = c => Array.isArray(c) && c.length === 2 && c.every(Number.isFinite) && Math.abs(c[0]) <= 180 && Math.abs(c[1]) <= 90;
export const bun = o => o && 'slzbi'.includes(o.f) && o.f.length === 1 && (o.pt ? Array.isArray(o.pt) && o.pt.length > 1 && o.pt.every(pctBun) : pctBun(o.c));

// comprimă planul ca să încapă într-un link
const b64 = u => { let s = ''; u.forEach(b => { s += String.fromCharCode(b); }); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); };
const d64 = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
const trece = async (u, f) => new Uint8Array(await new Response(new Blob([u]).stream().pipeThrough(f)).arrayBuffer());
export async function inLink(j) { const t = new TextEncoder().encode(JSON.stringify(j)); return window.CompressionStream ? 'z' + b64(await trece(t, new CompressionStream('deflate-raw'))) : 'n' + b64(t); }
export async function dinLink(s) { const u = d64(s.slice(1)); return JSON.parse(new TextDecoder().decode(s[0] === 'z' ? await trece(u, new DecompressionStream('deflate-raw')) : u)); }
