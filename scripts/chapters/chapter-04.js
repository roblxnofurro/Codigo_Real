/* =============================================================
   WEB 12 · Capítulo IV · Todo lo que querías conocer de mí

   «El archivo de tus preguntas».
     0. Candado: el contenido va cifrado (scripts/data/ch4-sellado.js).
        Ella escribe la palabra y se descifra en su navegador
        (PBKDF2-SHA-256 + AES-GCM, WebCrypto). Nada sale del dispositivo.
     1. La mesa: tres legajos lacrados, uno por sección.
     2. Abrir un legajo: sus tarjetas en abanico.
     3. Abrir una tarjeta: gira y muestra SUS palabras (citas literales,
        matasellos con fecha y plataforma; opcionalmente «Entonces te dije»).
     4. «Leer mi respuesta»: hoja de carta a pantalla completa. Cuenta como
        respondida al llegar al final.
     5. Todas respondidas: mensaje final y ctx.complete().

   Textos de interfaz: CONTENT.ch4. Contenido personal: solo cifrado.
   Memoria (ctx.state): opened [ids], read [ids].
   ============================================================= */

import { html, $, $$, setText } from "../ui/dom.js";
import { fill } from "../data/content.js";
import { reducedMotion } from "../ui/feedback.js";
import { SEALED } from "../data/ch4-sellado.js";

const NUMERALS = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII"];
const VARIANTS = ["stamp", "wax", "tape", "postmark"];
const POSE = [[-4, -4], [3, 8], [-2, 0], [5, 6], [-5, 2], [2, -6]];

/* El contenido descifrado vive solo en memoria mientras la página esté abierta. */
let unlocked = null;

const normalize = s => s.normalize("NFD").replace(/[̀-ͯ]/g, "")
  .toLowerCase().replace(/\s+/g, " ").trim();
const fromB64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));

async function openSeal(word) {
  const enc = new TextEncoder();
  const base = await crypto.subtle.importKey("raw", enc.encode(normalize(word)), "PBKDF2", false, ["deriveKey"]);
  const key = await crypto.subtle.deriveKey(
    { name: "PBKDF2", hash: SEALED.hash, salt: fromB64(SEALED.salt), iterations: SEALED.iter },
    base, { name: "AES-GCM", length: 256 }, false, ["decrypt"]);
  const plain = await crypto.subtle.decrypt({ name: "AES-GCM", iv: fromB64(SEALED.iv) }, key, fromB64(SEALED.data));
  return JSON.parse(new TextDecoder().decode(plain));     // si la palabra es otra, decrypt lanza
}

/** Párrafos desde texto o lista. */
const paragraphs = v => (v == null ? [] : Array.isArray(v) ? v : [v]);

function textNodes(tag, items, cls = "") {
  const frag = document.createDocumentFragment();
  for (const t of items) {
    const el = document.createElement(tag);
    if (cls) el.className = cls;
    el.textContent = t;
    frag.append(el);
  }
  return frag;
}

