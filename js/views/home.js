// Home: progress, the learner's state answers, ways to study, and the star board.
import { store, learnedCount } from "../store.js";
import { t, esc, icon, fmtDate } from "../ui.js";
import { CIVICS } from "../data/civics.js";
import { PAIRS } from "../data/english.js";
import { officials, placeName, catName } from "../officials.js";
import { SENATE_CHANGE } from "../data/states.js";

export function render(root, app) {
  const learned = learnedCount();
  const seen = Object.keys(store.m).length;
  const engDone = Object.values(store.e).filter(v => (v.r || 0) + (v.w || 0) > 0).length;
  const o = officials();

  const modes = [
    ["cards", "cards", "#1b63d6", t("Flashcards", "Tarjetas"), t("Learn each question with easy explanations.", "Aprende cada pregunta con explicaciones fáciles.")],
    ["quiz", "quiz", "#d7263d", t("Quiz game", "Juego de preguntas"), t("Pick the right color and win points.", "Escoge el color correcto y gana puntos.")],
    ["interview", "interview", "#22863a", t("Practice interview", "Entrevista de práctica"), t("Like the real civics test: 12 right to pass.", "Como el examen real: 12 correctas para pasar.")],
    ["english", "english", "#c98a00", t("Reading & writing", "Lectura y escritura"), t("Practice the English test sentences.", "Practica las oraciones del examen de inglés.")],
    ["guide", "guide", "#5b4bd6", t("Study guide", "Guía de estudio"), t("All 128 questions and answers. Print it.", "Las 128 preguntas y respuestas. Imprímela.")],
    ["state", "pin", "#596079", t("My state", "Mi estado"), t("ZIP code, your officials and settings.", "Código postal, tus funcionarios y ajustes.")],
  ];

  const stateCard = o ? `
    <div class="card">
      <div class="row"><h2>${esc(placeName(o))}</h2><span class="spacer"></span><a class="btn ghost" href="#state">${t("Change", "Cambiar")}</a></div>
      <p class="muted small" style="margin-top:6px">${t("Your answers for the state questions today.", "Tus respuestas para las preguntas del estado hoy.")}</p>
      <dl class="kv">
        ${o.sen ? `<dt>${t("Senators (Q23)", "Senadores (P23)")}</dt><dd>${esc(o.sen.join(", "))}${o.senNext ? `<small>${t("From", "Desde el")} ${fmtDate(SENATE_CHANGE)}: ${esc(o.senNext.join(", "))}</small>` : ""}</dd>` : `<dt>${t("Senators (Q23)", "Senadores (P23)")}</dt><dd>${t("None", "Ninguno")}</dd>`}
        <dt>${t("Governor (Q61)", "Gobernador (P61)")}</dt><dd>${o.gov ? esc(o.gov) : t("D.C. has no governor", "D.C. no tiene gobernador")}${o.govNext ? `<small>${t("From", "Desde el")} ${fmtDate(o.govNext.from)}: ${esc(o.govNext.name)}</small>` : ""}</dd>
        <dt>${t("Capital (Q62)", "Capital (P62)")}</dt><dd>${o.capital ? esc(o.capital) : t("D.C. is not a state", "D.C. no es un estado")}</dd>
        <dt>${t("Representative (Q29)", "Representante (P29)")}</dt><dd>${store.rep ? esc(store.rep) : `<a href="#state">${t("Add yours", "Agrega el tuyo")}</a>`}</dd>
      </dl>
    </div>` : `
    <div class="card">
      <h2>${t("Where do you live?", "¿Dónde vives?")}</h2>
      <p class="muted" style="margin-top:6px">${t("Four questions change by state: your senators, governor, capital and representative. Enter your ZIP code to get your answers.", "Cuatro preguntas cambian según el estado: tus senadores, gobernador, capital y representante. Escribe tu código postal para ver tus respuestas.")}</p>
      <a class="btn blue" href="#state">${icon("pin")} ${t("Enter my ZIP code", "Escribir mi código postal")}</a>
    </div>`;

  const groups = [["government", 1, 72], ["history", 73, 118], ["symbols", 119, 128]];
  const board = groups.map(([c, a, b]) => `
    <h3 style="margin:16px 0 8px">${catName(c)} <span class="muted small">${a}–${b}</span></h3>
    <div class="cells">${CIVICS.slice(a - 1, b).map(x => { const l = store.m[x.n]; return `<button class="cell ${l === undefined ? "" : "l" + l}" data-n="${x.n}" aria-label="${t("Question", "Pregunta")} ${x.n}">${x.n}</button>`; }).join("")}</div>`).join("");

  root.innerHTML = `
    <section class="hero">
      <div>
        <h1>${t("Get ready for your citizenship interview", "Prepárate para tu entrevista de ciudadanía")}</h1>
        <p>${t("Practice all 128 civics questions of the 2025 test and the English reading and writing test. Short answers, easy words, and games.", "Practica las 128 preguntas de civismo del examen 2025 y el examen de lectura y escritura en inglés. Respuestas cortas, palabras fáciles y juegos.")}</p>
        <div class="row">
          <a class="btn primary big" href="#cards">${seen ? t("Keep studying", "Seguir estudiando") : t("Start studying", "Empezar a estudiar")}</a>
          <a class="btn ghost big" href="#interview">${t("Practice interview", "Entrevista de práctica")}</a>
        </div>
      </div>
      <div class="ring" style="--p:${Math.round(learned / 128 * 100)}" role="img" aria-label="${learned} ${t("of 128 learned", "de 128 aprendidas")}"><div><span><b>${learned}</b><br>${t("of 128 learned", "de 128 aprendidas")}</span></div></div>
    </section>

    <div class="facts section">
      <div class="fact"><b>${learned}</b><span>${t("civics questions learned", "preguntas aprendidas")}</span></div>
      <div class="fact"><b>${seen}</b><span>${t("questions practiced", "preguntas practicadas")}</span></div>
      <div class="fact"><b>${store.best || 0}/20</b><span>${t("best practice interview", "mejor entrevista de práctica")}</span></div>
      <div class="fact"><b>${engDone}/${PAIRS.length}</b><span>${t("English sentences practiced", "oraciones de inglés practicadas")}</span></div>
    </div>

    <div class="grid2 section">
      ${stateCard}
      <div class="card">
        <h2>${t("How the test works", "Cómo es el examen")}</h2>
        <dl class="kv" style="margin-top:12px">
          <dt>${t("Civics", "Civismo")}</dt><dd>${t("The officer asks up to 20 of the 128 questions. Answer 12 right to pass.", "El oficial hace hasta 20 de las 128 preguntas. Contesta 12 bien para pasar.")}</dd>
          <dt>${t("Reading", "Lectura")}</dt><dd>${t("Read 1 of up to 3 sentences out loud.", "Lee en voz alta 1 de hasta 3 oraciones.")}</dd>
          <dt>${t("Writing", "Escritura")}</dt><dd>${t("Write 1 of up to 3 sentences the officer says.", "Escribe 1 de hasta 3 oraciones que dice el oficial.")}</dd>
          <dt>${t("Speaking", "Hablar")}</dt><dd>${t("Answer questions about your application in English.", "Contesta preguntas sobre tu solicitud en inglés.")}</dd>
        </dl>
      </div>
    </div>

    <div class="section">
      <h2>${t("Ways to study", "Formas de estudiar")}</h2>
      <div class="grid3">${modes.map(([href, ic, color, title, text]) => `<a class="mode" href="#${href}"><span class="ico" style="background:${color}">${icon(ic)}</span><b>${title}</b><span>${text}</span></a>`).join("")}</div>
    </div>

    <div class="section card">
      <h2>${t("Your star board", "Tu tablero de estrellas")}</h2>
      <p class="muted" style="margin-top:6px">${t("Each square is one question. Tap one to study it. It turns green when you know it well.", "Cada cuadro es una pregunta. Toca uno para estudiarlo. Se pone verde cuando ya la sabes bien.")}</p>
      ${board}
      <div class="legend"><span><i></i>${t("Not seen", "Sin ver")}</span><span><i style="background:#fde3e6;border-color:#f3a6b1"></i>${t("Learning", "Aprendiendo")}</span><span><i style="background:#fff1c9;border-color:#f0cc6a"></i>${t("Getting there", "Vas bien")}</span><span><i style="background:#dcebff;border-color:#8fbaf0"></i>${t("Almost", "Casi")}</span><span><i style="background:var(--ok);border-color:var(--ok)"></i>${t("Learned", "Aprendida")}</span></div>
    </div>`;

  root.querySelectorAll(".cell").forEach(b => b.onclick = () => app.openCard(+b.dataset.n));
}
