/* =============================================================
   WEB 12 · Capítulo VII · Lo que quería decirte

   El cierre de la aventura, en cinco momentos:
     1. Transición: los seis sellos ya abiertos aparecen en círculo,
        se encienden uno a uno y se reúnen en el lacre de la carta.
     2. La carta: el mismo sobre del prólogo; al romper el lacre sale una
        carta de papel con composición editorial. Leerla hasta la firma
        la da por leída. La posdata apunta a la tinta invisible.
     3. Capítulo secreto: un sello que solo se abre con la palabra que
        ella encuentre en la pista física bajo luz ultravioleta.
     4. La lámpara: un papel oscuro donde una luz violeta, que sigue al
        dedo o al ratón, revela el mensaje escrito en tinta invisible.
     5. Mensaje final y espacio para la sorpresa en persona.

   Se completa al leer la carta y descubrir el mensaje secreto.
   Todo el texto personal es editable (CONTENT.ch7); la sorpresa física
   no se describe en el código.
   Memoria (ctx.state): intro, opened, read, unlocked, found.
   ============================================================= */

import { html, $, $$, setText } from "../ui/dom.js";
import { reducedMotion } from "../ui/feedback.js";
import { ICONS } from "../ui/seal.js";

const normalize = s => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]/g, "");
const REVEAL_SHARE = 0.55;          // parte del papel que hay que iluminar
const GRID = [10, 7];               // celdas para medir lo iluminado

