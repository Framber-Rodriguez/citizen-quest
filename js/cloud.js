// Firebase: optional Google sign-in (progress saved to the learner's account)
// and anonymous usage counts (how many devices use the app, and what they finish).
//
// What is counted (only when "Share anonymous usage counts" is on):
//   visitors/{random device ID}: first day, last day, state code, language, phone or computer, signed in or not
//   events/{auto ID}: quiz_done, interview_done, interview_passed, english_round, english_passed
// No names, emails or ZIP codes are ever put in the counts.
// Signed-in learners: users/{uid} holds their progress, readable only by them.
import { FIREBASE_CONFIG } from "./firebase-config.js";
import { store, save, onSave, PROGRESS_KEYS } from "./store.js";

const SDK = "https://www.gstatic.com/firebasejs/13.4.0/";
export const cloudReady = !!FIREBASE_CONFIG.apiKey;

let fb = null;          // Promise of { A, F, auth, db }
let user = null;        // signed-in Firebase user, or null
const userListeners = new Set();

function load() {
  if (!cloudReady) return Promise.resolve(null);
  fb ||= Promise.all([import(SDK + "firebase-app.js"), import(SDK + "firebase-auth.js"), import(SDK + "firebase-firestore.js")])
    .then(([{ initializeApp }, A, F]) => {
      const app = initializeApp(FIREBASE_CONFIG);
      return { A, F, auth: A.getAuth(app), db: F.getFirestore(app) };
    })
    .catch(() => { fb = null; return null; });
  return fb;
}

const today = () => new Date().toISOString().slice(0, 10);
const device = () => (innerWidth < 960 ? "phone" : "computer");

// ---------- anonymous counts ----------
async function ping(force) {
  if (!store.share || !navigator.onLine) return;
  if (!force && store.lastPing === today()) return;
  const c = await load(); if (!c) return;
  const { F, db } = c;
  const ref = F.doc(db, "visitors", store.vid);
  const data = { last: F.serverTimestamp(), state: store.state || "", lang: store.es ? "es" : "en", device: device(), signedIn: !!user };
  try {
    if (store.pinged) await F.updateDoc(ref, data);
    else {
      try { await F.setDoc(ref, { ...data, first: F.serverTimestamp() }); }
      catch { await F.updateDoc(ref, data); } // already counted from an earlier visit
      store.pinged = true;
    }
    store.lastPing = today(); save();
  } catch { /* offline or blocked: try again next visit */ }
}

/** Count something the learner finished (anonymous). */
export async function track(kind) {
  if (!store.share || !navigator.onLine) return;
  const c = await load(); if (!c) return;
  try { await c.F.addDoc(c.F.collection(c.db, "events"), { kind, at: c.F.serverTimestamp(), state: store.state || "", vid: store.vid }); } catch { /* ignore */ }
}

// ---------- sign-in ----------
export const currentUser = () => user;
export const onUser = fn => { userListeners.add(fn); };

export async function signIn() {
  const c = await load();
  if (!c) throw new Error("offline");
  const provider = new c.A.GoogleAuthProvider();
  provider.setCustomParameters({ prompt: "select_account" });
  try { await c.A.signInWithPopup(c.auth, provider); }
  catch (e) {
    if (["auth/popup-blocked", "auth/operation-not-supported-in-this-environment", "auth/cancelled-popup-request"].includes(e.code)) await c.A.signInWithRedirect(c.auth, provider);
    else if (e.code !== "auth/popup-closed-by-user") throw e;
  }
}

export async function signOutUser() {
  const c = await load();
  if (c) await c.A.signOut(c.auth);
}

/** Combine progress from the account with progress on this device: keep the best of each. */
function merge(remote = {}) {
  for (const [n, l] of Object.entries(remote.m || {})) store.m[n] = Math.max(store.m[n] ?? -1, l);
  for (const [i, v] of Object.entries(remote.e || {})) {
    const l = (store.e[i] ||= { r: 0, w: 0 });
    l.r = Math.max(l.r || 0, v.r || 0); l.w = Math.max(l.w || 0, v.w || 0);
  }
  for (const k of ["pts", "best", "quizzes", "interviews"]) store[k] = Math.max(store[k] || 0, remote[k] || 0);
  for (const k of ["state", "rep", "last"]) if (!store[k] && remote[k]) store[k] = remote[k];
}

let pushTimer = null, pulling = false;
function schedulePush() {
  if (!user || pulling) return;
  clearTimeout(pushTimer);
  pushTimer = setTimeout(push, 2500);
}
async function push() {
  const c = await load(); if (!c || !user) return;
  const progress = Object.fromEntries(PROGRESS_KEYS.map(k => [k, store[k]]));
  try { await c.F.setDoc(c.F.doc(c.db, "users", user.uid), { progress, updated: c.F.serverTimestamp() }); } catch { /* try again on next save */ }
}

/** Start Firebase in the background. onChange runs when sign-in state or synced progress changes. */
export async function startCloud(onChange) {
  if (!cloudReady) return;
  onSave(schedulePush);
  const c = await load(); if (!c) return;
  c.A.getRedirectResult(c.auth).catch(() => {});
  c.A.onAuthStateChanged(c.auth, async u => {
    const was = user?.uid;
    user = u;
    if (u && u.uid !== was) {
      pulling = true;
      try {
        const snap = await c.F.getDoc(c.F.doc(c.db, "users", u.uid));
        if (snap.exists()) merge(snap.data().progress);
      } catch { /* offline */ }
      pulling = false;
      save(); push();
      ping(true); // record that this device signed in
    }
    userListeners.forEach(fn => fn(u));
    onChange?.();
  });
  ping(false);
}

// ---------- public numbers for the "Community" page ----------
export async function getStats() {
  const c = await load(); if (!c) return null;
  const { F, db } = c;
  const visitors = F.collection(db, "visitors"), events = F.collection(db, "events");
  const count = q => F.getCountFromServer(q).then(s => s.data().count).catch(() => null);
  const since = days => F.Timestamp.fromDate(new Date(Date.now() - days * 864e5));
  const kinds = ["quiz_done", "interview_done", "interview_passed", "english_round", "english_passed"];
  const [total, month, week, today_, signedIn, ...done] = await Promise.all([
    count(visitors),
    count(F.query(visitors, F.where("last", ">=", since(30)))),
    count(F.query(visitors, F.where("last", ">=", since(7)))),
    count(F.query(visitors, F.where("last", ">=", since(1)))),
    count(F.query(visitors, F.where("signedIn", "==", true))),
    ...kinds.map(k => count(F.query(events, F.where("kind", "==", k)))),
  ]);
  return { total, month, week, today: today_, signedIn, done: Object.fromEntries(kinds.map((k, i) => [k, done[i]])) };
}

/** Devices per state (for the map list on the Community page). */
export async function getStateCounts(codes) {
  const c = await load(); if (!c) return null;
  const { F, db } = c;
  const visitors = F.collection(db, "visitors");
  const counts = await Promise.all(codes.map(code => F.getCountFromServer(F.query(visitors, F.where("state", "==", code))).then(s => s.data().count).catch(() => 0)));
  return Object.fromEntries(codes.map((code, i) => [code, counts[i]]));
}
