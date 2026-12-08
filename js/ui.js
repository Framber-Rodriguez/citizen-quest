// Small shared helpers: translation, DOM, speech, sound, confetti.
import { store } from "./store.js";

/** Pick the English or Spanish text. Texts live next to where they are used. */
export const t = (en, es) => (store.es ? es : en);

export const $ = (sel, root = document) => root.querySelector(sel);
export const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

/** Escape text before it goes into HTML (used for anything the learner types). */
export const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

export function shuffle(list) {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}

/** "2027-01-18" -> "January 18, 2027" or "18 de enero de 2027". */
export function fmtDate(iso) {
  const d = new Date(iso + "T12:00:00");
  return d.toLocaleDateString(store.es ? "es-US" : "en-US", { year: "numeric", month: "long", day: "numeric" });
}

export const reducedMotion = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
export const isPhone = () => innerWidth < 960;

/** Scroll an element to the top of the screen on phones (below the sticky app bar). */
export function toTop(el) {
  if (!el || !isPhone()) return;
  const y = el.getBoundingClientRect().top + scrollY - 76;
  window.scrollTo({ top: Math.max(0, y), behavior: reducedMotion() ? "auto" : "smooth" });
}

// ---------- read aloud ----------
let voices = [];
const loadVoices = () => { try { voices = speechSynthesis.getVoices(); } catch { voices = []; } };
if ("speechSynthesis" in window) { loadVoices(); speechSynthesis.onvoiceschanged = loadVoices; }
export const canSpeak = "speechSynthesis" in window;

export function say(text, lang = "en-US", rate = 0.9) {
  if (!canSpeak || !text) return;
  try {
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = lang; u.rate = rate;
    const v = voices.find(v => v.lang.replace("_", "-") === lang) || voices.find(v => v.lang.startsWith(lang.slice(0, 2)));
    if (v) u.voice = v;
    speechSynthesis.speak(u);
  } catch { /* speech not allowed */ }
}
export const sayEs = text => say(text, "es-US");

// ---------- listen (speech recognition, where the browser has it) ----------
const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
export const canListen = !!Recognition;
export function listen(onText, onEnd) {
  if (!Recognition) return null;
  const r = new Recognition();
  r.lang = "en-US"; r.interimResults = false; r.maxAlternatives = 3;
  r.onresult = e => onText([...e.results[0]].map(a => a.transcript));
  r.onerror = () => onEnd?.(true);
  r.onend = () => onEnd?.(false);
  try { r.start(); } catch { onEnd?.(true); }
  return r;
}

// ---------- sounds ----------
let audio;
export function beep(ok) {
  if (!store.sound) return;
  try {
    audio = audio || new (window.AudioContext || window.webkitAudioContext)();
    const now = audio.currentTime;
    (ok ? [523, 659, 784] : [311, 233]).forEach((f, i) => {
      const o = audio.createOscillator(), g = audio.createGain();
      o.type = ok ? "triangle" : "sawtooth"; o.frequency.value = f;
      const s = now + i * 0.11;
      g.gain.setValueAtTime(0.0001, s);
      g.gain.exponentialRampToValueAtTime(0.16, s + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, s + 0.22);
      o.connect(g); g.connect(audio.destination); o.start(s); o.stop(s + 0.25);
    });
  } catch { /* no audio */ }
}

// ---------- confetti ----------
export function confetti() {
  if (reducedMotion()) return;
  const c = document.getElementById("fx"), x = c.getContext("2d");
  c.width = innerWidth; c.height = innerHeight;
  const colors = ["#c8102e", "#1b3fa6", "#f2b705", "#22863a", "#ffffff"];
  const bits = Array.from({ length: 140 }, () => ({
    x: Math.random() * c.width, y: -20 - Math.random() * c.height * 0.5, v: 2 + Math.random() * 4,
    s: 6 + Math.random() * 8, r: Math.random() * 6, c: colors[Math.floor(Math.random() * colors.length)],
  }));
  let f = 0;
  (function frame() {
    x.clearRect(0, 0, c.width, c.height);
    for (const p of bits) {
      p.y += p.v; p.x += Math.sin((f + p.r * 20) / 20) * 1.5; p.r += 0.1;
      x.save(); x.translate(p.x, p.y); x.rotate(p.r); x.fillStyle = p.c; x.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2); x.restore();
    }
    if (++f < 200) requestAnimationFrame(frame); else x.clearRect(0, 0, c.width, c.height);
  })();
}

// ---------- icons (simple line icons, 24x24) ----------
const P = {
  home: '<path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
  cards: '<rect x="3" y="6" width="14" height="14" rx="2"/><path d="M7 3h12a2 2 0 0 1 2 2v12"/>',
  quiz: '<rect x="3" y="3" width="8" height="8" rx="2"/><rect x="13" y="3" width="8" height="8" rx="2"/><rect x="3" y="13" width="8" height="8" rx="2"/><rect x="13" y="13" width="8" height="8" rx="2"/>',
  interview: '<circle cx="9" cy="8" r="4"/><path d="M2 21c1-4 4-6 7-6s6 2 7 6"/><path d="M16 4h6v5h-3l-3 2z"/>',
  english: '<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z"/><path d="M4 21V5M9 8h6M9 12h4"/>',
  guide: '<path d="M8 6h13M8 12h13M8 18h13"/><circle cx="4" cy="6" r="1"/><circle cx="4" cy="12" r="1"/><circle cx="4" cy="18" r="1"/>',
  pin: '<path d="M12 21s7-6.1 7-11.5A7 7 0 0 0 5 9.5C5 14.9 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>',
  sound: '<path d="M4 9h4l5-4v14l-5-4H4z"/><path d="M16 9a4 4 0 0 1 0 6M19 6a8 8 0 0 1 0 12"/>',
  mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>',
  globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.5"/>',
  people: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.8-3.6 3.4-5.5 6.5-5.5s5.7 1.9 6.5 5.5"/><circle cx="17" cy="9" r="2.5"/><path d="M17 14.5c2.3 0 4 1.5 4.5 4"/>',
  menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
  check: '<path d="M5 12.5l4.5 4.5L19 7"/>',
  arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.01"/>',
  people: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.8-3.6 3.4-5.5 6.5-5.5s5.7 1.9 6.5 5.5"/><circle cx="17" cy="9" r="2.5"/><path d="M17 14.5c2.3 0 4 1.5 4.5 4"/>',
  menu: '<circle cx="5" cy="12" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="19" cy="12" r="1.6"/>',
  check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  print: '<path d="M6 9V3h12v6M6 18H4v-7h16v7h-2"/><rect x="6" y="14" width="12" height="7"/>',
};
export const icon = name => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[name] || ""}</svg>`;

// Answer-tile shapes for the quiz (star, circle, square, triangle).
export const SHAPES = [
  '<svg viewBox="0 0 34 34" aria-hidden="true"><path d="M17 3l4.2 8.6 9.4 1.3-6.8 6.6 1.6 9.4L17 24.5l-8.4 4.4 1.6-9.4-6.8-6.6 9.4-1.3z" fill="#fff"/></svg>',
  '<svg viewBox="0 0 34 34" aria-hidden="true"><circle cx="17" cy="17" r="13" fill="#fff"/></svg>',
  '<svg viewBox="0 0 34 34" aria-hidden="true"><rect x="5" y="5" width="24" height="24" rx="3" fill="#fff"/></svg>',
  '<svg viewBox="0 0 34 34" aria-hidden="true"><path d="M17 4l14 25H3z" fill="#fff"/></svg>',
];
