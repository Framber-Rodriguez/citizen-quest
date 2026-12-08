// Practice interview: like the real civics test. Up to 20 questions, 12 right to pass, 9 wrong to fail.
import { store, save, mark } from "../store.js";
import { t, esc, icon, shuffle, say, beep, confetti, toTop, $ } from "../ui.js";
import { CIVICS } from "../data/civics.js";
import { resolve } from "../officials.js";
import { meta, answer } from "../card.js";
import { track } from "../cloud.js";

const ASK = 20, PASS = 12, FAIL = 9;
let run = null;

export function render(root) {
  if (!run) return renderStart(root);
  if (run.right >= PASS || run.wrong >= FAIL || run.i >= run.list.length) return renderEnd(root);
  renderQuestion(root);
}

function renderStart(root) {
  const missing = CIVICS.map(resolve).filter(x => !x.ok).length;
  root.innerHTML = `
    <div class="stage">
      <div class="pagehead"><h1>${t("Practice interview", "Entrevista de práctica")}</h1><p>${t("The officer reads a question. You answer out loud. Then check if you were right — be honest!", "El oficial lee una pregunta. Tú contestas en voz alta. Luego revisa si estuvo bien. ¡Sé honesto!")}</p></div>
      <div class="card">
        <dl class="kv">
          <dt>${t("Questions", "Preguntas")}</dt><dd>${t(`Up to ${ASK}, in English`, `Hasta ${ASK}, en inglés`)}</dd>
          <dt>${t("To pass", "Para pasar")}</dt><dd>${t(`${PASS} right answers`, `${PASS} respuestas correctas`)}</dd>
          <dt>${t("It stops", "Se termina")}</dt><dd>${t(`When you have ${PASS} right or ${FAIL} wrong`, `Cuando tienes ${PASS} correctas o ${FAIL} incorrectas`)}</dd>
          <dt>${t("Best score", "Mejor resultado")}</dt><dd>${store.best || 0} / ${ASK}</dd>
        </dl>
        ${missing ? `<p class="note">${t(`${missing} question(s) about your state are left out until you set them up in “My state”.`, `${missing} pregunta(s) de tu estado no se incluyen hasta que las configures en “Mi estado”.`)} <a href="#state">${t("Set up", "Configurar")}</a></p>` : ""}
        <div class="row" style="margin-top:16px"><button class="btn primary big" id="go">${t("Start interview", "Empezar entrevista")}</button></div>
      </div>
    </div>`;
  $("#go", root).onclick = () => {
    run = { list: shuffle(CIVICS.map(resolve).filter(x => x.ok)).slice(0, ASK), i: 0, right: 0, wrong: 0, marks: [], open: false };
    render(root);
  };
}

function renderQuestion(root) {
  const x = run.list[run.i];
  root.innerHTML = `
    <div class="stage">
      <div class="statusline"><span>${t("Question", "Pregunta")} ${run.i + 1}</span><span class="spacer"></span><span style="color:var(--ok)">✓ ${run.right}/${PASS}</span><span style="color:var(--accent)">✗ ${run.wrong}/${FAIL}</span></div>
      <div class="dots">${run.marks.map(m => `<i class="${m ? "y" : "n"}"></i>`).join("")}${"<i></i>".repeat(Math.max(0, ASK - run.marks.length))}</div>
      <article class="qcard">
        ${meta(x, t("Officer asks:", "El oficial pregunta:"))}
        <div class="qtext">${esc(x.q)}</div>
        ${store.es && x.es.q !== x.q ? `<div class="es">${esc(x.es.q)}</div>` : ""}
        <div class="row" style="margin-top:10px"><button class="btn ghost" id="listen">${icon("sound")} ${t("Hear it again", "Escuchar otra vez")}</button></div>
        ${run.open ? answer(x) : `<p class="hint">${t("Say your answer out loud, in English.", "Di tu respuesta en voz alta, en inglés.")}</p>`}
      </article>
      <div class="actions sticky">
        ${run.open ? `<div class="two">
          <button class="btn soft-bad big" data-k="0">✗ ${t("I got it wrong", "Me equivoqué")}</button>
          <button class="btn good big" data-k="1">✓ ${t("I got it right", "Lo dije bien")}</button>
        </div>` : `<button class="btn primary big wide" id="show">${t("Check my answer", "Revisar mi respuesta")}</button>`}
      </div>
    </div>`;
  $("#listen", root).onclick = () => say(x.q);
  if (!run.open) say(x.q); // the officer always speaks
  $("#show", root)?.addEventListener("click", () => { run.open = true; render(root); toTop($(".ans", root)); });
  root.querySelectorAll("[data-k]").forEach(b => b.onclick = () => {
    const ok = b.dataset.k === "1";
    mark(x.n, ok); beep(ok);
    run.marks.push(ok); ok ? run.right++ : run.wrong++;
    run.i++; run.open = false;
    render(root); window.scrollTo({ top: 0 });
  });
}

function renderEnd(root) {
  const passed = run.right >= PASS;
  const score = run.right;
  store.interviews = (store.interviews || 0) + 1;
  track("interview_done"); if (passed) track("interview_passed");
  if (score > (store.best || 0)) store.best = score;
  save();
  if (passed) confetti();
  const missed = run.list.slice(0, run.marks.length).filter((_, k) => !run.marks[k]);
  root.innerHTML = `
    <div class="stage">
      <div class="card result">
        <div class="verdict ${passed ? "ok" : "no"}">${passed ? t("You passed!", "¡Pasaste!") : t("Not yet — try again", "Todavía no. Inténtalo otra vez")}</div>
        <div class="big">${run.right} ${t("right", "bien")}</div>
        <p class="muted">${t(`${run.marks.length} questions asked · ${run.wrong} wrong`, `${run.marks.length} preguntas · ${run.wrong} incorrectas`)}</p>
        <div class="dots" style="justify-content:center">${run.marks.map(m => `<i class="${m ? "y" : "n"}"></i>`).join("")}</div>
        <div class="row" style="justify-content:center;margin-top:14px"><button class="btn primary big" id="again">${t("New interview", "Nueva entrevista")}</button><a class="btn ghost big" href="#cards">${t("Study cards", "Estudiar tarjetas")}</a></div>
      </div>
      ${missed.length ? `<div class="card section"><h2>${t("Study these again", "Estudia estas otra vez")}</h2>${missed.map(x => `<div class="guide-item"><b>${x.n}. ${esc(x.q)}</b><span class="a">${esc(x.a)}</span>${store.es && x.es.a !== x.a ? `<div class="es">${esc(x.es.a)}</div>` : ""}</div>`).join("")}</div>` : ""}
    </div>`;
  run = null;
  $("#again", root).onclick = () => render(root);
}
