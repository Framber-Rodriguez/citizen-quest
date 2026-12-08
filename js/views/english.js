// English test practice: reading out loud, writing what you hear, and the official word lists.
import { store, save } from "../store.js";
import { t, esc, icon, shuffle, say, canSpeak, canListen, listen, beep, confetti, toTop, $ } from "../ui.js";
import { PAIRS, READING_WORDS, WRITING_WORDS, GROUP_ES, WORD_ES } from "../data/english.js";
import { track } from "../cloud.js";

const ui = { tab: "read", round: null };

// ---------- matching ----------
/** Lower-case words without punctuation; "D.C." -> "dc"; numbers written as words count the same as digits. */
export function words(s) {
  let x = String(s).toLowerCase().replace(/[’']/g, "'").replace(/d\.\s?c\./g, "dc").replace(/u\.\s?s\./g, "us");
  x = x.replace(/one hundred/g, "100").replace(/\bfifty\b/g, "50");
  return x.replace(/[^a-z0-9' ]+/g, " ").split(/\s+/).filter(Boolean);
}

/** Word-by-word comparison (longest common subsequence). */
export function diff(target, typed) {
  const a = words(target), b = words(typed);
  const L = Array.from({ length: a.length + 1 }, () => new Array(b.length + 1).fill(0));
  for (let i = a.length - 1; i >= 0; i--) for (let j = b.length - 1; j >= 0; j--) L[i][j] = a[i] === b[j] ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1]);
  const out = []; let i = 0, j = 0;
  while (i < a.length || j < b.length) {
    if (i < a.length && j < b.length && a[i] === b[j]) { out.push(["ok", a[i]]); i++; j++; }
    else if (j < b.length && (i >= a.length || L[i][j + 1] >= L[i + 1][j])) { out.push(["extra", b[j]]); j++; }
    else { out.push(["miss", a[i]]); i++; }
  }
  return { out, exact: out.every(([k]) => k === "ok") };
}

const rec = i => (store.e[i] ||= { r: 0, w: 0 });

function newRound(kind) {
  // The officer gives up to 3 sentences; you pass with one right. Unpracticed sentences come first.
  const order = shuffle(PAIRS.map((_, i) => i)).sort((a, b) => ((store.e[a]?.[kind] || 0) - (store.e[b]?.[kind] || 0)));
  ui.round = { kind, list: order.slice(0, 3), i: 0, results: [], heard: null, typed: "", checked: null };
}

export function render(root) {
  const tabs = [["read", t("Reading", "Lectura")], ["write", t("Writing", "Escritura")], ["words", t("Word lists", "Listas de palabras")]];
  root.innerHTML = `
    <div class="stage">
      <div class="pagehead"><h1>${t("English test", "Examen de inglés")}</h1><p>${t(`Practice ${PAIRS.length} reading questions and ${PAIRS.length} writing sentences. They use only the words on the official USCIS lists.`, `Practica ${PAIRS.length} preguntas para leer y ${PAIRS.length} oraciones para escribir. Usan solo las palabras de las listas oficiales de USCIS.`)}</p></div>
      <div class="seg" role="tablist">${tabs.map(([k, l]) => `<button role="tab" aria-selected="${ui.tab === k}" class="${ui.tab === k ? "on" : ""}" data-tab="${k}">${l}</button>`).join("")}</div>
      <div id="pane" style="margin-top:16px"></div>
    </div>`;
  root.querySelectorAll("[data-tab]").forEach(b => b.onclick = () => { ui.tab = b.dataset.tab; ui.round = null; render(root); });
  const pane = $("#pane", root);
  if (ui.tab === "words") return renderWords(pane);
  if (!ui.round || ui.round.kind !== (ui.tab === "read" ? "r" : "w")) newRound(ui.tab === "read" ? "r" : "w");
  if (ui.round.i >= ui.round.list.length) return renderRoundEnd(pane, root);
  ui.tab === "read" ? renderRead(pane, root) : renderWrite(pane, root);
}

function header(r) {
  return `<div class="statusline"><span>${t("Sentence", "Oración")} ${r.i + 1} ${t("of", "de")} ${r.list.length}</span><span class="spacer"></span>
    <span class="dots" style="margin:0">${r.list.map((_, k) => `<i class="${r.results[k] === true ? "y" : r.results[k] === false ? "n" : ""}"></i>`).join("")}</span></div>`;
}

function next(root, ok) {
  const r = ui.round, idx = r.list[r.i];
  if (ok) { rec(idx)[r.kind]++; save(); }
  r.results[r.i] = ok; beep(ok);
  r.i++; r.heard = null; r.typed = ""; r.checked = null;
  if (ok) r.done = true;        // one right sentence passes, like the real test
  if (r.done) r.i = r.list.length;
  render(root); window.scrollTo({ top: 0 });
}

// ---------- reading ----------
function renderRead(pane, root) {
  const r = ui.round, p = PAIRS[r.list[r.i]];
  const heardWords = r.heard ? words(r.heard) : null;
  pane.innerHTML = `
    ${header(r)}
    <article class="qcard">
      <p class="muted">${t("Read this sentence out loud:", "Lee esta oración en voz alta:")}</p>
      <div class="sentence">${p.read.split(" ").map(w => `<button class="w ${heardWords ? (heardWords.includes(words(w)[0]) ? "ok" : "miss") : ""}" data-w="${esc(w)}">${esc(w)}</button>`).join(" ")}</div>
      <p class="hint">${t("Tap a word to hear it.", "Toca una palabra para escucharla.")}</p>
      ${store.es ? `<details><summary class="muted small">${t("What does it mean?", "¿Qué significa?")}</summary><div class="es">${esc(p.es[0])}</div></details>` : ""}
      <div class="row" style="margin-top:14px">
        ${canSpeak ? `<button class="btn ghost" id="hear">${icon("sound")} ${t("Hear it", "Escucharla")}</button>` : ""}
        ${canListen ? `<button class="btn blue" id="mic">${icon("mic")} ${t("Read to the app", "Leerle a la app")}</button>` : ""}
      </div>
      ${r.heard !== null ? `<div class="heard"><b>${t("The app heard:", "La app escuchó:")}</b> “${esc(r.heard || "…")}”</div>` : ""}
      ${!canListen ? `<p class="note">${t("Read it to a friend or family member. Then tap below.", "Léesela a un amigo o familiar. Luego toca abajo.")}</p>` : ""}
    </article>
    <div class="actions sticky"><div class="two">
      <button class="btn soft-bad big" data-ok="0">${t("I need practice", "Necesito practicar")}</button>
      <button class="btn good big" data-ok="1">${t("I read it right", "La leí bien")}</button>
    </div></div>`;
  pane.querySelectorAll(".w").forEach(b => b.onclick = () => say(b.dataset.w, "en-US", 0.75));
  $("#hear", pane)?.addEventListener("click", () => say(p.read, "en-US", 0.8));
  $("#mic", pane)?.addEventListener("click", e => {
    const b = e.currentTarget; b.disabled = true; b.innerHTML = `${icon("mic")} ${t("Listening…", "Escuchando…")}`;
    let got = false;
    listen(alts => {
      got = true;
      const best = alts.map(a => [a, diff(p.read, a)]).sort((x, y) => y[1].out.filter(o => o[0] === "ok").length - x[1].out.filter(o => o[0] === "ok").length)[0];
      r.heard = best[0];
      render(root);
      if (best[1].exact) beep(true);
    }, failed => { if (!got) { r.heard = failed ? "" : r.heard ?? ""; render(root); } });
  });
  pane.querySelectorAll("[data-ok]").forEach(b => b.onclick = () => next(root, b.dataset.ok === "1"));
}

// ---------- writing ----------
function renderWrite(pane, root) {
  const r = ui.round, p = PAIRS[r.list[r.i]];
  const d = r.checked ? diff(p.write, r.typed) : null;
  pane.innerHTML = `
    ${header(r)}
    <article class="qcard">
      <p class="muted">${t("Listen, then write the sentence you hear.", "Escucha y luego escribe la oración que oyes.")}</p>
      <div class="row" style="margin:10px 0 14px">
        <button class="btn blue big" id="play">${icon("sound")} ${t("Play sentence", "Escuchar oración")}</button>
        <button class="btn ghost" id="slow">${t("Slower", "Más despacio")}</button>
      </div>
      ${!canSpeak ? `<p class="note">${t("This browser can’t speak. Ask someone to read it to you:", "Este navegador no puede hablar. Pide a alguien que te la lea:")} <b>${esc(p.write)}</b></p>` : ""}
      <label class="field"><span>${t("Write it here", "Escríbela aquí")}</span>
        <textarea id="typed" autocapitalize="sentences" autocomplete="off" autocorrect="off" spellcheck="false" ${d ? "readonly" : ""}>${esc(r.typed)}</textarea>
        <small>${t("Capital letters and periods are not checked here, but use them on the real test.", "Aquí no se revisan las mayúsculas ni los puntos, pero úsalos en el examen real.")}</small>
      </label>
      ${d ? `
        <div class="verdict ${d.exact ? "ok" : "no"}">${d.exact ? t("Perfect!", "¡Perfecto!") : t("Almost! Red words are missing; crossed-out words are not in the sentence", "¡Casi! Las palabras en rojo faltan; las tachadas no van en la oración")}</div>
        <div class="diff">${d.out.map(([k, w]) => `<span class="${k}">${esc(w)}</span>`).join(" ")}</div>
        <p style="margin-top:10px"><b>${t("Correct sentence:", "Oración correcta:")}</b> ${esc(p.write)}</p>
        ${store.es ? `<div class="es">${esc(p.es[1])}</div>` : ""}` : ""}
    </article>
    <div class="actions sticky">
      ${d ? `<button class="btn primary big wide" id="next">${t("Next", "Siguiente")} ›</button>` : `<button class="btn primary big wide" id="check">${t("Check my writing", "Revisar lo que escribí")}</button>`}
    </div>`;
  const play = rate => say(p.write, "en-US", rate);
  $("#play", pane).onclick = () => play(0.8);
  $("#slow", pane).onclick = () => play(0.55);
  if (!r.played && !d) { r.played = true; setTimeout(() => play(0.8), 300); }
  const ta = $("#typed", pane);
  ta.oninput = () => { r.typed = ta.value; };
  $("#check", pane)?.addEventListener("click", () => {
    if (!ta.value.trim()) { ta.focus(); return; }
    r.typed = ta.value; r.checked = true; render(root); toTop($(".verdict", root));
  });
  $("#next", pane)?.addEventListener("click", () => { r.played = false; next(root, d.exact); });
}

function renderRoundEnd(pane, root) {
  const r = ui.round, passed = r.results.includes(true);
  if (!r.tracked) { r.tracked = true; track("english_round"); if (passed) track("english_passed"); }
  if (passed) confetti();
  const label = r.kind === "r" ? t("reading", "lectura") : t("writing", "escritura");
  pane.innerHTML = `
    <div class="card result">
      <div class="verdict ${passed ? "ok" : "no"}">${passed ? t(`You passed this ${label} round!`, `¡Pasaste esta ronda de ${label}!`) : t("Not yet. Practice and try again!", "Todavía no. ¡Practica y vuelve a intentarlo!")}</div>
      <p class="muted">${t("On the real test you need 1 sentence right out of up to 3.", "En el examen real necesitas 1 oración bien de hasta 3.")}</p>
      <div class="row" style="justify-content:center;margin-top:14px"><button class="btn primary big" id="again">${t("New round", "Nueva ronda")}</button></div>
    </div>`;
  $("#again", pane).onclick = () => { newRound(r.kind); render(root); };
}

// ---------- word lists ----------
function renderWords(pane) {
  const block = (title, groups) => `
    <div class="card section"><h2>${title}</h2>
      ${Object.entries(groups).map(([g, list]) => `
        <h3 style="margin:16px 0 8px">${esc(store.es ? GROUP_ES[g] || g : g)}</h3>
        <div class="words">${list.map(w => `<button class="word" data-w="${esc(w.replace("/", ", "))}">${esc(w)}${store.es && WORD_ES[w] ? `<small>${esc(WORD_ES[w])}</small>` : ""}</button>`).join("")}</div>`).join("")}
    </div>`;
  pane.innerHTML = `
    <p class="muted">${t("These are the official USCIS vocabulary lists. Every test sentence uses only these words. Tap a word to hear it.", "Estas son las listas oficiales de vocabulario de USCIS. Cada oración del examen usa solo estas palabras. Toca una palabra para escucharla.")}</p>
    ${block(t("Reading words", "Palabras para leer"), READING_WORDS)}
    ${block(t("Writing words", "Palabras para escribir"), WRITING_WORDS)}`;
  pane.querySelectorAll(".word").forEach(b => b.onclick = () => say(b.dataset.w, "en-US", 0.75));
}
