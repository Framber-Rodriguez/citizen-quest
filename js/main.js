// App start: hash router, header, navigation and the first-visit welcome.
import { store, save } from "./store.js";
import { t, $, $$, icon, esc } from "./ui.js";
import { officials, placeName } from "./officials.js";
import * as home from "./views/home.js";
import * as cards from "./views/cards.js";
import * as quiz from "./views/quiz.js";
import * as interview from "./views/interview.js";
import * as english from "./views/english.js";
import * as guide from "./views/guide.js";
import * as mystate from "./views/state.js";

const ROUTES = {
  home: { view: home, icon: "home", label: () => t("Home", "Inicio") },
  cards: { view: cards, icon: "cards", label: () => t("Flashcards", "Tarjetas"), short: () => t("Cards", "Tarjetas") },
  quiz: { view: quiz, icon: "quiz", label: () => t("Quiz game", "Juego"), short: () => t("Quiz", "Juego") },
  interview: { view: interview, icon: "interview", label: () => t("Practice interview", "Entrevista"), short: () => t("Interview", "Entrevista") },
  english: { view: english, icon: "english", label: () => t("Reading & writing", "Lectura y escritura"), short: () => t("English", "Inglés") },
  guide: { view: guide, icon: "guide", label: () => t("Study guide", "Guía de estudio") },
  state: { view: mystate, icon: "pin", label: () => t("My state & settings", "Mi estado y ajustes") },
};
const TABS = ["home", "cards", "quiz", "interview", "english"];

const main = $("#app");
let current = "";

const app = {
  /** Re-draw everything (after a language, state or setting change). */
  refresh() { chrome(); show(current, true); },
  openCard(n) { cards.openAt(n); location.hash = "#cards"; if (current === "cards") show("cards", true); },
};

function chrome() {
  document.documentElement.lang = store.es ? "es" : "en";
  document.title = t("Citizen Quest — U.S. citizenship test practice", "Citizen Quest — práctica del examen de ciudadanía");
  const o = officials();
  $("#stateChip").innerHTML = `${icon("pin")} <span>${o ? esc(o.code) : t("Set state", "Tu estado")}</span>`;
  $("#stateChip").title = o ? placeName(o) : t("Choose your state", "Escoge tu estado");
  $("#langBtn").innerHTML = `${icon("globe")} <span>${store.es ? "English" : "Español"}</span>`;
  $("#langBtn").setAttribute("aria-label", store.es ? "Switch to English only" : "Mostrar ayuda en español");
  $("#tagline").textContent = t("U.S. citizenship test practice", "Práctica del examen de ciudadanía");
  $("#sidenav").innerHTML = Object.entries(ROUTES).map(([k, r]) => (k === "guide" ? "<hr>" : "") + `<a href="#${k}" data-r="${k}">${icon(r.icon)}<span>${r.label()}</span></a>`).join("");
  $("#tabbar").innerHTML = TABS.map(k => `<a href="#${k}" data-r="${k}">${icon(ROUTES[k].icon)}<span>${(ROUTES[k].short || ROUTES[k].label)()}</span></a>`).join("");
  $("#footer").innerHTML = `
    <p><b>Citizen Quest</b> · ${t("A free, independent study tool. It is not affiliated with USCIS or any government agency.", "Una herramienta de estudio gratuita e independiente. No está afiliada con USCIS ni con ninguna agencia del gobierno.")}
    ${t("Questions and answers follow the official 2025 civics test (128 questions). Always check", "Las preguntas y respuestas siguen el examen oficial de civismo 2025 (128 preguntas). Siempre revisa")} <a href="https://www.uscis.gov/citizenship" target="_blank" rel="noopener">uscis.gov</a>.</p>
    <p><a href="#guide">${t("Study guide", "Guía de estudio")}</a> · <a href="#state">${t("Settings", "Ajustes")}</a> · <a href="${mystate.REPO}" target="_blank" rel="noopener">GitHub</a> · ${t("MIT license", "Licencia MIT")}</p>`;
  markNav();
}