export default {
  mount(stage, ctx) {
    const T = ctx.content.ch4;
    const st = ctx.state;
    const timers = [];
    const later = (fn, ms) => timers.push(setTimeout(fn, reducedMotion ? 0 : ms));
    let observer = null;

    stage.append(html(`
      <div class="qarchive">
        <form class="qlock" data-lock novalidate>
          <span class="qlock__wax" aria-hidden="true">IV</span>
          <span class="t-eyebrow t-gold" data-l-eyebrow></span>
          <p class="t-lead qlock__text" data-l-text></p>
          <label class="qlock__field">
            <span class="t-eyebrow" data-l-label></span>
            <input type="password" autocomplete="off" autocapitalize="none" spellcheck="false" data-l-input>
          </label>
          <button class="btn-invite" type="submit" data-l-submit>
            <span class="btn-invite__gem"></span><span data-l-submit-label></span><span class="btn-invite__gem"></span>
          </button>
          <p class="t-small qlock__msg" data-l-msg role="status" aria-live="polite"></p>
          <p class="t-small qlock__warn" data-l-warn hidden></p>
        </form>

        <div class="qarchive__desk" data-desk hidden>
          <div class="qarchive__intro" data-intro></div>
          <p class="t-small t-muted" data-instruction></p>
          <ul class="qbundles" role="list" data-bundles></ul>
          <p class="t-small qarchive__progress" data-progress aria-live="polite"></p>
          <section class="qarchive__finale" data-finale hidden>
            <span class="qarchive__knot" aria-hidden="true"></span>
            <span class="t-eyebrow t-gold" data-f-eyebrow></span>
            <div class="qarchive__finale-text" data-f-text></div>
          </section>
        </div>

        <section class="qarchive__bundle" data-bundle hidden aria-labelledby="qbundle-title">
          <span class="t-eyebrow" data-b-eyebrow></span>
          <h2 class="qarchive__bundle-title" id="qbundle-title" data-b-title tabindex="-1"></h2>
          <ul class="qfan" role="list" data-fan></ul>
          <p class="t-small qarchive__progress" data-b-progress aria-live="polite"></p>
          <button class="btn-line" type="button" data-back></button>
        </section>

        <dialog class="qread" data-read aria-labelledby="qread-title">
          <div class="qread__her" data-her>
            <div class="qread__card" data-card3d>
              <div class="qread__face qread__face--front" aria-hidden="true"><span class="qcard__numeral" data-r-numeral></span></div>
              <div class="qread__face qread__face--back">
                <span class="t-eyebrow" id="qread-title" data-q-eyebrow></span>
                <span class="qpostmark" data-postmark><span data-pm-where></span><b data-pm-when></b></span>
                <p class="qread__note" data-note hidden></p>
                <div class="qread__quotes" data-quotes></div>
              </div>
            </div>
            <div class="qread__then" data-then hidden>
              <span class="t-eyebrow" data-then-eyebrow></span>
              <p data-then-text></p>
            </div>
            <div class="qread__actions">
              <button class="btn-invite" type="button" data-reveal>
                <span class="btn-invite__gem"></span><span data-reveal-label></span><span class="btn-invite__gem"></span>
              </button>
              <button class="btn-line" type="button" data-later></button>
            </div>
          </div>

          <article class="qsheet" data-sheet hidden aria-labelledby="qsheet-title">
            <button class="qsheet__close" type="button" data-close></button>
            <span class="qsheet__vine" aria-hidden="true"></span>
            <div class="qsheet__inner">
              <span class="t-eyebrow qsheet__eyebrow" id="qsheet-title" data-a-eyebrow></span>
              <p class="qsheet__recall" data-recall></p>
              <div class="qsheet__body" data-answer></div>
              <span class="qsheet__end" data-end aria-hidden="true"></span>
              <button class="btn-invite qsheet__save" type="button" data-save>
                <span class="btn-invite__gem"></span><span data-save-label></span><span class="btn-invite__gem"></span>
              </button>
            </div>
          </article>
        </dialog>
      </div>`));

    const root = $(".qarchive", stage);
    const q = s => $(s, root);
    const lock = q("[data-lock]"), desk = q("[data-desk]"), bundleView = q("[data-bundle]");
    const dlg = q("[data-read]"), herPanel = q("[data-her]"), sheet = q("[data-sheet]"), card3d = q("[data-card3d]");

    /* ---- Textos de interfaz ---- */
    setText(q("[data-l-eyebrow]"), T.lock.eyebrow);
    setText(q("[data-l-text]"), T.lock.text);
    setText(q("[data-l-label]"), T.lock.label);
    q("[data-l-input]").placeholder = T.lock.placeholder;
    setText(q("[data-l-submit-label]"), T.lock.submit);
    // Introducción: título opcional y uno o varios párrafos.
    const introBox = q("[data-intro]");
    if (T.introTitle) {
      const h = document.createElement("p");
      h.className = "qarchive__intro-title";
      setText(h, T.introTitle);
      introBox.append(h);
    }
    for (const para of [].concat(T.intro ?? [])) {
      const p = document.createElement("p");
      setText(p, para);
      introBox.append(p);
    }
    setText(q("[data-instruction]"), T.instruction);
    setText(q("[data-back]"), T.back);
    setText(q("[data-q-eyebrow]"), T.questionEyebrow);
    setText(q("[data-then-eyebrow]"), T.thenEyebrow);
    setText(q("[data-reveal-label]"), T.reveal);
    setText(q("[data-later]"), T.later);
    setText(q("[data-close]"), T.close);
    setText(q("[data-a-eyebrow]"), T.answerEyebrow);
    setText(q("[data-save-label]"), T.save);
    setText(q("[data-f-eyebrow]"), T.finaleEyebrow);
    if (SEALED.provisional) {
      const w = q("[data-l-warn]");
      setText(w, T.lock.provisional);
      w.hidden = false;
    }

    /* ================= 0. Candado ================= */
    const msg = q("[data-l-msg]");
    lock.addEventListener("submit", async e => {
      e.preventDefault();
      const input = q("[data-l-input]");
      if (!input.value.trim()) { setText(msg, T.lock.empty); input.focus(); return; }
      if (!globalThis.crypto?.subtle) { setText(msg, T.lock.unsupported); return; }
      const btn = q("[data-l-submit]");
      btn.disabled = true;
      setText(msg, T.lock.working);
      try {
        unlocked = await openSeal(input.value);
        input.value = "";
        ctx.audio.sfx("unlock");
        start(true);
      } catch {
        setText(msg, T.lock.wrong);
        lock.classList.remove("is-wrong");
        void lock.offsetWidth;                       // reinicia la sacudida
        lock.classList.add("is-wrong");
        input.select();
      } finally {
        btn.disabled = false;
      }
    });

    if (unlocked) start(false);
    else later(() => q("[data-l-input]").focus({ preventScroll: true }), 300);

    /* ================= 1–5. El archivo ================= */
    function start(animate) {
      const data = unlocked;
      const sections = data.sections;
      const all = sections.flatMap(s => s.cards.map(c => c.id));
      const ids = new Set(all);
      const clean = v => (Array.isArray(v) ? v.filter(x => typeof x === "string" && ids.has(x)) : []);
      const opened = new Set(ctx.completed ? all : clean(st.get("opened", [])));
      const read = new Set(ctx.completed ? all : clean(st.get("read", [])));
      let curSection = -1, curCard = null, reachedEnd = false;

      lock.hidden = true;
      desk.hidden = false;
      if (animate) desk.classList.add("is-arriving");

      const save = () => { st.set("opened", [...opened]); st.set("read", [...read]); };
      const doneIn = s => s.cards.filter(c => read.has(c.id)).length;

      /* ---- Legajos ---- */
      const list = q("[data-bundles]");
      list.innerHTML = "";
      sections.forEach((s, i) => {
        list.append(html(`
          <li class="qbundles__item">
            <button type="button" class="qbundle" data-open-bundle="${i}">
              <span class="qbundle__stack" aria-hidden="true"><i></i><i></i><i></i>
                <span class="qbundle__ribbon"></span><span class="qbundle__wax"></span></span>
              <span class="qbundle__text">
                <span class="t-eyebrow qbundle__eyebrow"></span>
                <span class="qbundle__title"></span>
                <span class="qbundle__prog"></span>
              </span>
            </button>
          </li>`));
        const b = list.lastElementChild.querySelector("button");
        $(".qbundle__wax", b).textContent = s.numeral;
        $(".qbundle__eyebrow", b).textContent = fill(T.bundleEyebrow, { numeral: s.numeral });
        $(".qbundle__title", b).textContent = s.title;
        b.addEventListener("click", () => openBundle(i));
      });
      const bundleBtns = $$("[data-open-bundle]", list);

      function paintDesk() {
        const firstOpen = sections.findIndex(s => doneIn(s) < s.cards.length);
        bundleBtns.forEach((b, i) => {
          const s = sections[i], n = doneIn(s), total = s.cards.length;
          $(".qbundle__prog", b).textContent = fill(n === total ? T.bundleDone : T.bundleProgress, { n, total });
          b.classList.toggle("is-done", n === total);
          b.classList.toggle("is-next", i === firstOpen && n === 0);
          b.setAttribute("aria-label", fill(T.bundleLabel, { numeral: s.numeral, title: s.title, n, total }));
        });
        const n = read.size;
        setText(q("[data-progress]"), fill(T.progress, { n, total: all.length }));
        q("[data-instruction]").hidden = n === all.length;
      }

      /* ---- Abanico de un legajo ---- */
      const fan = q("[data-fan]");
      function openBundle(i, { focusCard = null } = {}) {
        curSection = i;
        const s = sections[i];
        ctx.audio.sfx("page");
        setText(q("[data-b-eyebrow]"), fill(T.bundleEyebrow, { numeral: s.numeral }));
        setText(q("[data-b-title]"), s.title);
        fan.innerHTML = "";
        s.cards.forEach((c, k) => {
          const [rot, dy] = POSE[k % POSE.length];
          fan.append(html(`<li class="qdesk__slot" style="--rot:${rot}deg; --dy:${dy}px">
            <button type="button" class="qcard qcard--${VARIANTS[k % VARIANTS.length]}" data-card="${k}">
              <span class="qcard__numeral">${NUMERALS[k] ?? k + 1}</span>
              <span class="qcard__deco" aria-hidden="true"></span>
              <span class="qcard__state t-eyebrow" data-state></span>
              <span class="qcard__answered" aria-hidden="true"></span>
            </button></li>`));
          fan.lastElementChild.querySelector("button").addEventListener("click", () => openCard(k));
        });
        desk.hidden = true;
        bundleView.hidden = false;
        bundleView.classList.remove("is-arriving");
        void bundleView.offsetWidth;
        bundleView.classList.add("is-arriving");
        paintFan();
        bundleView.scrollIntoView({ behavior: "auto", block: "start" });
        const target = focusCard != null ? $(`[data-card="${focusCard}"]`, fan) : q("[data-b-title]");
        target?.focus({ preventScroll: true });
      }

      function paintFan() {
        const s = sections[curSection];
        $$("[data-card]", fan).forEach((b, k) => {
          const id = s.cards[k].id;
          const label = read.has(id) ? T.stateAnswered : opened.has(id) ? T.stateOpen : T.stateClosed;
          setText($("[data-state]", b), label);
          b.classList.toggle("is-open", opened.has(id));
          b.classList.toggle("is-answered", read.has(id));
          b.setAttribute("aria-label", `${fill(T.cardLabel, { n: k + 1, total: s.cards.length })} · ${label}`);
        });
        setText(q("[data-b-progress]"), fill(T.progress, { n: doneIn(s), total: s.cards.length }));
      }

      function backToDesk() {
        const i = curSection;
        curSection = -1;
        bundleView.hidden = true;
        desk.hidden = false;
        paintDesk();
        bundleBtns[i]?.focus({ preventScroll: true });
        bundleBtns[i]?.scrollIntoView({ behavior: "auto", block: "center" });
        if (read.size === all.length) later(() => finale(true), 500);
      }
      q("[data-back]").onclick = backToDesk;

      /* ---- Tarjeta: sus palabras ---- */
      function openCard(k) {
        const s = sections[curSection];
        const c = s.cards[k];
        curCard = { k, c, was: read.has(c.id) };
        reachedEnd = read.has(c.id);
        opened.add(c.id);
        save();
        ctx.audio.sfx("page");

        setText(q("[data-r-numeral]"), NUMERALS[k] ?? String(k + 1));
        setText(q("[data-pm-where]"), c.where);
        setText(q("[data-pm-when]"), c.postmark);
        q("[data-postmark]").setAttribute("aria-label", c.dateLabel);
        q("[data-postmark]").setAttribute("role", "img");
        const note = q("[data-note]");
        setText(note, c.note || null);
        const quotes = q("[data-quotes]");
        quotes.replaceChildren(textNodes("p", c.her));
        const then = q("[data-then]");
        then.hidden = !(data.showThen && c.then);
        if (!then.hidden) setText(q("[data-then-text]"), `«${c.then}»`);

        dlg.className = `qread qread--${VARIANTS[k % VARIANTS.length]}`;
        herPanel.hidden = false;
        sheet.hidden = true;
        card3d.classList.remove("is-turned");
        dlg.showModal();
        requestAnimationFrame(() => requestAnimationFrame(() => card3d.classList.add("is-turned")));
        q("[data-reveal]").focus();
        paintFan();
      }

      /* ---- Hoja de respuesta ---- */
      function openSheet() {
        const { c } = curCard;
        ctx.audio.sfx("unlock");
        setText(q("[data-recall]"), `«${c.her[0]}»`);
        const body = q("[data-answer]");
        body.replaceChildren(textNodes("p", c.answer));
        herPanel.hidden = true;
        sheet.hidden = false;
        dlg.classList.add("is-reading");
        sheet.scrollTop = 0;
        sheet.style.setProperty("--read", "0");
        q("[data-save]").hidden = false;

        observer?.disconnect();
        observer = new IntersectionObserver(entries => {
          for (const e of entries) {
            if (!e.isIntersecting) continue;
            if (e.target.matches("[data-end]")) {
              if (!reachedEnd) { reachedEnd = true; read.add(c.id); save(); }
            } else e.target.classList.add("is-in");
          }
        }, { root: sheet, threshold: 0.15 });
        $$("p", body).forEach(p => observer.observe(p));
        observer.observe(q("[data-end]"));
        q("[data-close]").focus({ preventScroll: true });
      }
      q("[data-reveal]").onclick = openSheet;
      q("[data-later]").onclick = () => dlg.close();
      q("[data-close]").onclick = () => dlg.close();
      q("[data-save]").onclick = () => {
        if (curCard && !read.has(curCard.c.id)) { reachedEnd = true; read.add(curCard.c.id); save(); }
        dlg.close();
      };
      sheet.onscroll = () => {
        const max = sheet.scrollHeight - sheet.clientHeight;
        sheet.style.setProperty("--read", max > 0 ? (sheet.scrollTop / max).toFixed(3) : "1");
      };
      dlg.onclick = e => { if (e.target === dlg && !dlg.classList.contains("is-reading")) dlg.close(); };

      dlg.onclose = () => {
        observer?.disconnect();
        dlg.classList.remove("is-reading");
        const cur = curCard;
        curCard = null;
        if (!cur || curSection < 0) return;
        paintFan();
        const btn = $(`[data-card="${cur.k}"]`, fan);
        btn?.focus({ preventScroll: true });
        const justRead = !cur.was && read.has(cur.c.id) && !!btn;
        if (justRead) {
          btn.classList.add("is-stamping");
          later(() => btn.classList.remove("is-stamping"), 900);
          ctx.audio.sfx("seal");
        }
        // Legajo completo: vuelve a la mesa para ver el lacre dorado.
        const s = sections[curSection];
        if (justRead && doneIn(s) === s.cards.length) later(backToDesk, 1100);
      };

      /* ---- Final ---- */
      function finale(animate) {
        const f = q("[data-finale]");
        if (!f.hidden) return;
        const box = q("[data-f-text]");
        const parts = paragraphs(data.finale);
        // Cada párrafo es un texto, o { kind: "title" | "strong", text } para destacarlo.
        if (parts.length) box.replaceChildren(...parts.map(v => {
          const el = document.createElement("p");
          if (typeof v === "string") el.textContent = v;
          else { el.textContent = v.text; el.className = `qarchive__finale-${v.kind}`; }
          return el;
        }));
        else { const p = document.createElement("p"); setText(p, T.finaleMissing); box.replaceChildren(p); }
        f.hidden = false;
        desk.classList.add("is-tied");
        f.classList.toggle("is-revealing", animate);
        if (animate) {
          ctx.audio.sfx("seal");
          setTimeout(() => f.scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth", block: "center" }), 150);
          later(() => ctx.complete(), 3200);
        } else if (!ctx.completed) ctx.complete();
      }

      // Al releer un capítulo completado, todo sigue abierto (sin sellos animados).
      paintDesk();
      if (read.size === all.length) {
        finale(false);
      }
      if (animate) later(() => bundleBtns[0]?.focus({ preventScroll: true }), 400);
    }

    return () => {
      timers.forEach(clearTimeout);
      observer?.disconnect();
      if (dlg.open) dlg.close();
    };
  },
};
