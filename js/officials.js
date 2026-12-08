// Turns the learner's state into answers for questions 23, 29, 61 and 62,
// switching to the 2026 election winners on the day they take office.
import { STATES, STATE_TIPS, SENATE_CHANGE } from "./data/states.js";
import { CIVICS } from "./data/civics.js";
import { store } from "./store.js";
import { t, fmtDate, shuffle } from "./ui.js";

const dayNum = d => d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate();
const reached = (iso, now) => dayNum(now) >= Number(iso.replaceAll("-", ""));

/** Officials for a state on a given day. Returns null when no state is chosen. */
export function officials(code = store.state, now = new Date()) {
  const s = STATES[code];
  if (!s) return null;
  const o = { ...s, code };
  if (s.senators) {
    const after = s.senators27 && reached(SENATE_CHANGE, now);
    o.sen = after ? s.senators27 : s.senators;
    o.senNext = s.senators27 && !after ? s.senators27 : null;
  }
  if (s.governor) {
    o.gov = s.governor;
    if (s.governor27) {
      if (reached(s.governor27[1], now)) o.gov = s.governor27[0];
      else o.govNext = { name: s.governor27[0], from: s.governor27[1] };
    }
  }
  return o;
}

export const placeName = o => (store.es ? o.es : o.name);

const others = (code, pick) => shuffle(Object.entries(STATES).filter(([c, s]) => c !== code && s.kind === "state").map(([, s]) => pick(s)));

/**
 * A civics question with everything resolved for the learner:
 * a/alt/wrong (English), es.a/es.wrong (Spanish), note/esNote, tip/esTip, and ok=false if it
 * cannot be asked yet (no state chosen, or no representative typed in).
 */
export function resolve(item) {
  const r = { ...item, wrong: [...item.wrong], es: { ...item.es, wrong: [...item.es.wrong] }, note: "", esNote: "", ok: true };
  const o = officials();
  const tip = STATE_TIPS[store.state]?.[item.n];
  if (tip) { r.tip = tip[0]; r.esTip = tip[1]; }
  if (item.n === 30) speaker(r);
  if (!item.a.startsWith("@")) return r;

  const set = (en, es, wrong) => { r.a = en; r.es.a = es; r.wrong = wrong; r.es.wrong = wrong; };
  if (!o) {
    set("Depends on where you live", "Depende de dónde vives", []);
    r.note = "Enter your ZIP code in “My state” to see your answer.";
    r.esNote = "Escribe tu código postal en “Mi estado” para ver tu respuesta.";
    r.ok = false;
    return r;
  }
  const place = o.name, lugar = o.es;
  const kind = o.kind;

  if (item.a === "@SENATOR") {
    if (kind !== "state") {
      set(`${place} has no U.S. senators`, `${lugar} no tiene senadores de EE. UU.`, ["Two senators, like every state", ...others(o.code, s => s.senators[0]).slice(0, 2)]);
      r.es.wrong = ["Dos senadores, como todos los estados", ...r.wrong.slice(1)];
    } else {
      set(o.sen[0], o.sen[0], [...others(o.code, s => s.senators[1]).slice(0, 2), o.gov]);
      r.alt = `${o.sen[1]} (${place}’s other senator)`;
      if (o.senNext) {
        r.note = `On ${fmtDate(SENATE_CHANGE)} the new Senate starts. From then, your senators are ${o.senNext.join(" and ")}.`;
        r.esNote = `El ${fmtDate(SENATE_CHANGE)} empieza el nuevo Senado. Desde entonces, tus senadores son ${o.senNext.join(" y ")}.`;
      }
      if (o.note27) { r.note += (r.note ? " " : "") + o.note27[0]; r.esNote += (r.esNote ? " " : "") + o.note27[1]; }
    }
  }
  if (item.a === "@GOVERNOR") {
    if (kind === "dc") {
      set("D.C. does not have a governor", "D.C. no tiene gobernador", others(o.code, s => s.governor).slice(0, 3));
    } else {
      set(o.gov, o.gov, [...others(o.code, s => s.governor).slice(0, 2), o.sen?.[0] || others(o.code, s => s.governor)[2]]);
      if (o.govNext) {
        r.note = `${o.govNext.name} won the 2026 election and takes office on ${fmtDate(o.govNext.from)}. Answer with whoever is governor on your interview day.`;
        r.esNote = `${o.govNext.name} ganó la elección de 2026 y toma el cargo el ${fmtDate(o.govNext.from)}. Contesta con quien sea gobernador el día de tu entrevista.`;
      }
    }
  }
  if (item.a === "@CAPITAL") {
    if (kind === "dc") {
      set("D.C. is not a state and does not have a capital", "D.C. no es un estado y no tiene capital", ["Washington", "Georgetown", "Richmond"]);
    } else {
      set(o.capital, o.capital, [o.city, ...others(o.code, s => s.capital).slice(0, 2)]);
      if (kind === "territory") { r.note = "Name the capital of your territory."; r.esNote = "Di la capital de tu territorio."; }
    }
  }
  if (item.a === "@REPRESENTATIVE") {
    if (kind !== "state") {
      set(`${place} has no voting representative in Congress`, `${lugar} no tiene representante con voto en el Congreso`, others(o.code, s => s.senators[0]).slice(0, 3));
      r.note = "You may also name your nonvoting Delegate (or Resident Commissioner).";
      r.esNote = "También puedes decir el nombre de tu Delegado sin voto (o Comisionado Residente).";
    } else if (store.rep.trim()) {
      set(store.rep.trim(), store.rep.trim(), others(o.code, s => s.senators[1]).slice(0, 3));
      r.note = "Your representative depends on your home address. You typed this name in “My state”.";
      r.esNote = "Tu representante depende de la dirección de tu casa. Escribiste este nombre en “Mi estado”.";
    } else {
      set("Depends on your home address", "Depende de la dirección de tu casa", []);
      r.note = "Look up your representative at house.gov by ZIP code, then type the name in “My state”.";
      r.esNote = "Busca a tu representante en house.gov con tu código postal y escribe el nombre en “Mi estado”.";
      r.ok = false;
    }
  }
  return r;
}

