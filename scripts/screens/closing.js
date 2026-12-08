/* =============================================================
   WEB 12 · Pantalla de cierre
   Solo accesible con los siete capítulos completados.
   Contenido definitivo en la Fase 7.
   ============================================================= */

import { html, $, setText, centerOf } from "../ui/dom.js";
import { ROUTES } from "../navigation.js";

export function mount(root, app) {
  const { CONTENT } = app;
  const T = CONTENT.closing;

  root.append(html(`
    <section class="scene closing" aria-labelledby="closing-title">
      <div class="closing__inner">
        <div class="closing__seals" aria-hidden="true">
          ${CONTENT.chapters.map((c, i) => `<i style="--i:${i}"></i>`).join("")}
        </div>
        <span class="t-eyebrow reveal" style="--i:2" data-eyebrow></span>
        <h1 class="t-h1 reveal" style="--i:3" id="closing-title" tabindex="-1" data-title></h1>
        <div class="rule reveal" style="--i:4" aria-hidden="true"><i></i></div>
        <div class="t-lead closing__text reveal" style="--i:5" data-text></div>
        <div class="closing__actions reveal" style="--i:6">
          <button class="btn-line btn-line--her" type="button" data-journal></button>
          <button class="btn-text" type="button" data-home></button>
        </div>
      </div>
    </section>`));

  const scene = $(".closing", root);
  setText($("[data-eyebrow]", scene), T.eyebrow);
  setText($("[data-title]", scene), T.title);
  // El texto admite un párrafo o una lista de párrafos.
  for (const para of [].concat(T.text ?? [])) {
    const p = document.createElement("p");
    setText(p, para);
    $("[data-text]", scene).append(p);
  }
  setText($("[data-journal]", scene), T.toJournal);
  setText($("[data-home]", scene), T.toHome);
  $("[data-journal]", scene).addEventListener("click", e => app.go(ROUTES.journal(), { point: centerOf(e.currentTarget) }));
  $("[data-home]", scene).addEventListener("click", e => app.go(ROUTES.home(), { point: centerOf(e.currentTarget) }));
  return () => {};
}

export const title = () => "WEB 12 · Final";
