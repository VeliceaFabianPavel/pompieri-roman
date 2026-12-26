// Pune date într-un link: JSON comprimat, scris cu litere care merg în adresă.
const b64 = u => { let s = ''; u.forEach(b => { s += String.fromCharCode(b); }); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); };
const d64 = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
const trece = async (u, f) => new Uint8Array(await new Response(new Blob([u]).stream().pipeThrough(f)).arrayBuffer());
export async function inLink(j) { const t = new TextEncoder().encode(JSON.stringify(j)); return window.CompressionStream ? 'z' + b64(await trece(t, new CompressionStream('deflate-raw'))) : 'n' + b64(t); }
export async function dinLink(s) { const u = d64(s.slice(1)); return JSON.parse(new TextDecoder().decode(s[0] === 'z' ? await trece(u, new DecompressionStream('deflate-raw')) : u)); }
