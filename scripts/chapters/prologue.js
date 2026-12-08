/* =============================================================
   WEB 12 · Prólogo: una invitación
   Un sobre lacrado con su nombre. Al romper el lacre, la carta
   sale y se despliega. «Comenzar» activa la música, completa el
   prólogo y entra en el Capítulo I con una transición larga.
   ============================================================= */

import { html, $, setText, centerOf } from "../ui/dom.js";
import { ROUTES } from "../navigation.js";
import { reducedMotion } from "../ui/feedback.js";

export function mount(root, app) {
  const { CONTENT, progress, audio } = app;
  const T = CONTENT.prologue;

  root.append(html(`
    <section class="scene prologue" aria-labelledby="prologue-title">
      <h1 class="visually-hidden" id="prologue-title" tabindex="-1">Prólogo: una invitación</h1>

      <div class="prologue__stage">
        <button class="invite-envelope reveal" type="button" data-envelope aria-label="">
          <span class="invite-envelope__back" aria-hidden="true"></span>
          <span class="invite-envelope__front" aria-hidden="true">
            <span class="t-eyebrow" data-to></span>
            <span class="t-script" data-recipient></span>
          </span>
          <span class="invite-envelope__flap" aria-hidden="true"></span>
          <span class="invite-envelope__wax" aria-hidden="true"><span><b>1</b><b>2</b></span></span>
        </button>
        <p class="prologue__hint t-eyebrow reveal" style="--i:2" data-hint></p>

        <article class="invitation paper paper--warm" data-letter hidden>
          <span class="t-eyebrow invitation__eyebrow" data-eyebrow></span>
          <p class="invitation__greeting" data-greeting></p>
          <p class="invitation__to t-script" data-letter-recipient></p>
          <div class="rule invitation__rule" aria-hidden="true"><i></i></div>
          <div class="invitation__text" data-text></div>
          <p class="invitation__closing" data-closing></p>
          <p class="invitation__sign" data-sign></p>
          <button class="btn-invite btn-invite--ink" type="button" data-begin>
            <span class="btn-invite__gem"></span><span data-cta></span><span class="btn-invite__gem"></span>
          </button>
        </article>
      </div>
    </section>`));

  const scene = $(".prologue", root);
  const env = $("[data-envelope]", scene);
  const letter = $("[data-letter]", scene);

  setText($("[data-to]", scene), T.envelopeTo);
  setText($("[data-recipient]", scene), T.recipient);
  setText($("[data-hint]", scene), T.envelopeHint);
  setText($("[data-eyebrow]", scene), T.eyebrow);
  setText($("[data-letter-recipient]", scene), T.recipient);
  setText($("[data-greeting]", scene), T.greeting);
  setText($("[data-closing]", scene), T.closing);
  // `text` admite un párrafo o una lista de párrafos.
  const textBox = $("[data-text]", scene);
  for (const para of [].concat(T.text ?? [])) {
    const p = document.createElement("p");
    setText(p, para);
    textBox.append(p);
  }
  setText($("[data-sign]", scene), T.signature);
  setText($("[data-cta]", scene), T.cta);
  env.setAttribute("aria-label", `Sobre para ${typeof T.recipient === "string" ? T.recipient : T.recipient.value}. Pulsa para abrirlo.`);

  let opened = false;
  env.addEventListener("click", () => {
    if (opened) return;
    opened = true;
    audio.start();
    audio.sfx("page");
    scene.classList.add("is-open");
    env.setAttribute("aria-expanded", "true");
    setTimeout(() => {
      letter.hidden = false;
      scene.classList.add("is-reading");
      $("[data-begin]", scene).focus({ preventScroll: true });
    }, reducedMotion ? 0 : 1300);
  });

  // Releer la invitación más tarde no reinicia nada: vuelve al diario.
  const firstTime = !progress.prologueDone;
  $("[data-begin]", scene).addEventListener("click", e => {
    audio.start();
    if (firstTime) {
      progress.completePrologue();
      audio.sfx("unlock");
      app.go(ROUTES.chapter(1), { point: centerOf(e.currentTarget), slow: true });
    } else {
      app.go(ROUTES.journal(), { point: centerOf(e.currentTarget) });
    }
  });

  return () => {};
}

export const title = () => "WEB 12 · Una invitación";
