/* =============================================================
   WEB 12 · Capítulo IV · Preguntas sin respuesta

   Tarjetas cerradas sobre una mesa, cada una distinta (sello postal,
   lacre, cinta o matasellos; inclinación y tamaño propios).
     1. Tocar una tarjeta la acerca y la gira: aparece la pregunta.
     2. Una segunda acción despliega la nota con la respuesta.
     3. Al guardarla vuelve a la mesa marcada como «Respondida».
   El capítulo se completa cuando todas están respondidas.

   Las preguntas y respuestas viven en CONTENT.ch4.cards: añadir o quitar
   elementos cambia el número de tarjetas sin tocar este archivo.
   Memoria (ctx.state): opened [n], revealed [n].
   ============================================================= */

import { html, $, $$, setText } from "../ui/dom.js";
import { fill } from "../data/content.js";
import { reducedMotion } from "../ui/feedback.js";

const NUMERALS = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII"];
const VARIANTS = ["stamp", "wax", "tape", "postmark"];      // se repiten en este orden
// Inclinación y desplazamiento de cada tarjeta (se reciclan si hay más).
const POSE = [[-4, -6], [3, 10], [-2, -2], [5, 6], [-5, 4], [2, -8]];

/** Ajusta un array guardado a la longitud actual de tarjetas. */
const fit = (arr, n) => Array.from({ length: n }, (_, i) => !!arr[i]);

