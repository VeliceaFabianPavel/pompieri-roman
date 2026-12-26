// Actualizează lista de fișiere și versiunea din sw.js. Rulează înainte de fiecare publicare:
//   node unelte/versiune.mjs
import { readdirSync, statSync, readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
const R = fileURLToPath(new URL('..', import.meta.url)), DIRS = ['css', 'js', 'data', 'fonts', 'icons', 'vendor', 'img', 'modele'];
const walk = d => readdirSync(d, { withFileTypes: true }).flatMap(e => (e.isDirectory() ? walk(join(d, e.name)) : [join(d, e.name)]));
const files = ['index.html', 'manifest.webmanifest', ...DIRS.flatMap(d => { try { return walk(join(R, d)).map(f => relative(R, f).replaceAll('\\', '/')); } catch { return []; } })].filter(f => !/\.(txt|md|map)$/.test(f) && !/og\.png$/.test(f)).sort();
// ce trebuie să meargă din prima clipă: scheletul, uneltele de intervenție, substanțele
const FIRST = /^(index\.html|manifest|css\/(app|pagini)|fonts\/|icons\/(sprite|icon\.svg)|data\/(adr|erg)|js\/(app|pages)|js\/lib\/(?!trei|scena|sitac|modele|platou|coarda|nod3d|schita|forme|obiecte|accesorii|vitrina|demo|camion|sim)|js\/views\/(acasa|grupa|cauta|setari|adr|bleve|arac|rcp|pacient|triaj|apa|agent|jurnal|despre))/;
const h = createHash('sha256'); files.forEach(f => h.update(f).update(readFileSync(join(R, f))));
const v = h.digest('hex').slice(0, 10), p = join(R, 'sw.js');
let s = readFileSync(p, 'utf8');
s = s.replace(/const V = '[^']*'/, `const V = '${v}'`).replace(/const FILES = \[[\s\S]*?\];/, `const FILES = [/*FILES*/${files.map(f => `['${f}',${FIRST.test(f) ? 1 : 0}]`).join(',')}];`);
writeFileSync(p, s);
const kb = l => Math.round(l.reduce((a, f) => a + statSync(join(R, f)).size, 0) / 1024);
console.log(`versiunea ${v}: ${files.length} fișiere, ${kb(files)} KB (din care ${kb(files.filter(f => FIRST.test(f)))} KB la prima vizită)`);
