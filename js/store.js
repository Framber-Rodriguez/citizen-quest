// Saved progress and settings, kept in this browser (localStorage).
// If the learner signs in with Google, js/cloud.js also copies progress to their account.
const KEY = "citizen-quest-v2";

const DEFAULTS = {
  m: {},          // civics mastery per question number: 0 (learning) .. 3 (learned)
  e: {},          // English practice per sentence: { r: reading ok count, w: writing ok count }
  pts: 0,         // quiz points
  best: 0,        // best practice-interview score
  es: null,       // Spanish help on/off (null = follow the device language)
  zip: "",
  state: "",      // two-letter code, e.g. "TX"
  rep: "",        // the learner's U.S. representative, typed by them
  auto: false,    // read questions out loud
  sound: true,
  timer: true,
  welcomed: false,
  last: "",       // last study screen, for "continue where you left off"
  quizzes: 0,     // quiz games finished
  interviews: 0,  // practice interviews finished
  share: true,    // send anonymous usage counts (no name, no email, no ZIP)
  vid: "",        // random ID for this device, used only to count devices
  pinged: false,  // this device has been counted
  lastPing: "",   // day this device was last counted (YYYY-MM-DD)
};

export const store = { ...DEFAULTS };
try { Object.assign(store, JSON.parse(localStorage.getItem(KEY) || "{}")); } catch { /* private mode */ }
if (store.es === null) store.es = /^es\b/i.test(navigator.language || "");
if (!store.vid) store.vid = (crypto.randomUUID?.() || Math.random().toString(36).slice(2) + Date.now().toString(36)).replace(/-/g, "").slice(0, 32);

const listeners = new Set();
/** Run fn after every save (used to copy progress to the learner's account). */
export const onSave = fn => listeners.add(fn);

export function save() {
  try { localStorage.setItem(KEY, JSON.stringify(store)); } catch { /* storage full or blocked */ }
  listeners.forEach(fn => { try { fn(); } catch { /* ignore */ } });
}

export function resetProgress() {
  store.m = {}; store.e = {}; store.pts = 0; store.best = 0; store.quizzes = 0; store.interviews = 0; save();
}

/** Record a civics answer: right moves a star up, wrong sends it back to "learning". */
export function mark(n, ok) {
  const l = store.m[n];
  store.m[n] = ok ? Math.min(3, (l ?? 0) + 1) : 0;
  save();
}

export const learnedCount = () => Object.values(store.m).filter(v => v >= 3).length;

/** The parts of the store that are progress (saved to the learner's account when signed in). */
export const PROGRESS_KEYS = ["m", "e", "pts", "best", "quizzes", "interviews", "state", "rep", "last"]; // never the ZIP code
