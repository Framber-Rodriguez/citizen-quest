// Saved progress and settings. Everything stays in this browser (localStorage); nothing is uploaded.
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
};

export const store = { ...DEFAULTS };
try { Object.assign(store, JSON.parse(localStorage.getItem(KEY) || "{}")); } catch { /* private mode */ }
if (store.es === null) store.es = /^es\b/i.test(navigator.language || "");

export function save() {
  try { localStorage.setItem(KEY, JSON.stringify(store)); } catch { /* storage full or blocked */ }
}

export function resetProgress() {
  store.m = {}; store.e = {}; store.pts = 0; store.best = 0; save();
}

/** Record a civics answer: right moves a star up, wrong sends it back to "learning". */
export function mark(n, ok) {
  const l = store.m[n];
  store.m[n] = ok ? Math.min(3, (l ?? 0) + 1) : 0;
  save();
}

export const learnedCount = () => Object.values(store.m).filter(v => v >= 3).length;