// Question 30: Democrats won the House in November 2026, so the new House picks a Speaker on January 3, 2027.
// Hakeem Jeffries is expected; if the vote goes differently, change NEXT_SPEAKER (see docs/UPDATING.md).
const NEXT_SPEAKER = "Hakeem Jeffries";
function speaker(r, now = new Date()) {
  if (reached(SENATE_CHANGE, now)) {
    r.a = r.es.a = NEXT_SPEAKER;
    r.wrong = r.es.wrong = ["Mike Johnson", "Chuck Schumer", "John Roberts"];
    r.note = `The new House chose its Speaker on ${fmtDate(SENATE_CHANGE)}. Answer with whoever is Speaker on your interview day.`;
    r.esNote = `La nueva Cámara eligió a su Speaker el ${fmtDate(SENATE_CHANGE)}. Contesta con quien sea Speaker el día de tu entrevista.`;
  } else {
    r.note = `A new House starts on ${fmtDate(SENATE_CHANGE)} and will choose a new Speaker (most likely ${NEXT_SPEAKER}). Answer with whoever is Speaker on your interview day.`;
    r.esNote = `Una nueva Cámara empieza el ${fmtDate(SENATE_CHANGE)} y elegirá un nuevo Speaker (muy probablemente ${NEXT_SPEAKER}). Contesta con quien sea Speaker el día de tu entrevista.`;
  }
}

export const allResolved = () => CIVICS.map(resolve);
export const stateQuestions = new Set([23, 29, 61, 62]);
export const catName = c => ({ government: t("American Government", "Gobierno estadounidense"), history: t("American History", "Historia estadounidense"), symbols: t("Symbols and Holidays", "Símbolos y días festivos") }[c]);
