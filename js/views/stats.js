// Community: how many people use Citizen Quest (anonymous counts from Firebase).
import { store } from "../store.js";
import { t, esc, $ } from "../ui.js";
import { STATES } from "../data/states.js";
import { cloudReady, getStats, getStateCounts } from "../cloud.js";

const n = v => (v == null ? "—" : v.toLocaleString(store.es ? "es-US" : "en-US"));

export function render(root) {
  root.innerHTML = `
    <div class="pagehead"><h1>${t("Community", "Comunidad")}</h1>
      <p>${t("How many people are studying with Citizen Quest. These are anonymous counts: no names, emails or ZIP codes.", "Cuántas personas estudian con Citizen Quest. Son conteos anónimos: sin nombres, correos ni códigos postales.")}</p></div>
    <div id="numbers">${cloudReady ? `<p class="muted">${t("Loading…", "Cargando…")}</p>` : `<div class="card"><p class="muted">${t("Usage counts are not connected yet.", "Los conteos todavía no están conectados.")}</p></div>`}</div>`;
  if (cloudReady) fill(root);
}

async function fill(root) {
  const box = $("#numbers", root);
  const s = await getStats();
  if (!box.isConnected) return;
  if (!s || s.total == null) { box.innerHTML = `<div class="card"><p class="muted">${t("Could not load the numbers. Check your internet connection.", "No se pudieron cargar los números. Revisa tu conexión a internet.")}</p></div>`; return; }
  const big = (v, label) => `<div class="fact"><b>${n(v)}</b><span>${label}</span></div>`;
  box.innerHTML = `
    <div class="facts">
      ${big(s.total, t("devices have used the app", "aparatos han usado la app"))}
      ${big(s.month, t("used it in the last 30 days", "la usaron en los últimos 30 días"))}
      ${big(s.week, t("used it in the last 7 days", "la usaron en los últimos 7 días"))}
      ${big(s.today, t("used it in the last 24 hours", "la usaron en las últimas 24 horas"))}
    </div>
    <div class="grid2 section">
      <div class="card">
        <div class="cardhead"><h2>${t("Practice finished", "Práctica terminada")}</h2></div>
        <dl class="kv">
          <dt>${t("Quiz games", "Juegos de preguntas")}</dt><dd>${n(s.done.quiz_done)}</dd>
          <dt>${t("Practice interviews", "Entrevistas de práctica")}</dt><dd>${n(s.done.interview_done)}</dd>
          <dt>${t("Interviews passed", "Entrevistas aprobadas")}</dt><dd>${n(s.done.interview_passed)}</dd>
          <dt>${t("English rounds", "Rondas de inglés")}</dt><dd>${n(s.done.english_round)}</dd>
          <dt>${t("English rounds passed", "Rondas de inglés aprobadas")}</dt><dd>${n(s.done.english_passed)}</dd>
          <dt>${t("Signed in with Google", "Con sesión de Google")}</dt><dd>${n(s.signedIn)}</dd>
        </dl>
      </div>
      <div class="card">
        <div class="cardhead"><h2>${t("Where learners are", "Dónde están los estudiantes")}</h2></div>
        <div id="states"><p class="muted">${t("Loading…", "Cargando…")}</p></div>
      </div>
    </div>
    <p class="muted small section">${t("A device is one phone or computer. Counts only include people who leave “Share anonymous usage counts” on.", "Un aparato es un teléfono o una computadora. Solo se cuentan las personas que dejan activado “Compartir conteos anónimos”.")}</p>`;
  const codes = Object.keys(STATES);
  const byState = await getStateCounts(codes);
  const list = $("#states", root);
  if (!list?.isConnected) return;
  const rows = Object.entries(byState || {}).filter(([, v]) => v > 0).sort((a, b) => b[1] - a[1]);
  list.innerHTML = rows.length ? `<div class="meters">${rows.slice(0, 15).map(([c, v]) => `
    <div class="meter"><span class="meter-top"><span>${esc(store.es ? STATES[c].es : STATES[c].name)}</span><b>${n(v)}</b></span><span class="meter-bar"><i style="width:${Math.round((v / rows[0][1]) * 100)}%"></i></span></div>`).join("")}</div>`
    : `<p class="muted">${t("No state chosen yet.", "Todavía nadie ha escogido estado.")}</p>`;
}
