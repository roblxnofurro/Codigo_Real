/* =============================================================
   WEB 12 · Pantalla de inicio
   Oscuridad, motas de luz y el nombre WEB 12 apareciendo.
   Primera visita → «Abrir la invitación» (prólogo).
   Visitas siguientes → «Continuar» (diario), más rápido.
   ============================================================= */

import { html, $, setText } from "../ui/dom.js";
import { startDust } from "../fx/dust.js";
import { fill } from "../data/content.js";
import { ROUTES } from "../navigation.js";

export function mount(root, app) {
  const { CONTENT, progress, audio, device } = app;
  const T = CONTENT.home;
  const returning = progress.started;

  root.append(html(`
    <section class="scene home ${returning ? "is-returning" : ""}" aria-labelledby="wordmark">
      <canvas class="home__dust" aria-hidden="true"></canvas>
      <div class="home__inner">
        <div class="home__spark" aria-hidden="true"></div>
        <h1 class="wordmark" id="wordmark" tabindex="-1" aria-label="WEB 12">
          <span class="wordmark__web" aria-hidden="true"><span class="glyph" style="--g:0">W</span><span class="glyph" style="--g:1">E</span><span class="glyph" style="--g:2">B</span></span>
          <span class="wordmark__num" aria-hidden="true"><span class="glyph" style="--g:4">1</span><span class="glyph" style="--g:5">2</span></span>
        </h1>
        <div class="rule reveal" style="--delay:var(--d-rule)" aria-hidden="true"><i></i></div>
        <p class="home__note t-eyebrow reveal" style="--delay:var(--d-note)" data-note hidden></p>
        <button class="btn-invite reveal" style="--delay:var(--d-cta)" type="button" data-cta>
          <span class="btn-invite__gem"></span><span data-cta-label></span><span class="btn-invite__gem"></span>
        </button>
      </div>
      <p class="home__sound reveal" style="--delay:var(--d-sound)" data-sound hidden></p>
    </section>`));

  const scene = $(".home", root);
  const stopDust = startDust($(".home__dust", scene), device);

  if (returning) {
    const next = progress.next();
    const ch = CONTENT.chapters.find(c => c.id === next);
    const note = $("[data-note]", scene);
    note.textContent = ch ? fill(T.returnNote, { chapter: `Capítulo ${ch.numeral}` }) : T.allDoneNote;
    note.hidden = false;
  }
  setText($("[data-cta-label]", scene), returning ? T.returnCta : T.firstVisitCta);
  if (audio.hasMusic) { setText($("[data-sound]", scene), T.soundHint); $("[data-sound]", scene).hidden = false; }

  // El título espera a las tipografías para no saltar al cambiar de fuente.
  let alive = true;
  Promise.race([document.fonts?.ready, new Promise(r => setTimeout(r, 1500))])
    .then(() => alive && scene.classList.add("is-playing"));

  $("[data-cta]", scene).addEventListener("click", () => {
    audio.start();                     // primer gesto: ahora sí puede sonar
    audio.sfx("tap");
    app.go(returning ? ROUTES.journal() : ROUTES.prologue());
  });

  return () => { alive = false; stopDust(); };
}

export const title = () => "WEB 12";
