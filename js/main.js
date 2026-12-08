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
import * as about from "./views/about.js";
import * as more from "./views/more.js";
import * as stats from "./views/stats.js";
import { startCloud, cloudReady } from "./cloud.js";

// Every screen, its menu group, and how it is labeled.
export const GROUPS = [
  ["", () => ""],
  ["study", () => t("Study", "Estudiar")],
  ["practice", () => t("Practice", "Practicar")],
  ["you", () => t("You", "Tú")],
];
export const ROUTES = {
  home: { view: home, group: "", icon: "home", label: () => t("Home", "Inicio") },
  cards: { view: cards, group: "study", icon: "cards", label: () => t("Flashcards", "Tarjetas"), short: () => t("Cards", "Tarjetas"), desc: () => t("Learn each question with easy explanations", "Aprende cada pregunta con explicaciones fáciles") },
  guide: { view: guide, group: "study", icon: "guide", label: () => t("Study guide", "Guía de estudio"), desc: () => t("All 128 answers on one page. Search or print", "Las 128 respuestas en una página. Busca o imprime") },
  quiz: { view: quiz, group: "practice", icon: "quiz", label: () => t("Quiz game", "Juego de preguntas"), short: () => t("Quiz", "Juego"), desc: () => t("Pick the right color and win points", "Escoge el color correcto y gana puntos") },
  english: { view: english, group: "practice", icon: "english", label: () => t("Reading & writing", "Lectura y escritura"), short: () => t("English", "Inglés"), desc: () => t("The English test: read and write sentences", "El examen de inglés: lee y escribe oraciones") },
  interview: { view: interview, group: "practice", icon: "interview", label: () => t("Practice interview", "Entrevista de práctica"), short: () => t("Interview", "Entrevista"), desc: () => t("Like the real civics test: 12 right to pass", "Como el examen real: 12 correctas para pasar") },
  state: { view: mystate, group: "you", icon: "pin", label: () => t("My state & settings", "Mi estado y ajustes"), desc: () => t("ZIP code, your officials, language and sounds", "Código postal, tus funcionarios, idioma y sonidos") },
  stats: { view: stats, group: "you", icon: "people", label: () => t("Community", "Comunidad"), desc: () => t("How many people study with Citizen Quest", "Cuántas personas estudian con Citizen Quest") },
  about: { view: about, group: "you", icon: "info", label: () => t("About", "Acerca de"), desc: () => t("Sources, privacy and how to report a mistake", "Fuentes, privacidad y cómo reportar un error") },
  more: { view: more, group: null, icon: "menu", label: () => t("More", "Más") },
};
const TABS = ["home", "cards", "interview", "english", "more"];

const main = $("#app");
let current = "";

