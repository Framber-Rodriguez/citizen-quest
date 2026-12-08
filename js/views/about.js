// About: what the project is, where the answers come from, privacy, and how to help.
import { t, fmtDate } from "../ui.js";
import { DATA_CHECKED } from "../data/states.js";
import { REPO } from "./state.js";

const ext = (href, text) => `<a href="${href}" target="_blank" rel="noopener">${text}</a>`;

export function render(root) {
  root.innerHTML = `
    <div class="pagehead"><h1>${t("About Citizen Quest", "Acerca de Citizen Quest")}</h1>
      <p>${t("A free, open-source study app that helps people prepare for the U.S. naturalization interview.", "Una app de estudio gratuita y de código abierto que ayuda a prepararse para la entrevista de naturalización de EE. UU.")}</p></div>

    <div class="card creator">
      <span class="avatar" aria-hidden="true">FR</span>
      <div>
        <p class="eyebrow">${t("Created by", "Creado por")}</p>
        <h2>Framber Rodriguez</h2>
        <p class="muted">${t("Citizen Quest is a personal project by Framber Rodriguez, made for immigrants across the United States who are preparing for their citizenship test.", "Citizen Quest es un proyecto personal de Framber Rodriguez, creado para los inmigrantes de todo Estados Unidos que se preparan para su examen de ciudadanía.")}</p>
      </div>
    </div>

    <div class="doc">
      <section class="card" id="mission">
        <h2>${t("Why it exists", "Por qué existe")}</h2>
        <p>${t("Many people studying for citizenship are learning English at the same time. Citizen Quest explains every answer in easy words, reads questions out loud, offers Spanish help, and turns practice into a game — so anyone can learn, even with no background.", "Muchas personas que estudian para la ciudadanía también están aprendiendo inglés. Citizen Quest explica cada respuesta con palabras fáciles, lee las preguntas en voz alta, ofrece ayuda en español y convierte la práctica en un juego, para que cualquier persona pueda aprender, aunque no sepa nada del tema.")}</p>
      </section>

      <section class="card" id="sources">
        <h2>${t("Where the answers come from", "De dónde vienen las respuestas")}</h2>
        <ul class="ticks">
          <li>${t("Civics: the official USCIS 2025 civics test (128 questions).", "Civismo: el examen oficial de civismo 2025 de USCIS (128 preguntas).")} ${ext("https://www.uscis.gov/citizenship/find-study-materials-and-resources", "uscis.gov")}</li>
          <li>${t("English: the official USCIS reading and writing vocabulary lists. Every practice sentence uses only those words.", "Inglés: las listas oficiales de vocabulario de lectura y escritura de USCIS. Cada oración de práctica usa solo esas palabras.")}</li>
          <li>${t("Senators, governors and capitals:", "Senadores, gobernadores y capitales:")} ${ext("https://www.senate.gov/senators/", "senate.gov")}, ${ext("https://www.nga.org/governors/", "nga.org")} ${t("and state election results.", "y resultados electorales de cada estado.")} ${t("Last checked", "Última revisión")}: ${fmtDate(DATA_CHECKED)}.</li>
          <li>${t("Representatives:", "Representantes:")} ${ext("https://www.house.gov/representatives/find-your-representative", "house.gov")}</li>
        </ul>
        <p class="note">${t("Officials change after elections. At your interview, answer with the people in office that day.", "Los funcionarios cambian después de las elecciones. En tu entrevista, contesta con las personas en el cargo ese día.")}</p>
      </section>

      <section class="card" id="privacy">
        <h2>${t("Privacy", "Privacidad")}</h2>
        <ul class="ticks">
          <li>${t("No ads. Signing in is optional: you can use the whole app without an account.", "Sin anuncios. Iniciar sesión es opcional: puedes usar toda la app sin una cuenta.")}</li>
          <li>${t("Anonymous usage counts: to know how many people the app helps, it counts devices (with a random number made on your device), the state you chose (two letters, like TX), your language, phone or computer, and finished quizzes, interviews and English rounds. No name, email or ZIP code. You can turn this off in “My state & settings”.", "Conteos anónimos de uso: para saber a cuántas personas ayuda la app, se cuentan los aparatos (con un número al azar creado en tu aparato), el estado que escogiste (dos letras, como TX), tu idioma, si usas teléfono o computadora, y los quizzes, entrevistas y rondas de inglés terminados. Sin nombre, correo ni código postal. Puedes apagarlo en “Mi estado y ajustes”.")}</li>
          <li>${t("If you sign in with Google: your name, email and study progress are saved in the app’s Firebase database (a Google service). Only you can read your progress. The app’s creator can see the list of accounts (name and email) and the total number of users. To delete your account, open an issue on GitHub or contact the creator.", "Si inicias sesión con Google: tu nombre, correo y progreso se guardan en la base de datos de la app en Firebase (un servicio de Google). Solo tú puedes leer tu progreso. El creador de la app puede ver la lista de cuentas (nombre y correo) y el número total de usuarios. Para borrar tu cuenta, abre un reporte en GitHub o contacta al creador.")}</li>
          <li>${t("Your ZIP code is turned into a state on your device. The ZIP code itself is never sent anywhere.", "Tu código postal se convierte en un estado dentro de tu aparato. El código postal nunca se envía a ningún lugar.")}</li>
          <li>${t("Without signing in, progress and settings are saved only in this browser. You can erase them in “My state & settings”.", "Sin iniciar sesión, el progreso y los ajustes se guardan solo en este navegador. Puedes borrarlos en “Mi estado y ajustes”.")}</li>
          <li>${t("Speech features use your browser’s built-in voice and microphone tools.", "Las funciones de voz usan las herramientas de voz y micrófono de tu navegador.")}</li>
        </ul>
      </section>

      <section class="card" id="disclaimer">
        <h2>${t("Important", "Importante")}</h2>
        <p>${t("Citizen Quest is an independent study tool. It is not affiliated with, endorsed by, or connected to U.S. Citizenship and Immigration Services (USCIS) or any government agency. It is not legal advice. For official information, visit", "Citizen Quest es una herramienta de estudio independiente. No está afiliada, respaldada ni conectada con el Servicio de Ciudadanía e Inmigración de los Estados Unidos (USCIS) ni con ninguna agencia del gobierno. No es asesoría legal. Para información oficial, visita")} ${ext("https://www.uscis.gov/citizenship", "uscis.gov")}.</p>
      </section>

      <section class="card" id="help">
        <h2>${t("Help improve it", "Ayuda a mejorarla")}</h2>
        <p>${t("Found a wrong answer or a problem? Tell us on GitHub. The code is open source under the MIT license.", "¿Encontraste una respuesta incorrecta o un problema? Avísanos en GitHub. El código es abierto bajo la licencia MIT.")}</p>
        <div class="row">
          <a class="btn primary" href="${REPO}/issues/new/choose" target="_blank" rel="noopener">${t("Report a mistake", "Reportar un error")}</a>
          <a class="btn ghost" href="${REPO}" target="_blank" rel="noopener">${t("View source code", "Ver el código fuente")}</a>
        </div>
      </section>
    </div>`;
}
