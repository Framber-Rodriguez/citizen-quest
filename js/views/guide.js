// Study guide: every question and answer on one page, searchable and printable.
import { store } from "../store.js";
import { t, esc, icon, $ } from "../ui.js";
import { allResolved, catName, officials, placeName } from "../officials.js";

const ui = { q: "", cat: "all" };
const fold = s => String(s).toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");

export function render(root) {
  const o = officials();
  root.innerHTML = `
    <div class="pagehead"><h1>${t("Study guide", "Guía de estudio")}</h1><p>${t("All 128 civics questions of the 2025 test with short answers.", "Las 128 preguntas de civismo del examen 2025 con respuestas cortas.")} ${o ? t("Answers for ", "Respuestas para ") + esc(placeName(o)) + "." : ""}</p></div>
    <div class="toolbar no-print">
      <label class="sr" for="find">${t("Search", "Buscar")}</label>
      <input id="find" class="input" type="search" placeholder="${t("Search questions…", "Buscar preguntas…")}" value="${esc(ui.q)}" style="flex:1;min-width:200px;min-height:48px;padding:10px 14px;border:1.5px solid var(--line);border-radius:12px;font-size:16px">
      <select id="cat" class="input">${["all", "government", "history", "symbols"].map(c => `<option value="${c}" ${ui.cat === c ? "selected" : ""}>${c === "all" ? t("All topics", "Todos los temas") : catName(c)}</option>`).join("")}</select>
      <button class="btn ghost" id="print">${icon("print")} ${t("Print", "Imprimir")}</button>
    </div>
    <p class="muted small" id="shown"></p>
    <div class="card" id="list"></div>`;
  const list = $("#list", root);
  const draw = () => {
    const words = fold(ui.q).split(/\s+/).filter(Boolean);
    const items = allResolved().filter(x => (ui.cat === "all" || x.cat === ui.cat) && words.every(w => fold([x.n, x.q, x.a, x.alt, x.es.q, x.es.a].join(" ")).includes(w)));
    $("#shown", root).textContent = `${items.length} ${t("questions", "preguntas")}`;
    list.innerHTML = items.length ? items.map(x => `
      <div class="guide-item">
        <b>${x.n}. ${esc(x.q)}</b>
        ${store.es && x.es.q !== x.q ? `<div class="es">${esc(x.es.q)}</div>` : ""}
        <span class="a">${esc(x.a)}</span>${x.alt ? ` <span class="muted small">· ${t("also", "también")}: ${esc(x.alt)}</span>` : ""}
        ${store.es && x.es.a && x.es.a !== x.a ? `<div class="es">${esc(x.es.a)}</div>` : ""}
        ${x.note ? `<div class="note small">${esc(store.es ? x.esNote : x.note)}</div>` : ""}
      </div>`).join("") : `<p class="muted">${t("Nothing found.", "No se encontró nada.")}</p>`;
  };
  $("#find", root).oninput = e => { ui.q = e.target.value; draw(); };
  $("#cat", root).onchange = e => { ui.cat = e.target.value; draw(); };
  $("#print", root).onclick = () => print();
  draw();
}
