const cache = {};
export const nr = (x, d = 0) => (Number.isFinite(x) ? (cache[d] ||= new Intl.NumberFormat('ro-RO', { maximumFractionDigits: d })).format(x) : '–');
const p2 = n => String(n).padStart(2, '0');
export const mmss = s => { s = Math.max(0, Math.floor(s)); const h = Math.floor(s / 3600); return (h ? h + ':' + p2(Math.floor(s / 60) % 60) : p2(Math.floor(s / 60))) + ':' + p2(s % 60); };
export const ora = (t, sec) => { const d = new Date(t); return p2(d.getHours()) + ':' + p2(d.getMinutes()) + (sec ? ':' + p2(d.getSeconds()) : ''); };
export const data = t => new Date(t).toLocaleDateString('ro-RO', { day: 'numeric', month: 'long', year: 'numeric' });
export const metri = m => (m >= 1000 ? nr(m / 1000, 1) + ' km' : nr(m) + ' m');
// "1 întrebare", "5 întrebări", "20 de întrebări"
export const cate = (n, unu, multe) => (n === 1 ? unu : `${nr(n)} ${n === 0 || (n % 100 > 0 && n % 100 < 20) ? '' : 'de '}${multe}`);
export const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
