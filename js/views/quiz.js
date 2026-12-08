// Quiz game: 10 questions, four colored answers, a timer and points.
import { store, save, mark } from "../store.js";
import { t, esc, icon, shuffle, say, beep, confetti, toTop, SHAPES, $ } from "../ui.js";
import { CIVICS } from "../data/civics.js";
import { resolve } from "../officials.js";
import { meta, answer } from "../card.js";
import { track } from "../cloud.js";

const ROUND = 10, SECONDS = 20;
let game = null, timer = null;

const stop = () => { clearInterval(timer); timer = null; };
export const leave = stop;

function newGame(cat) {
  const pool = CIVICS.map(resolve).filter(x => x.ok && x.wrong.length >= 3 && (cat === "all" || x.cat === cat));
  // Questions you don't know yet come up more often.
  const weighted = shuffle(pool).sort((a, b) => (store.m[a.n] ?? -1) - (store.m[b.n] ?? -1) + (Math.random() - 0.5) * 3);
  game = { cat, list: weighted.slice(0, ROUND), i: 0, right: 0, pts: 0, results: [], answered: false };
}

export function render(root) {
  stop();
  if (!game) return renderStart(root);
  if (game.i >= game.list.length) return renderEnd(root);
  renderQuestion(root);
}

function renderStart(root) {
  const cats = [["all", t("Everything", "Todo")], ["government", t("Government", "Gobierno")], ["history", t("History", "Historia")], ["symbols", t("Symbols & holidays", "Símbolos y días festivos")]];
  root.innerHTML = `
    <div class="stage">
      <div class="pagehead"><h1>${t("Quiz game", "Juego de preguntas")}</h1><p>${t(`${ROUND} questions. Tap the color with the right answer. Faster answers win more points.`, `${ROUND} preguntas. Toca el color con la respuesta correcta. Si contestas rápido, ganas más puntos.`)}</p></div>
      <div class="card">
        <h2>${t("Pick a topic", "Escoge un tema")}</h2>
        <div class="tiles">${cats.map(([v, l], i) => `<button class="tile" data-cat="${v}">${SHAPES[i]}<span>${l}</span></button>`).join("")}</div>
        <p class="muted small" style="margin-top:16px">${t("Total points", "Puntos totales")}: <b>${store.pts.toLocaleString()}</b>${store.timer ? "" : " · " + t("Timer is off", "Reloj apagado")}</p>
      </div>
    </div>`;
  root.querySelectorAll("[data-cat]").forEach(b => b.onclick = () => { newGame(b.dataset.cat); render(root); });
}