export default {
  mount(stage, ctx) {
    const T = ctx.content.ch4;
    const cards = T.cards;
    const N = cards.length;
    const st = ctx.state;
    const all = ctx.completed;
    const opened = all ? fit([], N).map(() => true) : fit(st.get("opened", []), N);
    const revealed = all ? fit([], N).map(() => true) : fit(st.get("revealed", []), N);
    const timers = [];
    const later = (fn, ms) => timers.push(setTimeout(fn, reducedMotion ? 0 : ms));
    let current = -1;

    stage.append(html(`
      <div class="qdesk">
        <p class="t-lead qdesk__intro" data-intro></p>
        <p class="t-small t-muted" data-instruction></p>
        <ul class="qdesk__table" role="list" data-table>
          ${cards.map((_, i) => {
            const [rot, dy] = POSE[i % POSE.length];
            return `<li class="qdesk__slot" style="--rot:${rot}deg; --dy:${dy}px">
              <button type="button" class="qcard qcard--${VARIANTS[i % VARIANTS.length]}" data-card="${i}">
                <span class="qcard__numeral">${NUMERALS[i] ?? i + 1}</span>
                <span class="qcard__deco" aria-hidden="true"></span>
                <span class="qcard__state t-eyebrow" data-state></span>
                <span class="qcard__answered" aria-hidden="true"></span>
              </button>
            </li>`;
          }).join("")}
        </ul>
        <p class="t-small qdesk__progress" data-progress aria-live="polite"></p>
        <section class="qdesk__finale" data-finale hidden>
          <span class="t-eyebrow t-gold" data-f-eyebrow></span>
          <p class="qdesk__finale-text" data-f-text></p>
        </section>

        <dialog class="qview" data-view aria-labelledby="qview-title">
          <div class="qview__card" data-view-card>
            <div class="qview__face qview__face--front" aria-hidden="true">
              <span class="qcard__numeral" data-view-numeral></span>
            </div>
            <div class="qview__face qview__face--back paper paper--warm">
              <span class="t-eyebrow" id="qview-title" data-q-eyebrow></span>
              <p class="qview__question" data-question></p>
            </div>
          </div>
          <div class="qview__slip" data-slip>
            <div class="qview__slip-inner">
              <span class="t-eyebrow" data-a-eyebrow></span>
              <p class="qview__answer" data-answer></p>
            </div>
          </div>
          <div class="qview__actions">
            <button class="btn-invite" type="button" data-reveal>
              <span class="btn-invite__gem"></span><span data-reveal-label></span><span class="btn-invite__gem"></span>
            </button>
            <button class="btn-line" type="button" data-close></button>
          </div>
        </dialog>
      </div>`));

    const root = $(".qdesk", stage);
    const q = s => $(s, root);
    const buttons = $$("[data-card]", root);
    const view = q("[data-view]"), viewCard = q("[data-view-card]"), slip = q("[data-slip]");
    const revealBtn = q("[data-reveal]");

    setText(q("[data-intro]"), T.intro);
    setText(q("[data-instruction]"), T.instruction);
    setText(q("[data-q-eyebrow]"), T.questionEyebrow);
    setText(q("[data-a-eyebrow]"), T.answerEyebrow);
    setText(q("[data-reveal-label]"), T.reveal);
    setText(q("[data-close]"), T.close);
    setText(q("[data-f-eyebrow]"), T.finale.eyebrow);
    setText(q("[data-f-text]"), T.finale.text);

    function save() { st.set("opened", opened); st.set("revealed", revealed); }

    function paint() {
      buttons.forEach((b, i) => {
        const s = revealed[i] ? T.stateAnswered : opened[i] ? T.stateOpen : T.stateClosed;
        setText($("[data-state]", b), s);
        b.classList.toggle("is-open", opened[i]);
        b.classList.toggle("is-answered", revealed[i]);
        b.setAttribute("aria-label", `${fill(T.cardLabel, { n: i + 1, total: N })} · ${s}`);
      });
      const n = revealed.filter(Boolean).length;
      setText(q("[data-progress]"), fill(T.progress, { n, total: N }));
      q("[data-instruction]").hidden = n === N;
    }

    /* ---- Abrir una tarjeta ---- */
    function open(i) {
      current = i;
      opened[i] = true;
      save();
      ctx.audio.sfx("page");
      setText(q("[data-view-numeral]"), NUMERALS[i] ?? String(i + 1));
      setText(q("[data-question]"), cards[i].question);
      setText(q("[data-answer]"), cards[i].answer);
      view.className = `qview qview--${VARIANTS[i % VARIANTS.length]}`;
      viewCard.classList.remove("is-turned");
      slip.classList.toggle("is-open", revealed[i]);
      slip.classList.add("is-instant");
      revealBtn.hidden = revealed[i];
      view.showModal();
      // Gira en el siguiente cuadro para que se vea el giro
      requestAnimationFrame(() => requestAnimationFrame(() => {
        viewCard.classList.add("is-turned");
        slip.classList.remove("is-instant");
      }));
      (revealed[i] ? q("[data-close]") : revealBtn).focus();
      paint();
    }
    buttons.forEach((b, i) => b.addEventListener("click", () => open(i)));

    /* ---- Revelar la respuesta ---- */
    revealBtn.addEventListener("click", () => {
      if (current < 0) return;
      revealed[current] = true;
      save();
      ctx.audio.sfx("unlock");
      slip.classList.add("is-open");
      revealBtn.hidden = true;
      q("[data-close]").focus();
      paint();
    });

    /* ---- Guardar (cerrar) ---- */
    function close() {
      if (view.open) view.close();
    }
    q("[data-close]").addEventListener("click", close);
    view.addEventListener("click", e => { if (e.target === view) close(); });   // tocar fuera
    view.addEventListener("close", () => {
      if (view.open) return;          // el evento llega tarde y ya se abrió otra tarjeta
      const i = current;
      current = -1;
      if (i < 0) return;
      const b = buttons[i];
      b.focus({ preventScroll: true });
      if (revealed[i]) {
        b.classList.add("is-stamping");
        later(() => b.classList.remove("is-stamping"), 900);
        ctx.audio.sfx("seal");
      }
      if (revealed.every(Boolean)) later(() => finale(true), 900);
    });

    /* ---- Final ---- */
    function finale(animate) {
      const f = q("[data-finale]");
      if (!f.hidden) return;
      f.hidden = false;
      f.classList.toggle("is-revealing", animate);
      if (animate) {
        setTimeout(() => f.scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth", block: "center" }), 150);
        later(() => ctx.complete(), 3200);
      } else if (!ctx.completed) ctx.complete();
    }

    paint();
    if (N > 0 && revealed.every(Boolean)) finale(false);

    return () => { timers.forEach(clearTimeout); if (view.open) view.close(); };
  },
};