export default {
  mount(stage, ctx) {
    const T = ctx.content.ch7;
    const st = ctx.state;
    const all = ctx.completed;
    const S = {
      intro: all || st.get("intro", false),
      opened: all || st.get("opened", false),
      read: all || st.get("read", false),
      unlocked: all || st.get("unlocked", false),
      found: all || st.get("found", false),
    };
    const save = k => { S[k] = true; st.set(k, true); };
    const timers = [];
    const later = (fn, ms) => timers.push(setTimeout(fn, reducedMotion ? 0 : ms));
    const cleanups = [];
    const recipient = ctx.content.meta.recipient;
    const icons = ctx.content.chapters.slice(0, 6).map(c => ICONS[c.icon]);

    stage.append(html(`
      <div class="ending">
        <div class="ending-intro" data-intro hidden>
          <div class="ending-intro__ring" aria-hidden="true">
            ${icons.map((d, i) => `<span class="ending-intro__seal" style="--i:${i}">
              <svg viewBox="0 0 24 24"><path d="${d}"/></svg></span>`).join("")}
            <span class="ending-intro__core"></span>
          </div>
          <p class="ending-intro__line" data-line="0"></p>
          <p class="ending-intro__line" data-line="1"></p>
          <button class="btn-text ending-intro__skip" type="button" data-skip></button>
        </div>

        <section class="ending__letter" data-letter-scene>
          <button class="invite-envelope ending__envelope" type="button" data-envelope>
            <span class="invite-envelope__back" aria-hidden="true"></span>
            <span class="invite-envelope__front" aria-hidden="true">
              <span class="t-eyebrow" data-to></span>
              <span class="t-script" data-recipient></span>
            </span>
            <span class="invite-envelope__flap" aria-hidden="true"></span>
            <span class="invite-envelope__wax" aria-hidden="true"><span>VII</span></span>
          </button>
          <p class="t-eyebrow t-gold ending__hint" data-hint></p>

          <article class="letter paper paper--warm" data-letter hidden>
            <p class="letter__date" data-date></p>
            <p class="letter__greeting" data-greeting></p>
            <div class="letter__body" data-body></div>
            <p class="letter__closing" data-closing></p>
            <p class="letter__signature" data-signature></p>
            <div class="rule letter__rule" aria-hidden="true"><i></i></div>
            <p class="letter__ps" data-ps></p>
          </article>
        </section>

        <section class="secret" data-secret hidden aria-labelledby="secret-title">
          <span class="t-eyebrow secret__eyebrow" data-s-eyebrow></span>
          <h2 class="secret__title" id="secret-title" data-s-title></h2>
          <div class="secret__door" data-door>
            <span class="secret__seal" aria-hidden="true"><span>✦</span></span>
            <p class="t-lead secret__lead" data-s-lead></p>
            <form class="secret__form" data-form novalidate>
              <label class="visually-hidden" for="secret-word" data-s-label></label>
              <input class="secret__input" id="secret-word" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" data-input>
              <button class="btn-line btn-line--her" type="submit" data-s-submit></button>
            </form>
          </div>

          <div class="uv" data-uv hidden>
            <div class="uv__paper paper" role="img" data-paper>
              <p class="uv__ink" data-ink aria-hidden="true"><span data-ink-text></span></p>
              <span class="uv__beam" aria-hidden="true"></span>
            </div>
            <p class="t-small t-muted uv__hint" data-lamp-hint></p>
            <button class="btn-line btn-line--her" type="button" data-lamp></button>
            <p class="t-eyebrow t-gold uv__found" data-found hidden></p>
          </div>
        </section>

        <section class="ending__message" data-message hidden>
          <span class="t-eyebrow t-gold" data-m-eyebrow></span>
          <p class="ending__message-text" data-m-text></p>
        </section>

        <section class="ending__surprise" data-surprise hidden>
          <span class="ending__gift" aria-hidden="true"></span>
          <span class="t-eyebrow" data-x-eyebrow></span>
          <p class="ending__surprise-text" data-x-text></p>
        </section>
      </div>`));

    const root = $(".ending", stage);
    const q = s => $(s, root);
    const L = T.letter, X = T.secret;

    /* ---- Textos ---- */
    setText(q("[data-line='0']"), T.transition.lines[0]);
    setText(q("[data-line='1']"), T.transition.lines[1]);
    setText(q("[data-skip]"), T.transition.skip);
    setText(q("[data-to]"), T.envelope.to);
    setText(q("[data-recipient]"), recipient);
    setText(q("[data-hint]"), T.envelope.hint);
    q("[data-envelope]").setAttribute("aria-label", `${T.envelope.to} ${recipient}. ${T.envelope.hint}.`);
    setText(q("[data-date]"), L.date);
    setText(q("[data-greeting]"), L.greeting);
    const body = q("[data-body]");
    L.body.forEach(p => { const el = document.createElement("p"); setText(el, p); body.append(el); });
    setText(q("[data-closing]"), L.closing);
    setText(q("[data-signature]"), L.signature);
    setText(q("[data-ps]"), L.postscript);
    setText(q("[data-s-eyebrow]"), X.eyebrow);
    setText(q("[data-s-title]"), X.title);
    setText(q("[data-s-lead]"), X.lead);
    setText(q("[data-s-label]"), X.placeholder);
    q("[data-input]").placeholder = X.placeholder;
    setText(q("[data-s-submit]"), X.submit);
    setText(q("[data-ink-text]"), X.message);
    q("[data-paper]").setAttribute("aria-label", X.paperLabel);
    setText(q("[data-lamp-hint]"), X.lampHint);
    setText(q("[data-lamp]"), X.lampButton);
    setText(q("[data-found]"), X.found);
    setText(q("[data-m-eyebrow]"), T.message.eyebrow);
    setText(q("[data-m-text]"), T.message.text);
    setText(q("[data-x-eyebrow]"), T.surprise.eyebrow);
    setText(q("[data-x-text]"), T.surprise.text);

    /* ---- 1. Transición especial ---- */
    const intro = q("[data-intro]");
    const skipBtn = q("[data-skip]");
    function endIntro() {
      if (intro.hidden) return;
      intro.classList.add("is-leaving");
      save("intro");
      later(() => { intro.hidden = true; intro.remove(); q("[data-envelope]").focus({ preventScroll: true }); }, 700);
    }
    if (!S.intro) {
      // Se monta en <body> para cubrir también la barra superior
      document.body.append(intro);
      cleanups.push(() => intro.remove());
      intro.hidden = false;
      document.documentElement.classList.add("is-ending-intro");
      cleanups.push(() => document.documentElement.classList.remove("is-ending-intro"));
      requestAnimationFrame(() => intro.classList.add("is-playing"));
      ctx.audio.sfx("whoosh");
      later(() => ctx.audio.sfx("seal"), 3400);
      later(endIntro, reducedMotion ? 1200 : 5200);
      skipBtn.addEventListener("click", endIntro);
      skipBtn.focus({ preventScroll: true });
    }
    const observe = new MutationObserver(() => {
      if (intro.hidden) document.documentElement.classList.remove("is-ending-intro");
    });
    observe.observe(intro, { attributes: true, attributeFilter: ["hidden"] });

    /* ---- 2. La carta ---- */
    const scene = q("[data-letter-scene]"), letter = q("[data-letter]");
    let io = null;
    function openLetter(animate) {
      scene.classList.add("is-open");
      q("[data-envelope]").setAttribute("aria-expanded", "true");
      const show = () => {
        scene.classList.add("is-reading");
        letter.hidden = false;
        letter.classList.toggle("is-arriving", animate);
        if (S.read) return;
        io = new IntersectionObserver(es => {
          if (es.some(e => e.isIntersecting)) { io.disconnect(); io = null; markRead(); }
        }, { threshold: 1 });
        io.observe(q("[data-signature]"));
      };
      animate ? later(show, 1300) : show();
    }
    q("[data-envelope]").addEventListener("click", () => {
      if (S.opened) return;
      save("opened");
      ctx.audio.sfx("page");
      openLetter(true);
    });
    function markRead() {
      save("read");
      later(() => showSecret(true), 1200);
    }

    /* ---- 3. Capítulo secreto: la puerta ---- */
    const secret = q("[data-secret]");
    function showSecret(animate) {
      if (!secret.hidden) return;
      secret.hidden = false;
      secret.classList.toggle("is-arriving", animate);
    }
    q("[data-form]").addEventListener("submit", e => {
      e.preventDefault();
      const input = q("[data-input]");
      const ok = X.answers.some(a => normalize(a) === normalize(input.value) && normalize(a));
      if (!ok) {
        ctx.audio.sfx("deny");
        ctx.toast(X.wrong);
        const door = q("[data-door]");
        door.classList.remove("is-wrong"); void door.offsetWidth; door.classList.add("is-wrong");
        return;
      }
      save("unlocked");
      ctx.audio.sfx("unlock");
      unlock(true);
    });
    function unlock(animate) {
      const door = q("[data-door]");
      door.classList.add("is-open");
      const go = () => {
        door.hidden = true;
        const uv = q("[data-uv]");
        uv.hidden = false;
        uv.classList.toggle("is-arriving", animate);
        if (S.found) reveal(false);
        else if (animate) uv.scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth", block: "center" });
      };
      animate ? later(go, 900) : go();
    }

    /* ---- 4. La lámpara violeta ---- */
    const paper = q("[data-paper]");
    const lit = new Set();
    let sweepRaf = 0;
    function light(x, y) {                     // x, y en px dentro del papel
      if (S.found) return;
      const r = paper.getBoundingClientRect();
      paper.style.setProperty("--x", `${x}px`);
      paper.style.setProperty("--y", `${y}px`);
      paper.classList.add("is-lit");
      // Celdas dentro del haz
      const radius = Math.min(r.width, r.height) * 0.26;
      paper.style.setProperty("--r", `${radius}px`);
      const [cols, rows] = GRID;
      for (let c = 0; c < cols; c++) for (let w = 0; w < rows; w++) {
        const cx = ((c + 0.5) / cols) * r.width, cy = ((w + 0.5) / rows) * r.height;
        if (Math.hypot(cx - x, cy - y) < radius) lit.add(c * rows + w);
      }
      if (lit.size / (cols * rows) >= REVEAL_SHARE) found();
    }
    paper.addEventListener("pointermove", e => {
      const r = paper.getBoundingClientRect();
      light(e.clientX - r.left, e.clientY - r.top);
    });
    paper.addEventListener("pointerdown", e => {
      const r = paper.getBoundingClientRect();
      light(e.clientX - r.left, e.clientY - r.top);
    });
    paper.addEventListener("pointerleave", () => { if (!S.found) paper.classList.remove("is-lit"); });

    // Sin puntero (teclado, lector de pantalla) o con movimiento reducido:
    // la lámpara barre el papel sola.
    q("[data-lamp]").addEventListener("click", () => {
      if (S.found) return;
      ctx.audio.sfx("tap");
      if (reducedMotion) { found(); return; }
      const t0 = performance.now(), D = 2600;
      const step = now => {
        const k = Math.min(1, (now - t0) / D);
        const r = paper.getBoundingClientRect();
        const rowsN = 3, row = Math.min(rowsN - 1, Math.floor(k * rowsN)), f = (k * rowsN) % 1;
        const x = (row % 2 ? 1 - f : f) * r.width * 0.84 + r.width * 0.08;
        const y = ((row + 0.5) / rowsN) * r.height;
        light(x, y);
        if (!S.found && k < 1) sweepRaf = requestAnimationFrame(step);
        else if (!S.found) found();
      };
      sweepRaf = requestAnimationFrame(step);
    });

    function found() {
      if (S.found) return;
      save("found");
      cancelAnimationFrame(sweepRaf);
      ctx.audio.sfx("unlock");
      reveal(true);
    }
    function reveal(animate) {
      paper.classList.add("is-revealed");
      paper.classList.toggle("is-instant", !animate);
      q("[data-ink]").removeAttribute("aria-hidden");
      q("[data-lamp]").hidden = true;
      q("[data-lamp-hint]").hidden = true;
      q("[data-found]").hidden = false;
      later(() => finale(animate), animate ? 2600 : 0);
    }

    /* ---- 5. Mensaje final y sorpresa ---- */
    function finale(animate) {
      const msg = q("[data-message]"), gift = q("[data-surprise]");
      if (!msg.hidden) return;
      msg.hidden = false; gift.hidden = false;
      msg.classList.toggle("is-arriving", animate);
      gift.classList.toggle("is-arriving", animate);
      if (animate) {
        setTimeout(() => msg.scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth", block: "start" }), 150);
        later(() => ctx.complete(), 5200);
      } else if (!ctx.completed && S.read && S.found) ctx.complete();
    }

    /* ---- Estado inicial (al volver) ---- */
    if (S.opened) openLetter(false);
    if (S.read) showSecret(false);
    if (S.unlocked) unlock(false);

    return () => {
      timers.forEach(clearTimeout);
      cancelAnimationFrame(sweepRaf);
      io?.disconnect();
      observe.disconnect();
      cleanups.forEach(f => f());
      document.documentElement.classList.remove("is-ending-intro");
    };
  },
};
