// Checks the question and state data: node scripts/check-data.mjs
// Runs on every push (see .github/workflows/check.yml).
globalThis.localStorage = { getItem: () => null, setItem() {} };
if (!globalThis.navigator) Object.defineProperty(globalThis, "navigator", { value: { language: "en-US" } });
globalThis.window = globalThis;
globalThis.matchMedia = () => ({ matches: false });

const { CIVICS } = await import("../js/data/civics.js");
const { STATES, STATE_TIPS } = await import("../js/data/states.js");
const { stateFromZip } = await import("../js/data/zip.js");
const { PAIRS, READING_WORDS, WRITING_WORDS } = await import("../js/data/english.js");
const { store } = await import("../js/store.js");
const { resolve, officials } = await import("../js/officials.js");

const problems = [];
const fail = m => problems.push(m);

// Civics questions
if (CIVICS.length !== 128) fail(`expected 128 questions, found ${CIVICS.length}`);
CIVICS.forEach((x, i) => {
  if (x.n !== i + 1) fail(`question ${i + 1} has number ${x.n}`);
  if (!["government", "history", "symbols"].includes(x.cat)) fail(`Q${x.n}: bad category`);
  for (const k of ["q", "a", "easy"]) if (!x[k]) fail(`Q${x.n}: missing ${k}`);
  if (!x.es?.q || !x.es?.easy) fail(`Q${x.n}: missing Spanish`);
  if (!x.a.startsWith("@")) {
    if (x.wrong?.length !== 3) fail(`Q${x.n}: needs 3 wrong choices`);
    if (x.es.wrong?.length !== 3) fail(`Q${x.n}: needs 3 Spanish wrong choices`);
    if (x.wrong.includes(x.a)) fail(`Q${x.n}: a wrong choice equals the answer`);
  }
});

// States, D.C. and territories
const iso = /^\d{4}-\d{2}-\d{2}$/;
for (const [code, s] of Object.entries(STATES)) {
  if (!s.name || !s.es) fail(`${code}: missing name`);
  if (s.kind === "state") {
    if (s.senators?.length !== 2) fail(`${code}: needs 2 senators`);
    if (s.senators27 && s.senators27.length !== 2) fail(`${code}: senators27 needs 2 names`);
    if (!s.governor || !s.capital) fail(`${code}: missing governor or capital`);
  }
  if (s.governor27 && !iso.test(s.governor27[1])) fail(`${code}: bad governor27 date`);
  for (const date of [new Date("2026-12-07T12:00"), new Date("2027-02-01T12:00")]) {
    store.state = code; store.rep = "Jane Doe";
    for (const n of [23, 29, 61, 62]) {
      const r = resolve(CIVICS[n - 1]);
      if (!r.ok || !r.a || r.a.startsWith("@") || r.a === "undefined") fail(`${code} Q${n}: no answer`);
      if (r.wrong.some(w => !w || w === r.a)) fail(`${code} Q${n}: bad wrong choices`);
    }
    void officials(code, date);
  }
}
const count = Object.keys(STATES).length;
if (count !== 56) fail(`expected 50 states + D.C. + 5 territories = 56, found ${count}`);
for (const code of Object.keys(STATE_TIPS)) if (!STATES[code]) fail(`tip for unknown state ${code}`);

// ZIP codes
const zips = { "35203": "AL", "99501": "AK", "85001": "AZ", "72201": "AR", "90012": "CA", "80202": "CO", "06103": "CT", "19901": "DE", "20001": "DC", "32301": "FL",
  "30303": "GA", "96813": "HI", "83702": "ID", "60601": "IL", "46204": "IN", "50309": "IA", "66603": "KS", "40601": "KY", "70112": "LA", "04330": "ME",
  "21401": "MD", "02108": "MA", "48933": "MI", "55102": "MN", "39201": "MS", "65101": "MO", "59601": "MT", "68508": "NE", "89701": "NV", "03301": "NH",
  "08608": "NJ", "87501": "NM", "10001": "NY", "27601": "NC", "58501": "ND", "43215": "OH", "73102": "OK", "97301": "OR", "17101": "PA", "02903": "RI",
  "29201": "SC", "57501": "SD", "37219": "TN", "78701": "TX", "84111": "UT", "05602": "VT", "23219": "VA", "98501": "WA", "25301": "WV", "53703": "WI",
  "82001": "WY", "00901": "PR", "00802": "VI", "96910": "GU", "96950": "MP", "96799": "AS", "73301": "TX", "88510": "TX", "20101": "VA", "05501": "MA" };
for (const [z, want] of Object.entries(zips)) { const got = stateFromZip(z); if (got !== want) fail(`ZIP ${z}: expected ${want}, got ${got || "nothing"}`); }

// English sentences use only words from the official lists (plus number words)
const vocab = new Set();
for (const list of [...Object.values(READING_WORDS), ...Object.values(WRITING_WORDS)]) for (const w of list) for (const p of w.toLowerCase().split(/[\/\s,]+/)) vocab.add(p.replace(/[’'.]/g, ""));
PAIRS.forEach((p, i) => {
  if (!p.read || !p.write || p.es?.length !== 2) fail(`English pair ${i + 1}: incomplete`);
  for (const w of p.write.toLowerCase().split(/[\s,]+/)) { const k = w.replace(/[’'.?]/g, "").replace(/s$/, ""); if (k && !vocab.has(k) && !vocab.has(k + "s") && !vocab.has(w.replace(/[.,?’']/g, ""))) fail(`English pair ${i + 1}: "${w}" is not on the writing/reading lists`); }
});

if (problems.length) { console.error(problems.map(p => "✗ " + p).join("\n")); console.error(`\n${problems.length} problem(s)`); process.exit(1); }
console.log(`✓ ${CIVICS.length} civics questions, ${count} places, ${Object.keys(zips).length} ZIP samples, ${PAIRS.length} English sentence pairs — all good`);
