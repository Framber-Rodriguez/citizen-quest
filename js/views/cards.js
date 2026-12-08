// Flashcards: see the question, think, show the answer, then say if you knew it.
import { store, mark } from "../store.js";
import { t, esc, icon, shuffle, say, sayEs, canSpeak, toTop, $ } from "../ui.js";
import { CIVICS } from "../data/civics.js";
import { resolve, stateQuestions } from "../officials.js";
import { meta, question, answer, speakText } from "../card.js";

const state = { deck: "all", order: [], i: 0, open: false };

function build(deck) {
  let list = CIVICS;
  if (deck === "government" || deck === "history" || deck === "symbols") list = list.filter(x => x.cat === deck);
  if (deck === "state") list = list.filter(x => stateQuestions.has(x.n));
  if (deck === "new") list = list.filter(x => (store.m[x.n] ?? -1) < 3);
  if (!list.length) list = CIVICS;
  state.deck = deck;
  state.order = deck === "shuffle" ? shuffle(list.map(x => x.n)) : list.map(x => x.n);
  state.i = 0; state.open = false;
}

/** Open the deck at a given question (used by the star board). */
export function openAt(n) {
  build("all");
  state.i = Math.max(0, state.order.indexOf(n));
  state.open = true;
}

export function render(root) {
  if (!state.order.length) build("all");
  const decks = [
    ["all", t("All 128 in order", "Las 128 en orden")],
    ["shuffle", t("All, mixed up", "Todas, mezcladas")],
    ["new", t("Not learned yet", "Las que no sé todavía")],
    ["government", t("Government (1–72)", "Gobierno (1–72)")],
    ["history", t("History (73–118)", "Historia (73–118)")],
    ["symbols", t("Symbols & holidays (119–128)", "Símbolos y días festivos (119–128)")],
    ["state", t("My state questions", "Preguntas de mi estado")],
  ];
  root.innerHTML = `
    <div class="stage">
      <div class="pagehead"><h1>${t("Flashcards", "Tarjetas")}</h1><p>${t("Read the question. Think of the answer. Then tap “Show answer”.", "Lee la pregunta. Piensa la respuesta. Luego toca “Ver respuesta”.")}</p></div>
      <div class="toolbar">
        <label class="sr" for="deck">${t("Which cards", "Qué tarjetas")}</label>
        <select id="deck" class="input">${decks.map(([v, l]) => `<option value="${v}" ${v === state.deck ? "selected" : ""}>${l}</option>`).join("")}</select>
        <span class="spacer"></span>
        <span class="muted small" id="count"></span>
      </div>
      <div id="card"></div>
    </div>`;
  $("#deck", root).onchange = e => { build(e.target.value); draw(root); };
  draw(root);
}

function draw(root) {
  const n = state.order[state.i];
  const x = resolve(CIVICS[n - 1]);
  $("#count", root).textContent = `${state.i + 1} / ${state.order.length}`;
  const stars = store.m[n] ?? -1;
  const speak = canSpeak ? `<div class="row" style="margin-top:12px">
      <button class="btn ghost" data-say="en">${icon("sound")} ${t("Listen", "Escuchar")}</button>
      ${store.es ? `<button class="btn es" data-say="es">${icon("sound")} Español</button>` : ""}
    </div>` : "";

  $("#card", root).innerHTML = `
    <article class="qcard" aria-live="polite">
      ${meta(x)}
      ${question(x)}
      ${state.open ? answer(x) : `<p class="hint">${t("Think of the answer first.", "Primero piensa la respuesta.")}</p>`}
      ${speak}
      <p class="muted small" style="margin-top:12px">${stars < 0 ? t("New card", "Tarjeta nueva") : `${t("Stars", "Estrellas")}: ${"★".repeat(stars)}${"☆".repeat(3 - stars)}`}</p>
    </article>
    <div class="actions sticky">
      ${state.open ? `
        <div class="two">
          <button class="btn soft-bad big" data-k="no">${t("Still learning", "Todavía no")}</button>
          <button class="btn good big" data-k="yes">${t("I knew it!", "¡La sabía!")}</button>
        </div>` : `
        <div class="nav3">
          <button class="btn ghost" data-k="prev" ${state.i === 0 ? "disabled" : ""} aria-label="${t("Previous", "Anterior")}">‹ ${t("Back", "Atrás")}</button>
          <button class="btn primary big" data-k="show">${t("Show answer", "Ver respuesta")}</button>
          <button class="btn ghost" data-k="next" aria-label="${t("Skip", "Saltar")}">${t("Skip", "Saltar")} ›</button>
        </div>`}
    </div>`;

  if (store.auto) say(speakText(x, state.open, false));
  root.querySelectorAll("[data-say]").forEach(b => b.onclick = () => b.dataset.say === "es" ? sayEs(speakText(x, state.open, true)) : say(speakText(x, state.open, false)));
  root.querySelectorAll("[data-k]").forEach(b => b.onclick = () => {
    const k = b.dataset.k;
    if (k === "show") { state.open = true; draw(root); return; }
    if (k === "yes" || k === "no") mark(n, k === "yes");
    if (k === "prev") state.i = Math.max(0, state.i - 1);
    else state.i = (state.i + 1) % state.order.length;
    state.open = false;
    draw(root);
    toTop($("#card", root));
  });
}