const app = {
  routes: ROUTES,
  groups: GROUPS,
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
  $("#sidenav").innerHTML = GROUPS.map(([g, name]) => {
    const links = Object.entries(ROUTES).filter(([, r]) => r.group === g).map(([k, r]) => `<a href="#${k}" data-r="${k}">${icon(r.icon)}<span>${r.label()}</span></a>`).join("");
    return (g ? `<p class="navlabel">${name()}</p>` : "") + links;
  }).join("");
  $("#tabbar").innerHTML = TABS.map(k => `<a href="#${k}" data-r="${k}">${icon(ROUTES[k].icon)}<span>${(ROUTES[k].short || ROUTES[k].label)()}</span></a>`).join("");
  const link = k => `<a href="#${k}">${ROUTES[k].label()}</a>`;
  $("#footer").innerHTML = `
    <div class="foot">
      <div class="foot-brand">
        <b>Citizen Quest</b>
        <p class="byline">${t("Created by", "Creado por")} Framber Rodriguez</p>
        <p>${t("Free practice for the U.S. citizenship test, in English and Spanish.", "Práctica gratis para el examen de ciudadanía de EE. UU., en inglés y español.")}</p>
        <p class="disclaimer">${t("An independent study tool. Not affiliated with USCIS or any government agency. For official information, visit", "Una herramienta de estudio independiente. No está afiliada con USCIS ni con ninguna agencia del gobierno. Para información oficial, visita")} <a href="https://www.uscis.gov/citizenship" target="_blank" rel="noopener">uscis.gov</a>.</p>
      </div>
      <nav aria-label="${t("Study", "Estudiar")}"><b>${t("Study", "Estudiar")}</b>${["cards", "guide", "quiz", "english", "interview"].map(link).join("")}</nav>
      <nav aria-label="${t("Project", "Proyecto")}"><b>${t("Project", "Proyecto")}</b>${link("about")}<a href="#about/privacy">${t("Privacy", "Privacidad")}</a><a href="${mystate.REPO}" target="_blank" rel="noopener">${t("Source code", "Código fuente")}</a><a href="${mystate.REPO}/issues/new/choose" target="_blank" rel="noopener">${t("Report a mistake", "Reportar un error")}</a></nav>
    </div>
    <p class="foot-legal">${t("Created by", "Creado por")} Framber Rodriguez · © 2026 · ${t("Open source under the MIT license", "Código abierto bajo la licencia MIT")} · ${t("Questions follow the 2025 civics test (128 questions)", "Preguntas del examen de civismo 2025 (128 preguntas)")}</p>`;
  markNav();
}

function markNav() {
  const tab = TABS.includes(current) ? current : "more";
  $$("[data-r]").forEach(a => { const on = a.closest("#tabbar") ? a.dataset.r === tab : a.dataset.r === current; a.classList.toggle("on", on); on ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current"); });
}

function show(name, keepScroll) {
  const [base, sub] = String(name).split("/");
  const route = ROUTES[base] ? base : "home";
  if (current && current !== route) ROUTES[current].view.leave?.();
  try { speechSynthesis.cancel(); } catch { /* no speech */ }
  const y = scrollY;
  current = route;
  ROUTES[route].view.render(main, app);
  // Section label above each page title, e.g. "PRACTICE".
  const group = GROUPS.find(([g]) => g && g === ROUTES[route].group);
  const head = main.querySelector(".pagehead");
  if (group && head) head.insertAdjacentHTML("afterbegin", `<p class="eyebrow">${group[1]()}</p>`);
  if (ROUTES[route].group && ROUTES[route].group !== "you" && route !== store.last) { store.last = route; save(); }
  markNav();
  const target = sub && document.getElementById(sub);
  if (target) target.scrollIntoView();
  else if (keepScroll) scrollTo(0, y); else { scrollTo(0, 0); main.focus({ preventScroll: true }); }
}

addEventListener("hashchange", () => show(location.hash.slice(1)));

$("#langBtn").onclick = () => { store.es = !store.es; save(); app.refresh(); };
$("#stateChip").onclick = () => { location.hash = "#state"; };

// ---------- first visit ----------
function welcome() {
  const d = $("#welcome");
  const draw = () => {
    d.innerHTML = `
      <div class="head"><h2 id="welcome-title">${t("Welcome to Citizen Quest", "Bienvenido a Citizen Quest")}</h2><p style="margin:6px 0 0;opacity:.9">${t("Free practice for the U.S. citizenship test.", "Práctica gratis para el examen de ciudadanía de EE. UU.")}</p><p class="byline light">${t("Created by", "Creado por")} Framber Rodriguez</p></div>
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

// Optional Google sign-in and anonymous usage counts (only when js/firebase-config.js is filled in).
if (cloudReady) addEventListener("load", () => startCloud(() => app.refresh()));

// Offline use and "Add to Home Screen".
if ("serviceWorker" in navigator && (location.protocol === "https:" || location.hostname === "localhost")) {
  addEventListener("load", () => navigator.serviceWorker.register("./sw.js").catch(() => {}));
}
