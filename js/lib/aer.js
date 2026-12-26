// Calculul aerului din ARAC. Timpul se scoate din presiune, volum și consum;
// fiecare citire prin radio corectează consumul.
export const REZ = 55; // fluierul de avertizare pornește în jur de 55 bar
export function stare(t, now = Date.now()) {
  const last = t.reads[t.reads.length - 1], min = Math.max(0, (now - last.t) / 60000);
  const p = Math.max(0, last.p - (min * t.q) / t.v), left = Math.max(0, ((p - REZ) * t.v) / t.q) * 60;
  const inside = (now - t.start) / 1000, back = t.back || Math.max(REZ, Math.round(t.p0 / 2 + REZ / 2));
  const level = p <= REZ ? 'alert' : p <= back ? 'warn' : '';
  const toBack = Math.max(0, ((p - back) * t.v) / t.q) * 60;
  return { p, left, inside, back, level, toBack, since: (now - last.t) / 1000 };
}
export function citire(t, p, now = Date.now()) {
  const first = t.reads[0], min = (now - first.t) / 60000;
  if (min > 1.5 && p < first.p) t.q = Math.min(150, Math.max(15, ((first.p - p) * t.v) / min));
  t.reads.push({ t: now, p });
}
