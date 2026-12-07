/* =============================================================
   WEB 12 · Escena PROVISIONAL de capítulo (Fase 2)

   Sirve para probar la estructura: condiciones de finalización,
   memoria del capítulo y desbloqueo del siguiente.
   Mecánica de prueba: encender tres puntos de luz. El estado de cada
   punto se guarda; el capítulo solo se completa con los tres.

   Cada capítulo sustituirá esta escena por la suya en su fase.
   ============================================================= */

import { html, $, $$ } from "../ui/dom.js";

/**
 * @param {HTMLElement} stage
 * @param {object} ctx      contexto del armazón (ver chapter-shell.js)
 * @param {{plan:string, requirement:string, phase:string}} info
 */
export function placeholderScene(stage, ctx, { plan, requirement, phase }) {
  const total = 3;
  const lit = new Set(ctx.completed
    ? Array.from({ length: total }, (_, i) => i)
    : ctx.state.get("lit", []));

  stage.append(html(`
    <div class="provisional">
      <p class="provisional__badge">Escena provisional · ${phase}</p>
      <dl class="provisional__info">
        <dt>Qué habrá aquí</dt><dd data-plan></dd>
        <dt>Condición para completarlo</dt><dd data-req></dd>
      </dl>
      <div class="provisional__task">
        <p class="t-lead">Interacción de prueba: enciende los tres puntos.</p>
        <div class="provisional__dots" role="group" aria-label="Puntos de prueba">
          ${Array.from({ length: total }, (_, i) =>
            `<button class="provisional__dot" type="button" data-dot="${i}" aria-pressed="false" aria-label="Punto ${i + 1}"></button>`).join("")}
        </div>
      </div>
    </div>`));

  $("[data-plan]", stage).textContent = plan;
  $("[data-req]", stage).textContent = requirement;

  const dots = $$("[data-dot]", stage);
  function paint() {
    dots.forEach((d, i) => {
      d.setAttribute("aria-pressed", String(lit.has(i)));
      d.disabled = ctx.completed;
    });
  }
  dots.forEach((d, i) => d.addEventListener("click", () => {
    if (ctx.completed || lit.has(i)) return;
    lit.add(i);
    ctx.state.set("lit", [...lit]);
    ctx.audio.sfx("tap");
    paint();
    if (lit.size === total) setTimeout(() => ctx.complete(), 450);
  }));
  paint();

  return () => {};
}