function renderQuestion(root) {
  const x = game.list[game.i];
  const opts = shuffle([0, 1, 2, 3]).map(k => k === 0 ? { en: x.a, es: x.es.a, ok: true } : { en: x.wrong[k - 1], es: x.es.wrong?.[k - 1], ok: false });
  game.answered = false;
  let left = SECONDS * 10;

  root.innerHTML = `
    <div class="stage">
      <div class="statusline"><span>${t("Question", "Pregunta")} ${game.i + 1} ${t("of", "de")} ${game.list.length}</span><span class="spacer"></span><span>★ ${game.pts.toLocaleString()} ${t("points", "puntos")}</span></div>
      ${store.timer ? `<div class="progress" aria-hidden="true"><div id="bar"></div></div>` : `<div style="height:14px"></div>`}
      <article class="qcard" id="q">
        ${meta(x)}
        <div class="qtext">${esc(x.q)}</div>
        ${store.es && x.es.q !== x.q ? `<div class="es">${esc(x.es.q)}</div>` : ""}
        <div class="row" style="margin-top:10px"><button class="btn ghost" id="listen">${icon("sound")} ${t("Listen", "Escuchar")}</button></div>
      </article>
      <div class="tiles" id="tiles">${opts.map((o, i) => `<button class="tile" data-i="${i}">${SHAPES[i]}<span>${esc(o.en)}${store.es && o.es && o.es !== o.en ? `<span class="sub">${esc(o.es)}</span>` : ""}</span></button>`).join("")}</div>
      <div id="after"></div>
    </div>`;

  $("#listen", root).onclick = () => say(x.q);
  if (store.auto) say(x.q);

  const pick = i => {
    if (game.answered) return;
    game.answered = true; stop();
    const ok = i >= 0 && opts[i].ok;
    const gained = ok ? 500 + Math.round((store.timer ? left / (SECONDS * 10) : 1) * 500) : 0;
    game.pts += gained; if (ok) game.right++;
    game.results.push({ x, ok });
    mark(x.n, ok); beep(ok);
    root.querySelectorAll(".tile").forEach((b, k) => {
      b.disabled = true;
      if (opts[k].ok) b.classList.add("right"); else { b.classList.add("dim"); if (k === i) b.classList.add("wrong"); }
    });
    const after = $("#after", root);
    after.innerHTML = `
      <div class="qcard" style="margin-top:16px">
        <div class="verdict ${ok ? "ok" : "no"}">${ok ? t(`Right! +${gained}`, `¡Correcto! +${gained}`) : i < 0 ? t("Time is up", "Se acabó el tiempo") : t("Not this time", "Esta vez no")}</div>
        ${answer(x)}
      </div>
      <div class="actions sticky"><button class="btn primary big wide" id="next">${game.i + 1 < game.list.length ? t("Next question", "Siguiente pregunta") : t("See my score", "Ver mi resultado")} ›</button></div>`;
    $("#next", root).onclick = () => { game.i++; render(root); window.scrollTo({ top: 0 }); };
    toTop(after);
  };

  root.querySelectorAll(".tile").forEach(b => b.onclick = () => pick(+b.dataset.i));
  if (store.timer) {
    const bar = $("#bar", root);
    timer = setInterval(() => {
      left--;
      bar.style.width = (left / (SECONDS * 10)) * 100 + "%";
      if (left <= 0) pick(-1);
    }, 100);
  }
}

function renderEnd(root) {
  store.pts += game.pts; store.quizzes = (store.quizzes || 0) + 1; save(); track("quiz_done");
  const { right, list, results } = game;
  const great = right >= Math.ceil(list.length * 0.8);
  if (great) confetti();
  const missed = results.filter(r => !r.ok);
  root.innerHTML = `
    <div class="stage">
      <div class="card result">
        <p class="muted">${t("Your score", "Tu resultado")}</p>
        <div class="big">${right} / ${list.length}</div>
        <div class="dots" style="justify-content:center">${results.map(r => `<i class="${r.ok ? "y" : "n"}"></i>`).join("")}</div>
        <div class="verdict ${great ? "ok" : ""}">${great ? t("Excellent work!", "¡Excelente trabajo!") : right >= list.length / 2 ? t("Good job. Keep practicing!", "Buen trabajo. ¡Sigue practicando!") : t("Keep going. You are learning!", "Sigue así. ¡Estás aprendiendo!")}</div>
        <p>+${game.pts.toLocaleString()} ${t("points", "puntos")} · ${t("Total", "Total")}: <b>${store.pts.toLocaleString()}</b></p>
        <div class="row" style="justify-content:center;margin-top:14px">
          <button class="btn primary big" id="again">${t("Play again", "Jugar otra vez")}</button>
          <button class="btn ghost big" id="topic">${t("Change topic", "Cambiar tema")}</button>
        </div>
      </div>
      ${missed.length ? `<div class="card section"><h2>${t("Study these again", "Estudia estas otra vez")}</h2><div class="list-missed">${missed.map(({ x }) => `<div class="guide-item"><b>${x.n}. ${esc(x.q)}</b><span class="a">${esc(x.a)}</span>${store.es && x.es.a !== x.a ? `<div class="es">${esc(x.es.a)}</div>` : ""}</div>`).join("")}</div></div>` : ""}
    </div>`;
  const cat = game.cat;
  $("#again", root).onclick = () => { newGame(cat); render(root); };
  $("#topic", root).onclick = () => { game = null; render(root); };
  game = null; // leaving and coming back starts fresh
}
