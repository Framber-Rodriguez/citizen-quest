// The optional "Save my progress with Google" card, used on the home and "My state" pages.
import { t, esc } from "./ui.js";
import { cloudReady, currentUser, signIn, signOutUser } from "./cloud.js";

const G = '<svg viewBox="0 0 48 48" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.8 2.4 30.3 0 24 0 14.6 0 6.6 5.4 2.7 13.3l7.9 6.1C12.5 13.6 17.8 9.5 24 9.5z"/><path fill="#4285F4" d="M46.5 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.7c-.6 3-2.3 5.5-4.8 7.2l7.7 6c4.5-4.2 6.9-10.3 6.9-17.7z"/><path fill="#FBBC05" d="M10.6 28.6c-.5-1.4-.8-3-.8-4.6s.3-3.2.8-4.6l-7.9-6.1C1 16.6 0 20.2 0 24s1 7.4 2.7 10.7l7.9-6.1z"/><path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.7-6c-2.1 1.4-4.9 2.3-8.2 2.3-6.2 0-11.5-4.1-13.4-9.9l-7.9 6.1C6.6 42.6 14.6 48 24 48z"/></svg>';

/** HTML for the account card ("" when Firebase is not set up yet). */
export function accountCard(compact) {
  if (!cloudReady) return "";
  const u = currentUser();
  if (u) return `
    <div class="card account">
      <div class="who">
        ${u.photoURL ? `<img src="${esc(u.photoURL)}" alt="" referrerpolicy="no-referrer">` : `<span class="avatar">${esc((u.displayName || u.email || "?")[0])}</span>`}
        <div><b>${esc(u.displayName || t("Signed in", "Sesión iniciada"))}</b><small>${esc(u.email || "")}</small></div>
      </div>
      <p class="muted small">${t("Your progress is saved to your Google account. Sign in on any phone or computer to continue.", "Tu progreso se guarda en tu cuenta de Google. Inicia sesión en cualquier teléfono o computadora para continuar.")}</p>
      ${compact ? "" : `<button class="btn ghost" data-signout>${t("Sign out", "Cerrar sesión")}</button>`}
    </div>`;
  return `
    <div class="card account">
      <h2>${t("Save your progress", "Guarda tu progreso")} <span class="badge">${t("Optional", "Opcional")}</span></h2>
      <p class="muted" style="margin-top:6px">${t("Sign in with Google to keep your stars and scores, and continue on another phone or computer. You can use the whole app without signing in.", "Inicia sesión con Google para guardar tus estrellas y resultados, y continuar en otro teléfono o computadora. Puedes usar toda la app sin iniciar sesión.")}</p>
      <button class="btn google" data-signin>${G} ${t("Sign in with Google", "Iniciar sesión con Google")}</button>
      <p class="hint small" data-msg role="status"></p>
      ${compact ? "" : `<p class="muted small">${t("If you sign in, your name, email and study progress are saved in Citizen Quest’s Firebase database. Only you can read your progress; the app’s creator can see the list of accounts. See", "Si inicias sesión, tu nombre, correo y progreso se guardan en la base de datos de Citizen Quest en Firebase. Solo tú puedes leer tu progreso; el creador de la app puede ver la lista de cuentas. Mira")} <a href="#about/privacy">${t("Privacy", "Privacidad")}</a>.</p>`}
    </div>`;
}

/** Wire the buttons of an account card inside root. */
export function wireAccount(root) {
  root.querySelector("[data-signin]")?.addEventListener("click", async e => {
    const b = e.currentTarget, msg = root.querySelector("[data-msg]");
    b.disabled = true;
    try { await signIn(); }
    catch { if (msg) msg.textContent = t("Could not sign in. Check your internet connection and try again.", "No se pudo iniciar sesión. Revisa tu conexión a internet e inténtalo otra vez."); }
    b.disabled = false;
  });
  root.querySelector("[data-signout]")?.addEventListener("click", () => signOutUser());
}
