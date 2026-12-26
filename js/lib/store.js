// Datele rămân pe dispozitiv: localStorage pentru setări și evidențe, IndexedDB pentru fotografii.
const P = 'gp:';
const mem = new Map();
export const store = {
  get(k, d = null) { try { const v = localStorage.getItem(P + k); return v == null ? (mem.has(k) ? mem.get(k) : d) : JSON.parse(v); } catch { return mem.has(k) ? mem.get(k) : d; } },
  set(k, v) { mem.set(k, v); try { localStorage.setItem(P + k, JSON.stringify(v)); } catch { /* mod privat sau spațiu plin: rămâne în memorie */ } dispatchEvent(new CustomEvent('gp:store', { detail: k })); },
  del(k) { mem.delete(k); try { localStorage.removeItem(P + k); } catch { /* nimic */ } dispatchEvent(new CustomEvent('gp:store', { detail: k })); },
  all() { const o = {}; try { for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k.startsWith(P)) o[k.slice(P.length)] = JSON.parse(localStorage.getItem(k)); } } catch { /* nimic */ } return o; },
};

let dbp;
const open = () => (dbp ||= new Promise((ok, no) => { const r = indexedDB.open('ghidul-pompierului', 1); r.onupgradeneeded = () => { r.result.createObjectStore('galerie', { keyPath: 'id' }); }; r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); }));
const run = async (mode, fn) => { const db = await open(); return new Promise((ok, no) => { const tx = db.transaction('galerie', mode), q = fn(tx.objectStore('galerie')); tx.oncomplete = () => ok(q?.result); tx.onerror = tx.onabort = () => no(tx.error); }); };
export const poze = { all: () => run('readonly', s => s.getAll()), put: v => run('readwrite', s => s.put(v)), del: id => run('readwrite', s => s.delete(id)), clear: () => run('readwrite', s => s.clear()) };
