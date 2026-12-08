// Home dashboard: where you are, what to do next, and how ready you are.
import { store, learnedCount } from "../store.js";
import { t, esc, icon, fmtDate } from "../ui.js";
import { CIVICS } from "../data/civics.js";
import { PAIRS } from "../data/english.js";
import { officials, placeName, catName } from "../officials.js";
import { SENATE_CHANGE } from "../data/states.js";
import { accountCard, wireAccount } from "../account.js";
import { cloudReady, currentUser } from "../cloud.js";

const bar = (label, have, total, href) => `
  <a class="meter" href="#${href}">
    <span class="meter-top"><span>${label}</span><b>${have}/${total}</b></span>
    <span class="meter-bar"><i style="width:${Math.round((have / total) * 100)}%"></i></span>
  </a>`;

export function render(root, app) {
  const learned = learnedCount();
  const seen = Object.keys(store.m).length;
  const engDone = Object.values(store.e).filter(v => (v.r || 0) + (v.w || 0) > 0).length;
  const o = officials();
  const inCat = (c, a, b) => CIVICS.slice(a - 1, b).filter(x => store.m[x.n] >= 3).length;
  const last = app.routes[store.last];

  // ---------- study path ----------
  const steps = [
    { done: !!o, href: "state", title: t("Set your state", "Elige tu estado"), text: o ? placeName(o) : t("4 answers depend on where you live", "4 respuestas dependen de dónde vives") },
    { done: learned >= 128, href: "cards", title: t("Learn the 128 questions", "Aprende las 128 preguntas"), text: t(`${learned} of 128 learned`, `${learned} de 128 aprendidas`) },
    { done: (store.quizzes || 0) > 0, href: "quiz", title: t("Play the quiz game", "Juega el juego de preguntas"), text: t(`${(store.pts || 0).toLocaleString()} points`, `${(store.pts || 0).toLocaleString()} puntos`) },
    { done: engDone >= 3, href: "english", title: t("Practice reading & writing", "Practica lectura y escritura"), text: t(`${engDone} of ${PAIRS.length} sentences`, `${engDone} de ${PAIRS.length} oraciones`) },
    { done: (store.best || 0) >= 12, href: "interview", title: t("Pass a practice interview", "Pasa una entrevista de práctica"), text: t(`Best: ${store.best || 0} right (12 to pass)`, `Mejor: ${store.best || 0} correctas (12 para pasar)`) },
  ];
  const nextStep = steps.findIndex(s => !s.done);

  const stateCard = o ? `
    <div class="card">
      <div class="cardhead"><h2>${icon("pin")} ${esc(placeName(o))}</h2><a class="btn ghost" href="#state">${t("Change", "Cambiar")}</a></div>
      <p class="muted small">${t("Your answers for the state questions today.", "Tus respuestas para las preguntas del estado hoy.")}</p>
      <dl class="kv" style="margin-top:12px">
        <dt>${t("Senators (Q23)", "Senadores (P23)")}</dt><dd>${o.sen ? esc(o.sen.join(", ")) : t("None", "Ninguno")}${o.senNext ? `<small>${t("From", "Desde el")} ${fmtDate(SENATE_CHANGE)}: ${esc(o.senNext.join(", "))}</small>` : ""}</dd>
        <dt>${t("Governor (Q61)", "Gobernador (P61)")}</dt><dd>${o.gov ? esc(o.gov) : t("D.C. has no governor", "D.C. no tiene gobernador")}${o.govNext ? `<small>${t("From", "Desde el")} ${fmtDate(o.govNext.from)}: ${esc(o.govNext.name)}</small>` : ""}</dd>
        <dt>${t("Capital (Q62)", "Capital (P62)")}</dt><dd>${o.capital ? esc(o.capital) : t("D.C. is not a state", "D.C. no es un estado")}</dd>
        <dt>${t("Representative (Q29)", "Representante (P29)")}</dt><dd>${o.kind !== "state" ? t("No voting representative", "Sin representante con voto") : store.rep ? esc(store.rep) : `<a href="#state">${t("Add yours", "Agrega el tuyo")}</a>`}</dd>
      </dl>
    </div>` : `
    <div class="card">
      <div class="cardhead"><h2>${icon("pin")} ${t("Where do you live?", "¿Dónde vives?")}</h2></div>
      <p class="muted">${t("Four questions change by state: your senators, governor, capital and representative. Enter your ZIP code to get your answers.", "Cuatro preguntas cambian según el estado: tus senadores, gobernador, capital y representante. Escribe tu código postal para ver tus respuestas.")}</p>
      <a class="btn blue" href="#state" style="margin-top:12px">${t("Enter my ZIP code", "Escribir mi código postal")}</a>
    </div>`;

  const groups = [["government", 1, 72], ["history", 73, 118], ["symbols", 119, 128]];
  const board = groups.map(([c, a, b]) => `
    <h3 class="subhead">${catName(c)} <span class="muted small">${a}–${b}</span></h3>
    <div class="cells">${CIVICS.slice(a - 1, b).map(x => { const l = store.m[x.n]; return `<button class="cell ${l === undefined ? "" : "l" + l}" data-n="${x.n}" aria-label="${t("Question", "Pregunta")} ${x.n}">${x.n}</button>`; }).join("")}</div>`).join("");

  root.innerHTML = `
    <section class="hero">
      <div>
        <p class="eyebrow light">${t("2025 civics test · 128 questions", "Examen de civismo 2025 · 128 preguntas")}</p>
        <h1>${t("Get ready for your citizenship interview", "Prepárate para tu entrevista de ciudadanía")}</h1>
        <p>${t("Learn every civics question with easy answers, practice the English test, and take practice interviews — at your own pace.", "Aprende cada pregunta de civismo con respuestas fáciles, practica el examen de inglés y haz entrevistas de práctica, a tu ritmo.")}</p>
        <div class="row">
          ${last && seen ? `<a class="btn primary big" href="#${store.last}">${t("Continue", "Continuar")}: ${last.label()}</a>` : `<a class="btn primary big" href="#cards">${t("Start studying", "Empezar a estudiar")}</a>`}
          <a class="btn ghost big" href="#interview">${t("Practice interview", "Entrevista de práctica")}</a>
        </div>
        <p class="byline light" style="margin-top:16px">${t("Created by", "Creado por")} Framber Rodriguez</p>
      </div>
      <div class="ring" style="--p:${Math.round((learned / 128) * 100)}" role="img" aria-label="${learned} ${t("of 128 learned", "de 128 aprendidas")}"><div><span><b>${learned}</b><br>${t("of 128 learned", "de 128 aprendidas")}</span></div></div>
    </section>

    <section class="section">
      <div class="sectionhead"><h2>${t("Your study path", "Tu plan de estudio")}</h2><span class="muted small">${steps.filter(s => s.done).length} ${t("of", "de")} ${steps.length} ${t("done", "listos")}</span></div>
      <ol class="path">
        ${steps.map((s, i) => `
          <li class="${s.done ? "done" : i === nextStep ? "next" : ""}">
            <a href="#${s.href}">
              <span class="step">${s.done ? icon("check") : i + 1}</span>
              <span class="what"><b>${s.title}</b><small>${esc(s.text)}</small></span>
              ${i === nextStep ? `<span class="pill">${t("Next", "Siguiente")}</span>` : ""}
            </a>
          </li>`).join("")}
      </ol>
    </section>

    <div class="grid2 section">
      <div class="card">
        <div class="cardhead"><h2>${t("Your readiness", "Qué tan listo estás")}</h2></div>
        <div class="meters">
          ${bar(catName("government"), inCat("government", 1, 72), 72, "cards")}
          ${bar(catName("history"), inCat("history", 73, 118), 46, "cards")}
          ${bar(catName("symbols"), inCat("symbols", 119, 128), 10, "cards")}
          ${bar(t("English sentences practiced", "Oraciones de inglés practicadas"), engDone, PAIRS.length, "english")}
          ${bar(t("Best practice interview", "Mejor entrevista de práctica"), Math.min(store.best || 0, 12), 12, "interview")}
        </div>
      </div>
      ${stateCard}
    </div>

    <div class="grid2 section">
      <div class="card">
        <div class="cardhead"><h2>${t("How the test works", "Cómo es el examen")}</h2></div>
        <dl class="kv">
          <dt>${t("Civics", "Civismo")}</dt><dd>${t("The officer asks up to 20 of the 128 questions. Answer 12 right to pass.", "El oficial hace hasta 20 de las 128 preguntas. Contesta 12 bien para pasar.")}</dd>
          <dt>${t("Reading", "Lectura")}</dt><dd>${t("Read 1 of up to 3 sentences out loud.", "Lee en voz alta 1 de hasta 3 oraciones.")}</dd>
          <dt>${t("Writing", "Escritura")}</dt><dd>${t("Write 1 of up to 3 sentences the officer says.", "Escribe 1 de hasta 3 oraciones que dice el oficial.")}</dd>
          <dt>${t("Speaking", "Hablar")}</dt><dd>${t("Answer questions about your application in English.", "Contesta preguntas sobre tu solicitud en inglés.")}</dd>
        </dl>
        <p class="muted small" style="margin-top:12px">${t("Official details:", "Detalles oficiales:")} <a href="https://www.uscis.gov/citizenship/find-study-materials-and-resources" target="_blank" rel="noopener">uscis.gov</a></p>
      </div>
      <div class="card">
        <div class="cardhead"><h2>${t("Study tools", "Herramientas de estudio")}</h2></div>
        <div class="menulist compact">
          ${["cards", "guide", "quiz", "english"].map(k => `<a href="#${k}"><span class="ico">${icon(app.routes[k].icon)}</span><span><b>${app.routes[k].label()}</b><small>${app.routes[k].desc()}</small></span>${icon("arrow")}</a>`).join("")}
        </div>
      </div>
    </div>

    <section class="section card">
      <div class="cardhead"><h2>${t("Question board", "Tablero de preguntas")}</h2></div>
      <p class="muted">${t("Each square is one question. Tap one to study it. It turns green when you know it well.", "Cada cuadro es una pregunta. Toca uno para estudiarlo. Se pone verde cuando ya la sabes bien.")}</p>
      ${board}
      <div class="legend"><span><i></i>${t("Not seen", "Sin ver")}</span><span><i class="l0"></i>${t("Learning", "Aprendiendo")}</span><span><i class="l1"></i>${t("Getting there", "Vas bien")}</span><span><i class="l2"></i>${t("Almost", "Casi")}</span><span><i class="l3"></i>${t("Learned", "Aprendida")}</span></div>
    </section>`;

  if (cloudReady && !currentUser() && seen > 0) root.querySelector(".path").closest("section").insertAdjacentHTML("afterend", `<div class="section">${accountCard(true)}</div>`);
  wireAccount(root);
  root.querySelectorAll(".cell").forEach(b => b.onclick = () => app.openCard(+b.dataset.n));
}
