// "More" (phone menu): every screen, grouped like the desktop side menu.
import { t, icon } from "../ui.js";

export function render(root, app) {
  root.innerHTML = `
    <div class="pagehead"><h1>${t("Menu", "Menú")}</h1></div>
    ${app.groups.filter(([g]) => g).map(([g, name]) => `
      <section class="section">
        <h2 class="listhead">${name()}</h2>
        <div class="menulist">
          ${Object.entries(app.routes).filter(([, r]) => r.group === g).map(([k, r]) => `
            <a href="#${k}"><span class="ico">${icon(r.icon)}</span><span><b>${r.label()}</b><small>${r.desc?.() || ""}</small></span>${icon("arrow")}</a>`).join("")}
        </div>
      </section>`).join("")}`;
}
