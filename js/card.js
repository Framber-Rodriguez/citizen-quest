// Pieces of the question card shared by flashcards, quiz, interview and study guide.
import { store } from "./store.js";
import { t, esc } from "./ui.js";
import { catName, stateQuestions, officials, placeName } from "./officials.js";

const esLine = (es, en) => (store.es && es && es !== en ? `<div class="es">${esc(es)}</div>` : "");

export function meta(x, label) {
  const o = officials();
  const state = stateQuestions.has(x.n) ? `<span class="badge state">${o ? esc(placeName(o)) : t("Your state", "Tu estado")}</span>` : "";
  return `<div class="qmeta"><span class="num">${label ?? t("Question ", "Pregunta ") + x.n}</span><span class="badge">${catName(x.cat)}</span>${state}</div>`;
}

export const question = x => `<div class="qtext">${esc(x.q)}</div>${esLine(x.es.q, x.q)}`;

export function answer(x) {
  return `<div class="ans">${esc(x.a)}</div>${esLine(x.es.a, x.a)}`
    + (x.alt ? `<p class="also"><b>${t("Other answers that also count:", "Otras respuestas que también cuentan (en inglés):")}</b> ${esc(x.alt)}</p>` : "")
    + `<div class="easy"><b>${t("In easy words", "En palabras fáciles")}</b>${esc(store.es ? x.es.easy || x.easy : x.easy)}</div>`
    + (x.tip ? `<div class="tip"><b>${t("Local fact:", "Dato local:")}</b> ${esc(store.es ? x.esTip : x.tip)}</div>` : "")
    + (x.note ? `<p class="note">${esc(store.es ? x.esNote : x.note)}</p>` : "");
}

/** Text to read aloud for a card, in English or Spanish. */
export const speakText = (x, withAnswer, spanish) => spanish
  ? (x.es.q || x.q) + (withAnswer ? " ... " + (x.es.a || x.a) + ". " + (x.es.easy || "") : "")
  : x.q + (withAnswer ? " ... " + x.a + "." : "");
