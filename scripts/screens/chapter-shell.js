/* =============================================================
   WEB 12 · Armazón común de los capítulos
   Portada (numeral + título) que se recoge para dejar paso a la
   escena del capítulo, y el "momento del sello" al completarlo.

   Cada capítulo es un módulo en scripts/chapters/chapter-0N.js con:
     export default {
       mount(stage, ctx) { …; return cleanup }   // obligatorio
     }
   ctx = {
     chapter, index, completed,                // datos y estado
     state: { get(k, def), set(k, v), all() }, // memoria del capítulo
     complete(),                               // ¡solo al cumplir las condiciones!
     audio, toast, device, content
   }
   ============================================================= */

import { html, $, setText, centerOf } from "../ui/dom.js";
import { createSealSVG, ensureSealDefs } from "../ui/seal.js";
import { ROUTES } from "../navigation.js";
import { toast, reducedMotion } from "../ui/feedback.js";
import { loadChapter } from "../chapters/registry.js";

export function mount(root, app, { n }) {
  const { CONTENT, progress, audio, device } = app;
  const chapter = CONTENT.chapters[n - 1];
  const E = CONTENT.chapterEnd;
  const wasCompleted = progress.status(chapter.id) === "completed";

  root.append(html(`
    <section class="scene chapter" data-chapter="${chapter.id}" aria-labelledby="chapter-title">
      <header class="chapter__head">
        <span class="chapter__numeral" aria-hidden="true"></span>
        <span class="t-eyebrow" data-eyebrow></span>
        <h1 class="t-h1 chapter__title" id="chapter-title" tabindex="-1"></h1>
        <p class="chapter__revisit t-small" data-revisit hidden></p>
      </header>
      <div class="chapter__stage" data-stage aria-live="polite"></div>
      <footer class="chapter__end" data-end hidden>
        <div class="chapter__seal" data-seal></div>
        <span class="t-eyebrow t-gold" data-end-eyebrow></span>
        <p class="t-h2" data-end-title></p>
        <div class="chapter__end-actions">
          <button class="btn-invite" type="button" data-next>
            <span class="btn-invite__gem"></span><span data-next-label></span><span class="btn-invite__gem"></span>
          </button>
          <button class="btn-line" type="button" data-journal></button>
        </div>
      </footer>
    </section>`));

  const scene = $(".chapter", root);
  $(".chapter__numeral", scene).textContent = chapter.numeral;
  $("[data-eyebrow]", scene).textContent = `Capítulo ${chapter.numeral}`;
  $("#chapter-title", scene).textContent = chapter.title;
  if (wasCompleted) {
    const r = $("[data-revisit]", scene);
    setText(r, E.revisit);
    r.hidden = false;
  }

  // La portada se muestra y luego se recoge (más rápido al releer).
  const enterT = setTimeout(() => scene.classList.add("is-entered"),
    reducedMotion ? 0 : wasCompleted ? 900 : 2200);

  /* ---- Momento del sello ---- */
  ensureSealDefs();
  const end = $("[data-end]", scene);
  function showEnd({ celebrate }) {
    const sealBox = $("[data-seal]", end);
    sealBox.innerHTML = "";
    const seal = document.createElement("span");
    seal.className = "seal";
    seal.dataset.state = "completed";
    seal.append(createSealSVG({ numeral: chapter.numeral, icon: chapter.icon, seed: n + 2 }));
    sealBox.append(seal);
    setText($("[data-end-eyebrow]", end), E.eyebrow);
    $("[data-end-title]", end).textContent = chapter.title;

    const isLast = n === CONTENT.chapters.length;
    setText($("[data-next-label]", end), isLast ? E.toClosing : E.next);
    setText($("[data-journal]", end), E.toJournal);
    end.hidden = false;
    end.classList.toggle("is-celebrating", celebrate);
    if (celebrate) {
      audio.sfx("seal");
      setTimeout(() => end.scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth", block: "center" }), 120);
    }
  }
  $("[data-next]", end).addEventListener("click", e => {
    const isLast = n === CONTENT.chapters.length;
    app.go(isLast ? ROUTES.closing() : ROUTES.chapter(n + 1), { point: centerOf(e.currentTarget), slow: true });
  });
  $("[data-journal]", end).addEventListener("click", e =>
    app.go(ROUTES.journal(), { point: centerOf(e.currentTarget) }));

  /* ---- Contexto del capítulo ---- */
  const ctx = {
    chapter,
    index: n,
    get completed() { return progress.status(chapter.id) === "completed"; },
    state: progress.chapterState(chapter.id),
    complete() {
      if (progress.complete(chapter.id)) showEnd({ celebrate: true });
    },
    audio, toast, device, content: CONTENT,
  };

  let cleanup = () => {};
  let alive = true;
  loadChapter(chapter.id).then(mod => {
    if (!alive) return;
    cleanup = mod.mount($("[data-stage]", scene), ctx) || (() => {});
    if (wasCompleted) showEnd({ celebrate: false });
  }).catch(err => {
    console.error(err);
    $("[data-stage]", scene).textContent = "No se pudo cargar este capítulo.";
  });

  return () => { alive = false; clearTimeout(enterT); cleanup(); };
}

export const title = (app, { n }) => `WEB 12 · Capítulo ${app.CONTENT.chapters[n - 1].numeral}`;
