import { store } from './store.js';
let ctx;
export const audio = () => { ctx ||= new (window.AudioContext || window.webkitAudioContext)(); if (ctx.state === 'suspended') ctx.resume(); return ctx; };
export const muted = () => store.get('mut', false);
export function beep(f = 880, ms = 90, vol = .3, type = 'square', at = 0) {
  if (muted()) return;
  try {
    const c = audio(), t = Math.max(at || c.currentTime, c.currentTime), o = c.createOscillator(), g = c.createGain();
    o.type = type; o.frequency.value = f; g.gain.setValueAtTime(vol, t); g.gain.setValueAtTime(vol, t + ms / 1000 - .012); g.gain.linearRampToValueAtTime(0, t + ms / 1000);
    o.connect(g).connect(c.destination); o.start(t); o.stop(t + ms / 1000 + .02);
  } catch { /* fără sunet */ }
}
export const buzz = p => { try { navigator.vibrate?.(p); } catch { /* nesuportat */ } };
export const alarm = () => { [0, .22, .44].forEach(d => { try { beep(1180, 150, .35, 'square', audio().currentTime + d); } catch { /* */ } }); buzz([200, 90, 200, 90, 200]); };
export const good = () => { beep(880, 70, .2, 'sine'); };
export const bad = () => { beep(196, 160, .22, 'sawtooth'); buzz(70); };

let voice;
export const roVoice = () => { try { const v = speechSynthesis.getVoices(); voice = v.find(x => /^ro/i.test(x.lang)) || null; } catch { voice = null; } return voice; };
export function say(text) { if (muted() || !roVoice()) return false; const u = new SpeechSynthesisUtterance(text); u.voice = voice; u.lang = 'ro-RO'; u.rate = 1.05; speechSynthesis.cancel(); speechSynthesis.speak(u); return true; }
