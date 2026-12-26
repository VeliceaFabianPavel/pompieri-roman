import { store } from './store.js';
import { nr, mmss, cate } from './fmt.js';
export function recorduri() {
  const s = (k, f) => { const v = store.get(k); return v == null ? '' : f(v); };
  const q = Object.values(store.get('teste', {})).reduce((a, x) => a + (x.n || 0), 0);
  return { teste: q ? cate(q, '1 răspuns', 'răspunsuri') : '', echipare: s('rec-echipare', v => nr(v, 1) + ' s'), pompa: s('rec-pompa', v => nr(v) + ' p'), camera: s('rec-camera', v => nr(v) + ' p'), labirint: s('rec-labirint', v => nr(v) + ' p'), atelier: s('rec-atelier', v => nr(v) + ' p'), autospeciala: s('rec-unde', v => v.b + ' din 10, ' + mmss(v.s)), materiale: s('rec-piese', v => v + ' din 10'), 'exercitiu-triaj': s('rec-triaj', v => v + ' din 10') };
}
