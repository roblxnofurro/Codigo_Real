/* =============================================================
   WEB 12 · El diario (índice de capítulos)
   ============================================================= */

import { html, $, setText, centerOf } from "../ui/dom.js";
import { createChapterMap } from "../ui/chapter-map.js";
import { fill } from "../data/content.js";
import { ROUTES } from "../navigation.js";
import { toast, confirmDialog } from "../ui/feedback.js";

export function mount(root, app) {
  const { CONTENT, progress, audio } = app;
  const T = CONTENT.journal;

  root.append(html(`
    <section class="scene journal" aria-labelledby="journal-title">
      <div class="journal__head">
        <span class="t-eyebrow reveal" data-eyebrow></span>
        <h1 class="t-h1 reveal" style="--i:1" id="journal-title" tabindex="-1" data-title></h1>
        <p class="t-lead reveal" style="--i:2" data-lead></p>
        <p class="journal__progress reveal" style="--i:3" data-progress></p>
      </div>

      <nav class="chapter-map" aria-label="Capítulos" data-map></nav>

      <div class="journal__continue">
        <span class="t-eyebrow" data-continue-label></span>
        <button class="btn-invite" type="button" data-continue>
          <span class="btn-invite__gem"></span><span data-continue-text></span><span class="btn-invite__gem"></span>
        </button>
      </div>

      <div class="journal__foot">
        <button class="btn-text" type="button" data-prologue></button>
        <button class="btn-text btn-text--muted" type="button" data-reset></button>
      </div>
    </section>`));

  const scene = $(".journal", root);
  setText($("[data-eyebrow]", scene), T.eyebrow);
  setText($("[data-title]", scene), T.title);
  setText($("[data-lead]", scene), T.lead);
  setText($("[data-prologue]", scene), T.prologueLink);
  setText($("[data-reset]", scene), T.resetLabel);

  const map = createChapterMap($("[data-map]", scene), {
    chapters: CONTENT.chapters,
    labels: T.status,
    stateOf: id => progress.status(id),
    onOpen: (ch, el) => {
      audio.sfx("tap");
      app.go(ROUTES.chapter(CONTENT.chapters.indexOf(ch) + 1), { point: centerOf(el), slow: true });
    },
    onLocked: (_ch, el) => {
      el.classList.remove("is-denied");
      el.getBoundingClientRect();
      el.classList.add("is-denied");
      audio.sfx("deny");
      toast(T.lockedMessage);
    },
  });

  function render(animate) {
    // Primero lo que ya se había visto; luego crece hasta el estado real.
    const reach = map.render(animate ? { animate } : { animate, reach: app.vineReach ?? -1 });
    if (animate) app.vineReach = reach;
    const n = progress.completedCount, total = progress.ids.length;
    $("[data-progress]", scene).innerHTML =
      fill(T.progress, { n: `<strong>${n}</strong>`, total });
    const nextId = progress.next();
    const next = CONTENT.chapters.find(c => c.id === nextId);
    const label = $("[data-continue-label]", scene);
    const btn = $("[data-continue]", scene);
    if (next) {
      label.textContent = `Capítulo ${next.numeral} · ${next.title}`;
      setText($("[data-continue-text]", scene), T.continueLabel);
    } else {
      label.textContent = T.allDone;
      setText($("[data-continue-text]", scene), T.closingLink);
    }
    btn.onclick = e => {
      audio.sfx("tap");
      app.go(next ? ROUTES.chapter(CONTENT.chapters.indexOf(next) + 1) : ROUTES.closing(),
             { point: centerOf(e.currentTarget), slow: true });
    };
  }

  // La enredadera crece cuando la escena ya es visible (tras el velo).
  render(false);
  const growT = setTimeout(() => render(true), app.firstRender ? 300 : 1300);

  $("[data-prologue]", scene).addEventListener("click", e =>
    app.go(ROUTES.prologue(), { point: centerOf(e.currentTarget) }));

  $("[data-reset]", scene).addEventListener("click", async () => {
    const R = CONTENT.reset;
    const ok = await confirmDialog({ title: R.title, body: R.body, confirm: R.confirm, cancel: R.cancel });
    if (!ok) return;
    progress.reset();
    toast(R.done);
    app.go(ROUTES.home());
  });

  return () => { clearTimeout(growT); map.destroy(); };
}

export const title = () => "WEB 12 · El diario";