function markNav() {
  $$("[data-r]").forEach(a => { const on = a.dataset.r === current; a.classList.toggle("on", on); on ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current"); });
}

function show(name, keepScroll) {
  const route = ROUTES[name] ? name : "home";
  if (current && current !== route) ROUTES[current].view.leave?.();
  try { speechSynthesis.cancel(); } catch { /* no speech */ }
  const y = scrollY;
  current = route;
  ROUTES[route].view.render(main, app);
  markNav();
  if (keepScroll) scrollTo(0, y); else { scrollTo(0, 0); main.focus({ preventScroll: true }); }
}

addEventListener("hashchange", () => show(location.hash.slice(1)));

$("#langBtn").onclick = () => { store.es = !store.es; save(); app.refresh(); };
$("#stateChip").onclick = () => { location.hash = "#state"; };

// ---------- first visit ----------
function welcome() {
  const d = $("#welcome");
  const draw = () => {
    d.innerHTML = `
      <div class="head"><h2 id="welcome-title">${t("Welcome to Citizen Quest", "Bienvenido a Citizen Quest")}</h2><p style="margin:6px 0 0;opacity:.9">${t("Free practice for the U.S. citizenship test.", "Práctica gratis para el examen de ciudadanía de EE. UU.")}</p></div>
      <form method="dialog" class="body" id="wform">
        <div><b>${t("Language help", "Idioma de ayuda")}</b>
          <div class="seg" style="margin-top:8px"><button type="button" data-es="0" class="${store.es ? "" : "on"}">English only</button><button type="button" data-es="1" class="${store.es ? "on" : ""}">English + Español</button></div>
          <p class="muted small" style="margin-top:6px">${t("The test is in English. Spanish help explains each answer.", "El examen es en inglés. La ayuda en español explica cada respuesta.")}</p></div>
        <label class="field"><span>${t("Your ZIP code (optional)", "Tu código postal (opcional)")}</span>
          <input id="wzip" inputmode="numeric" autocomplete="postal-code" maxlength="5" placeholder="35203" value="${esc(store.zip)}">
          <small>${t("We use it only to show your senators, governor and capital. It stays on this device.", "Lo usamos solo para mostrar tus senadores, gobernador y capital. Se queda en este aparato.")}</small></label>
        <p id="wmsg" class="small" role="status"></p>
        <div class="row end"><button class="btn ghost" value="skip" type="button" id="wskip">${t("Skip", "Saltar")}</button><button class="btn primary" type="submit">${t("Start", "Empezar")}</button></div>
      </form>`;
    d.querySelectorAll("[data-es]").forEach(b => b.onclick = () => { store.es = b.dataset.es === "1"; save(); chrome(); show(current, true); draw(); });
    $("#wskip", d).onclick = () => close();
    $("#wform", d).onsubmit = e => {
      const z = $("#wzip", d).value.trim();
      if (z && !mystate.setZip(z)) { e.preventDefault(); const m = $("#wmsg", d); m.style.color = "var(--accent)"; m.textContent = t("We could not find that ZIP code. You can choose your state later in “My state”.", "No encontramos ese código. Puedes escoger tu estado después en “Mi estado”."); store.zip = ""; save(); return; }
      close();
    };
  };
  const close = () => { store.welcomed = true; save(); d.close(); app.refresh(); };
  draw();
  if (d.showModal) d.showModal(); else { store.welcomed = true; save(); }
}

chrome();
show(location.hash.slice(1) || "home");
if (!store.welcomed) welcome();

// Offline use and "Add to Home Screen".
if ("serviceWorker" in navigator && (location.protocol === "https:" || location.hostname === "localhost")) {
  addEventListener("load", () => navigator.serviceWorker.register("./sw.js").catch(() => {}));
}
