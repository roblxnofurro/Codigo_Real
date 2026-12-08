/* =============================================================
   WEB 12 · Capítulo I · Las cosas que florecen
   Ramo procedural de lirios (Fase 3). Composición en
   python/flowers/bouquet.py; escena en scripts/flowers/bloom-scene.js.

   Flujo:
     1. Invitación a sembrar (la interacción inicia la escena).
     2. El ramo crece: luz en el atado → tallos → hojas → botones →
        las flores se abren una tras otra.
     3. Aparece la dedicatoria (CONTENT.ch1.dedication) y el capítulo
        se completa.
     Al releer: el ramo ya está abierto y se puede ver crecer de nuevo.
     Con movimiento reducido: el ramo aparece abierto, sin animación.

   Textos: scripts/data/content.js → ch1
   Ritmo:  scripts/flowers/bloom-scene.js → TIMELINE
   ============================================================= */

import { html, $, setText } from "../ui/dom.js";
import { createBloomScene } from "../flowers/bloom-scene.js";

export default {
  mount(stage, ctx) {
    const T = ctx.content.ch1;
    const reduce = !!ctx.device.reducedMotion;

    stage.append(html(`
      <div class="bloom">
        <canvas class="bloom__canvas" role="img"></canvas>
        <div class="bloom__intro" data-intro hidden>
          <p class="t-lead" data-intro-text></p>
          <button class="btn-invite" type="button" data-start>
            <span class="btn-invite__gem"></span><span data-start-label></span><span class="btn-invite__gem"></span>
          </button>
        </div>
        <div class="bloom__dedication" data-dedication hidden>
          <span class="t-script bloom__eyebrow" data-ded-eyebrow></span>
          <div class="bloom__text" data-ded-text></div>
          <button class="btn-text" type="button" data-replay></button>
        </div>
      </div>`));

    const root = $(".bloom", stage);
    const canvas = $(".bloom__canvas", root);
    const intro = $("[data-intro]", root);
    const ded = $("[data-dedication]", root);
    canvas.setAttribute("aria-label", T.canvasLabel);
    setText($("[data-intro-text]", root), T.intro);
    setText($("[data-start-label]", root), T.start);
    setText($("[data-ded-eyebrow]", root), T.dedicationEyebrow);
    // La dedicatoria admite un párrafo o una lista de párrafos.
    const dedText = $("[data-ded-text]", root);
    for (const para of [].concat(T.dedication ?? [])) {
      const p = document.createElement("p");
      setText(p, para);
      dedText.append(p);
    }
    setText($("[data-replay]", root), T.replay);

    let scene = null;
    let alive = true;
    let completeT = 0;
    let instant = false;        // finish() sin revelado animado (relecturas)

    function showDedication(animate) {
      ded.hidden = false;
      ded.classList.toggle("is-revealing", animate);
      root.classList.add("is-bloomed");
    }

    function onBloomComplete() {
      if (!alive) return;
      showDedication(!reduce && !instant);
      ctx.state.set("bloomed", true);
      // Se deja leer la dedicatoria antes del momento del sello.
      clearTimeout(completeT);
      if (!ctx.completed) completeT = setTimeout(() => ctx.complete(), reduce ? 400 : 4200);
    }

    function start() {
      intro.hidden = true;
      ctx.audio.sfx("tap");
      if (reduce) scene.finish();        // finish() dispara onComplete
      else scene.replay();
    }

    createBloomScene(canvas, { device: ctx.device, onComplete: onBloomComplete })
      .then(s => {
        if (!alive) { s.destroy(); return; }
        scene = s;
        if (ctx.completed || ctx.state.get("bloomed", false)) {
          instant = true;                  // ya florecido: se muestra abierto
          scene.finish();
          instant = false;
        } else {
          scene.seek(0);
          intro.hidden = false;
        }
      })
      .catch(err => {
        console.error(err);
        stage.textContent = "No se pudo cargar el ramo.";
      });

    $("[data-start]", root).addEventListener("click", start);
    $("[data-replay]", root).addEventListener("click", () => {
      if (!scene) return;
      ded.hidden = true;
      root.classList.remove("is-bloomed");
      ctx.audio.sfx("tap");
      if (reduce) scene.finish();
      else scene.replay();
    });

    return () => { alive = false; clearTimeout(completeT); scene?.destroy(); };
  },
};
