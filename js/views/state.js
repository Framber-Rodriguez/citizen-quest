// My state & settings: ZIP code -> state, the learner's officials, and app settings.
import { store, save, resetProgress } from "../store.js";
import { t, esc, icon, fmtDate, $ } from "../ui.js";
import { STATES, SENATE_CHANGE, DATA_CHECKED } from "../data/states.js";
import { stateFromZip } from "../data/zip.js";
import { officials, placeName } from "../officials.js";
import { accountCard, wireAccount } from "../account.js";
import { cloudReady } from "../cloud.js";

export const REPO = "https://github.com/Framber-Rodriguez/citizen-quest";

/** Save a ZIP code. Returns the state code, or "" if it is not a U.S. ZIP code we know. */
export function setZip(zip) {
  const z = String(zip).replace(/\D/g, "").slice(0, 5);
  const code = z.length === 5 ? stateFromZip(z) : "";
  store.zip = z;
  if (code) { if (code !== store.state) store.rep = ""; store.state = code; }
  save();
  return code;
}

export function render(root, app) {
  const o = officials();
  const names = Object.entries(STATES).sort((a, b) => placeName(a[1]).localeCompare(placeName(b[1])));
  const kindLabel = k => ({ state: "", dc: t(" (federal district)", " (distrito federal)"), territory: t(" (territory)", " (territorio)") }[k]);

  root.innerHTML = `
    <div class="pagehead"><h1>${t("My state & settings", "Mi estado y ajustes")}</h1><p>${t("Four civics questions depend on where you live. Your ZIP code only stays on this device — it is never sent anywhere.", "Cuatro preguntas dependen de dónde vives. Tu código postal se queda solo en este aparato; nunca se envía a ningún lugar.")}</p></div>
    ${cloudReady ? `<div class="section" style="margin-top:0;margin-bottom:16px">${accountCard(false)}</div>` : ""}
    <div class="grid2">
      <div class="card">
        <h2>${icon("pin")} ${t("Where you live", "Dónde vives")}</h2>
        <form id="zipform" class="row" style="margin-top:14px;align-items:end">
          <label class="field" style="flex:1;min-width:160px"><span>${t("ZIP code", "Código postal")}</span>
            <input id="zip" inputmode="numeric" autocomplete="postal-code" maxlength="5" pattern="[0-9]{5}" placeholder="78701" value="${esc(store.zip)}"></label>
          <button class="btn primary" type="submit">${t("Use this ZIP", "Usar este código")}</button>
        </form>
        <p id="zipmsg" class="small" role="status" style="margin-top:8px"></p>
        <label class="field" style="margin-top:12px"><span>${t("Or choose your state", "O escoge tu estado")}</span>
          <select id="pick"><option value="">${t("— Choose —", "— Escoge —")}</option>${names.map(([c, s]) => `<option value="${c}" ${c === store.state ? "selected" : ""}>${esc(placeName(s))}${kindLabel(s.kind)}</option>`).join("")}</select>
        </label>
      </div>

      <div class="card">
        <h2>${o ? esc(placeName(o)) : t("Your answers", "Tus respuestas")}</h2>
        ${o ? `
        <div class="scroll"><table class="data" style="margin-top:12px">
          <tr><th>${t("Question", "Pregunta")}</th><th>${t("Answer today", "Respuesta hoy")}</th></tr>
          <tr><td>23 · ${t("Senators", "Senadores")}</td><td>${o.sen ? esc(o.sen.join(", ")) : t("None (no U.S. senators)", "Ninguno (no tiene senadores)")}${o.senNext ? `<br><small class="muted">${t("From", "Desde el")} ${fmtDate(SENATE_CHANGE)}: ${esc(o.senNext.join(", "))}</small>` : ""}</td></tr>
          <tr><td>61 · ${t("Governor", "Gobernador")}</td><td>${o.gov ? esc(o.gov) : t("D.C. has no governor", "D.C. no tiene gobernador")}${o.govNext ? `<br><small class="muted">${t("From", "Desde el")} ${fmtDate(o.govNext.from)}: ${esc(o.govNext.name)}</small>` : ""}</td></tr>
          <tr><td>62 · ${t("Capital", "Capital")}</td><td>${o.capital ? esc(o.capital) : t("D.C. is not a state", "D.C. no es un estado")}</td></tr>
          <tr><td>29 · ${t("Representative", "Representante")}</td><td>${o.kind === "state" ? (store.rep ? esc(store.rep) : t("Type it below", "Escríbelo abajo")) : t("No voting representative", "No tiene representante con voto")}</td></tr>
        </table></div>
        ${o.note27 ? `<p class="note">${esc(store.es ? o.note27[1] : o.note27[0])}</p>` : ""}
        ${o.kind === "state" ? `
        <label class="field" style="margin-top:14px"><span>${t("Your U.S. Representative (question 29)", "Tu representante en EE. UU. (pregunta 29)")}</span>
          <input id="rep" autocomplete="off" placeholder="${t("Name", "Nombre")}" value="${esc(store.rep)}">
          <small>${t("It depends on your street address.", "Depende de la dirección de tu casa.")} <a href="https://www.house.gov/representatives/find-your-representative" target="_blank" rel="noopener">${t("Find yours at house.gov", "Búscalo en house.gov")}</a></small>
        </label>` : ""}` : `<p class="muted" style="margin-top:10px">${t("Enter a ZIP code or choose a state to see your answers.", "Escribe un código postal o escoge un estado para ver tus respuestas.")}</p>`}
        <p class="muted small" style="margin-top:14px">${t("Officials checked on", "Funcionarios revisados el")} ${fmtDate(DATA_CHECKED)}. ${t("Answer with the people in office on your interview day.", "Contesta con las personas en el cargo el día de tu entrevista.")} <a href="https://www.uscis.gov/citizenship/find-study-materials-and-resources" target="_blank" rel="noopener">USCIS</a></p>
      </div>
    </div>

    <div class="grid2 section">
      <div class="card">
        <h2>${t("Settings", "Ajustes")}</h2>
        <label class="check"><input type="checkbox" id="es" ${store.es ? "checked" : ""}> ${t("Show Spanish help (ayuda en español)", "Mostrar ayuda en español")}</label>
        <label class="check"><input type="checkbox" id="auto" ${store.auto ? "checked" : ""}> ${t("Read questions out loud automatically", "Leer las preguntas en voz alta automáticamente")}</label>
        <label class="check"><input type="checkbox" id="sound" ${store.sound ? "checked" : ""}> ${t("Game sounds", "Sonidos del juego")}</label>
        <label class="check"><input type="checkbox" id="timer" ${store.timer ? "checked" : ""}> ${t("Timer in the quiz game", "Reloj en el juego de preguntas")}</label>
        ${cloudReady ? `<label class="check"><input type="checkbox" id="share" ${store.share ? "checked" : ""}> ${t("Share anonymous usage counts (no name, email or ZIP code)", "Compartir conteos anónimos de uso (sin nombre, correo ni código postal)")}</label>` : ""}
      </div>
      <div class="card">
        <h2>${t("Your progress", "Tu progreso")}</h2>
        <p class="muted" style="margin-top:6px">${t("Progress is saved in this browser only.", "El progreso se guarda solo en este navegador.")}</p>
        <button class="btn soft-bad" id="reset">${t("Start over (erase progress)", "Empezar de nuevo (borrar progreso)")}</button>
        <h2 style="margin-top:22px">${t("Found a mistake?", "¿Encontraste un error?")}</h2>
        <p class="muted" style="margin-top:6px">${t("Officials change after elections. Please tell us.", "Los funcionarios cambian después de las elecciones. Por favor avísanos.")}</p>
        <a class="btn ghost" href="${REPO}/issues" target="_blank" rel="noopener">${t("Report it on GitHub", "Reportarlo en GitHub")}</a>
      </div>
    </div>`;

  const msg = $("#zipmsg", root);
  $("#zipform", root).onsubmit = e => {
    e.preventDefault();
    const z = $("#zip", root).value;
    const code = setZip(z);
    if (code) { app.refresh(); return; }
    msg.style.color = "var(--accent)";
    msg.textContent = /^\d{5}$/.test(z.trim()) ? t("We could not find that ZIP code (military ZIPs are not included). Please choose your state below.", "No encontramos ese código (los códigos militares no se incluyen). Escoge tu estado abajo.") : t("Please type 5 numbers.", "Escribe 5 números.");
  };
  $("#pick", root).onchange = e => { if (e.target.value !== store.state) store.rep = ""; store.state = e.target.value; save(); app.refresh(); };
  $("#rep", root)?.addEventListener("change", e => { store.rep = e.target.value.trim(); save(); app.refresh(); });
  wireAccount(root);
  for (const k of ["es", "auto", "sound", "timer", "share"]) if ($("#" + k, root)) $("#" + k, root).onchange = e => { store[k] = e.target.checked; save(); app.refresh(); };
  $("#reset", root).onclick = () => { if (confirm(t("Erase all your progress? This cannot be undone.", "¿Borrar todo tu progreso? No se puede deshacer."))) { resetProgress(); app.refresh(); } };
  if (store.zip && !store.state) msg.textContent = "";
  if (o && store.zip) { msg.style.color = "var(--ok)"; msg.textContent = t(`ZIP ${store.zip} → ${placeName(o)}`, `Código ${store.zip} → ${placeName(o)}`); }
}
