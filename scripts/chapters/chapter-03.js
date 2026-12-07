/* =============================================================
   WEB 12 · Capítulo III · Lo que quedó pendiente

   Una pequeña historia en tres actos:
     1. Taquilla: una entrada de estreno; cortar el talón abre la sala.
     2. Sala: el proyector muestra, uno tras otro, tres pendientes:
          · la deuda: hacer palomitas hasta llenar el vaso y guardar el vale
          · la camiseta: desdoblarla
          · la tarjeta: abrirla
     3. Final: la pantalla se enciende con la función que sigue pendiente.

   Nada de lo que diga algo en tu nombre está escrito aquí: el vale, la
   camiseta, la tarjeta y el final son campos editables (CONTENT.ch3).
   Memoria (ctx.state): torn, done [3], popped, scene.
   ============================================================= */

import { html, $, $$, setText } from "../ui/dom.js";
import { fill } from "../data/content.js";
import { reducedMotion } from "../ui/feedback.js";

const POP_TARGET = 64;          // palomitas para llenar el vaso
const POP_PER_TAP = 6;

export default {
  mount(stage, ctx) {
    const T = ctx.content.ch3;
    const st = ctx.state;
    const all = ctx.completed;
    const done = all ? [true, true, true] : [...st.get("done", [false, false, false])];
    let torn = all || st.get("torn", false);
    let popped = all ? POP_TARGET : st.get("popped", 0);
    let scene = Math.min(st.get("scene", 0), firstOpen());
    const timers = [];
    const later = (fn, ms) => timers.push(setTimeout(fn, reducedMotion ? 0 : ms));

    function firstOpen() { const i = done.indexOf(false); return i < 0 ? 2 : i; }

    stage.append(html(`
      <div class="cine">
        <section class="cine__lobby" data-lobby>
          <p class="t-lead cine__intro" data-intro></p>
          <div class="ticket" data-ticket>
            <div class="ticket__main">
              <span class="t-eyebrow t-gold" data-t-eyebrow></span>
              <p class="ticket__film" data-film></p>
              <p class="ticket__show" data-show></p>
              <dl class="ticket__fields" data-fields></dl>
              <span class="ticket__status" data-status></span>
            </div>
            <div class="ticket__stub" data-stub aria-hidden="true">
              <span data-stub-label></span>
              <span class="ticket__numeral">III</span>
            </div>
          </div>
          <p class="t-small t-muted" data-tear-hint></p>
          <button class="btn-line" type="button" data-tear></button>
        </section>

        <section class="cine__room" data-room hidden>
          <div class="cine__screen" data-screen>
            <span class="t-eyebrow" data-screen-eyebrow></span>
            <p class="cine__screen-title" data-screen-title></p>
          </div>
          <p class="t-lead cine__lead" data-room-lead></p>
          <div class="cine__reel" role="group" data-reel>
            ${[0, 1, 2].map(i => `<button type="button" class="cine__reel-dot" data-go="${i}"></button>`).join("")}
          </div>

          <article class="cine__scene" data-scene="0" hidden>
            <h2 class="visually-hidden" data-title></h2>
            <p class="t-lead t-muted" data-lead></p>
            <div class="popcorn">
              <canvas class="popcorn__canvas" aria-hidden="true"></canvas>
              <span class="popcorn__count t-small" data-count aria-live="polite"></span>
            </div>
            <button class="btn-invite" type="button" data-pop>
              <span class="btn-invite__gem"></span><span data-pop-label></span><span class="btn-invite__gem"></span>
            </button>
            <div class="voucher" data-voucher hidden>
              <span class="t-eyebrow" data-v-title></span>
              <p class="voucher__note" data-v-note></p>
              <button class="btn-line" type="button" data-claim></button>
            </div>
          </article>

          <article class="cine__scene" data-scene="1" hidden>
            <h2 class="visually-hidden" data-title></h2>
            <p class="t-lead t-muted" data-lead></p>
            <button class="shirt" type="button" data-shirt>
              <svg viewBox="0 0 240 220" aria-hidden="true">
                <g class="shirt__sleeve shirt__sleeve--l"><path d="M70 30 L22 60 L40 98 L74 80 Z"/></g>
                <g class="shirt__sleeve shirt__sleeve--r"><path d="M170 30 L218 60 L200 98 L166 80 Z"/></g>
                <g class="shirt__top"><path d="M70 30 Q95 22 104 18 Q120 34 136 18 Q145 22 170 30 L166 110 L74 110 Z"/>
                  <path class="shirt__stitch" d="M104 18 Q120 40 136 18"/></g>
                <g class="shirt__bottom"><path d="M74 110 L166 110 L168 200 L72 200 Z"/>
                  <path class="shirt__stitch" d="M74 192 L166 192"/></g>
              </svg>
              <span class="btn-line shirt__action" data-shirt-label></span>
            </button>
            <figure class="cine__memory" data-shirt-memory hidden>
              <div class="photo" data-shirt-photo hidden></div>
              <figcaption data-shirt-caption></figcaption>
            </figure>
          </article>

          <article class="cine__scene" data-scene="2" hidden>
            <h2 class="visually-hidden" data-title></h2>
            <p class="t-lead t-muted" data-lead></p>
            <div class="gcard" data-card>
              <div class="gcard__inside paper paper--warm">
                <div class="photo" data-card-photo hidden></div>
                <p data-card-text></p>
              </div>
              <button class="gcard__cover" type="button" data-card-open>
                <span class="gcard__mark" aria-hidden="true">✦</span>
                <span class="btn-line" data-card-label></span>
              </button>
            </div>
          </article>

          <button class="btn-invite cine__next" type="button" data-next hidden>
            <span class="btn-invite__gem"></span><span data-next-label></span><span class="btn-invite__gem"></span>
          </button>

          <section class="cine__finale" data-finale hidden>
            <span class="t-eyebrow t-gold" data-f-eyebrow></span>
            <p class="t-h2" data-f-title></p>
            <p class="cine__finale-text" data-f-text></p>
          </section>
        </section>
      </div>`));

    const root = $(".cine", stage);
    const q = s => $(s, root);

    /* ---- Textos ---- */
    const K = T.ticket;
    setText(q("[data-intro]"), T.intro);
    setText(q("[data-t-eyebrow]"), K.eyebrow);
    setText(q("[data-film]"), K.film);
    setText(q("[data-show]"), K.show);
    q("[data-fields]").append(html(K.fields.map(([k]) => `<div><dt></dt><dd></dd></div>`).join("")));
    $$("[data-fields] > div", root).forEach((d, i) => { setText($("dt", d), K.fields[i][0]); setText($("dd", d), K.fields[i][1]); });
    setText(q("[data-status]"), K.status);
    setText(q("[data-stub-label]"), K.stub);
    setText(q("[data-tear-hint]"), K.tearHint);
    setText(q("[data-tear]"), K.tearButton);
    setText(q("[data-room-lead]"), T.roomLead);
    setText(q("[data-next-label]"), T.next);
    const scenes = $$("[data-scene]", root);
    [T.popcorn, T.shirt, T.card].forEach((s, i) => {
      setText($("[data-title]", scenes[i]), s.title);
      setText($("[data-lead]", scenes[i]), s.lead);
    });
    setText(q("[data-pop-label]"), T.popcorn.action);
    setText(q("[data-v-title]"), T.popcorn.voucherTitle);
    setText(q("[data-v-note]"), T.popcorn.voucherNote);
    setText(q("[data-shirt-label]"), T.shirt.action);
    setText(q("[data-shirt-caption]"), T.shirt.caption);
    setText(q("[data-card-label]"), T.card.action);
    setText(q("[data-card-text]"), T.card.text);
    setText(q("[data-f-eyebrow]"), T.finale.eyebrow);
    setText(q("[data-f-title]"), T.finale.title);
    setText(q("[data-f-text]"), T.finale.text);
    for (const [sel, src, alt] of [["[data-shirt-photo]", T.shirt.photo, T.shirt.photoAlt], ["[data-card-photo]", T.card.photo, T.card.photoAlt]]) {
      if (!src) continue;
      const box = q(sel);
      const img = new Image();
      img.src = src; img.alt = alt; img.loading = "lazy";
      box.append(img);
      box.hidden = false;
    }

    function save() { st.set("done", done); st.set("scene", scene); }

    /* ---- 1. Taquilla ---- */
    const lobby = q("[data-lobby]"), room = q("[data-room]"), stub = q("[data-stub]");
    function enterRoom(animate) {
      lobby.hidden = true;
      room.hidden = false;
      room.classList.toggle("is-entering", animate);
      showScene(scene, false);
    }
    function tear() {
      if (torn) return;
      torn = true;
      st.set("torn", true);
      ctx.audio.sfx("tear");
      q("[data-ticket]").classList.add("is-torn");
      q("[data-tear]").disabled = true;
      later(() => { lobby.classList.add("is-leaving"); }, 900);
      later(() => enterRoom(true), 1500);
    }
    q("[data-tear]").addEventListener("click", tear);
    // Arrastrar el talón hacia la derecha (o hacia abajo) lo corta.
    let drag = null;
    stub.addEventListener("pointerdown", e => { if (!torn) { drag = { x: e.clientX, y: e.clientY }; stub.setPointerCapture(e.pointerId); } });
    stub.addEventListener("pointermove", e => {
      if (!drag) return;
      const d = Math.max(0, e.clientX - drag.x, e.clientY - drag.y);
      stub.style.transform = `translateX(${Math.min(d, 90)}px) rotate(${Math.min(d, 90) / 9}deg)`;
      if (d > 70) { drag = null; stub.style.transform = ""; tear(); }
    });
    const endDrag = () => { drag = null; if (!torn) stub.style.transform = ""; };
    stub.addEventListener("pointerup", endDrag);
    stub.addEventListener("pointercancel", endDrag);

    /* ---- 2. Sala ---- */
    const dots = $$("[data-go]", root);
    const next = q("[data-next]");
    function showScene(i, animate) {
      scene = i;
      save();
      scenes.forEach((s, k) => { s.hidden = k !== i; s.classList.toggle("is-entering", animate && k === i); });
      const titles = [T.popcorn.title, T.shirt.title, T.card.title];
      setText(q("[data-screen-eyebrow]"), fill(T.reelLabel, { n: i + 1, total: 3 }));
      setText(q("[data-screen-title]"), titles[i]);
      dots.forEach((d, k) => {
        const open = k <= firstOpen() || done[k];
        d.disabled = !open;
        d.setAttribute("aria-current", String(k === i));
        d.classList.toggle("is-done", done[k]);
        d.setAttribute("aria-label", `${fill(T.reelLabel, { n: k + 1, total: 3 })}: ${titles[k]}`);
      });
      next.hidden = !(done[i] && i < 2);
      if (i === 0) popcorn.show();
    }
    dots.forEach((d, k) => d.addEventListener("click", () => { ctx.audio.sfx("page"); showScene(k, true); }));
    next.addEventListener("click", () => { ctx.audio.sfx("page"); showScene(scene + 1, true); });

    function finish(i) {
      if (done[i]) return;
      done[i] = true;
      save();
      showScene(i, false);
      if (done.every(Boolean)) later(() => showFinale(true), 1400);
    }

    /* ---- Pendiente 1: palomitas ---- */
    const popcorn = createPopcorn(q(".popcorn__canvas"), {
      target: POP_TARGET,
      onPop: () => ctx.audio.sfx("pop"),
    });
    const popBtn = q("[data-pop]"), voucher = q("[data-voucher]"), claim = q("[data-claim]");
    function paintPop() {
      setText(q("[data-count]"), fill(T.popcorn.progress, { n: Math.min(popped, POP_TARGET), total: POP_TARGET }));
      const full = popped >= POP_TARGET;
      popBtn.hidden = full;
      voucher.hidden = !full;
      claim.disabled = done[0];
      setText(claim, done[0] ? T.popcorn.claimed : T.popcorn.claim);
      voucher.classList.toggle("is-claimed", done[0]);
    }
    popcorn.fillInstant(popped);
    popBtn.addEventListener("click", () => {
      const n = Math.min(POP_PER_TAP, POP_TARGET - popped);
      popped += n;
      st.set("popped", popped);
      popcorn.burst(n);
      paintPop();
      if (popped >= POP_TARGET) voucher.classList.add("is-arriving");
    });
    claim.addEventListener("click", () => { ctx.audio.sfx("seal"); finish(0); paintPop(); });
    paintPop();

    /* ---- Pendiente 2: camiseta ---- */
    const shirt = q("[data-shirt]");
    function unfoldShirt(animate) {
      shirt.classList.add("is-open");
      shirt.classList.toggle("is-instant", !animate);
      shirt.disabled = true;
      q("[data-shirt-memory]").hidden = false;
    }
    shirt.addEventListener("click", () => { ctx.audio.sfx("page"); unfoldShirt(true); later(() => finish(1), 1100); });
    if (done[1]) unfoldShirt(false);

    /* ---- Pendiente 3: tarjeta ---- */
    const card = q("[data-card]");
    function openCard(animate) {
      card.classList.add("is-open");
      card.classList.toggle("is-instant", !animate);
      q("[data-card-open]").disabled = true;
    }
    q("[data-card-open]").addEventListener("click", () => { ctx.audio.sfx("page"); openCard(true); later(() => finish(2), 1300); });
    if (done[2]) openCard(false);

    /* ---- 3. Final ---- */
    function showFinale(animate) {
      q("[data-screen]").classList.add("is-lit");
      setText(q("[data-screen-eyebrow]"), T.finale.eyebrow);
      setText(q("[data-screen-title]"), T.finale.title);
      const f = q("[data-finale]");
      f.hidden = false;
      f.classList.toggle("is-revealing", animate);
      if (animate) {
        ctx.audio.sfx("unlock");
        setTimeout(() => f.scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth", block: "center" }), 200);
        later(() => ctx.complete(), 3800);
      } else if (!ctx.completed) ctx.complete();
    }

    if (torn) enterRoom(false);
    if (done.every(Boolean)) showFinale(false);

    return () => { timers.forEach(clearTimeout); popcorn.destroy(); };
  },
};

/* =============================================================
   Vaso de palomitas (Canvas 2D)
   Cada toque hace saltar unas palomitas desde el fondo del vaso; caen
   con gravedad y se apilan sobre un mapa de alturas. El bucle solo
   corre mientras hay palomitas en el aire.
   ============================================================= */
function createPopcorn(canvas, { target, onPop }) {
  const ctx = canvas.getContext("2d");
  const W = 260, H = 250;                         // espacio lógico
  const cup = { top: 96, bottom: 236, wTop: 150, wBot: 108 };
  const cx = W / 2, COL = 4;
  const cols = Math.ceil(W / COL);
  let pile, flying = [], settled = [], raf = 0, dpr = 1, seed = 7;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);

  function reset() { pile = new Float32Array(cols).fill(cup.top + 34);  // el fondo del vaso ya está lleno; se ve crecer la cúpula
    settled = []; flying = []; seed = 7; }
  reset();

  function halfWidthAt(y) {
    const k = (y - cup.top) / (cup.bottom - cup.top);
    return (cup.wTop + (cup.wBot - cup.wTop) * Math.max(0, Math.min(1, k))) / 2 - 6;
  }
  function size() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = W * dpr; canvas.height = H * dpr;
  }
  size();

  /** Sitio donde se posa una palomita que cae en x. */
  function landing(x, r) {
    const c = Math.max(0, Math.min(cols - 1, Math.round(x / COL)));
    return pile[c] - r * 0.8;
  }
  function settle(k) {
    const c = Math.round(k.x / COL);
    for (let d = -3; d <= 3; d++) {
      const i = c + d;
      if (i < 0 || i >= cols) continue;
      const lift = k.r * 1.5 * (1 - Math.abs(d) / 4);
      pile[i] = Math.min(pile[i], k.y - lift * 0.6 + k.r * 0.3);
    }
    settled.push(k);
  }
  function kernel(x, y) {
    return { x, y, r: 6 + rnd() * 3, rot: rnd() * 6.28, lobes: 3 + Math.floor(rnd() * 2), tone: rnd() };
  }
  /** Dónde caería una palomita: dentro del vaso, con el montón en cúpula. */
  function targetX() {
    const level = Math.min(...pile.subarray(Math.round((cx - 40) / COL), Math.round((cx + 40) / COL)));
    const hw = halfWidthAt(Math.max(cup.top, level)) * (level < cup.top ? 0.85 : 1);
    return cx + (rnd() * 2 - 1) * hw * 0.92;
  }

  function fillInstant(n) {
    reset();
    for (let i = 0; i < n; i++) { const k = kernel(targetX(), 0); k.y = landing(k.x, k.r); settle(k); }
    draw();
  }
  function burst(n) {
    for (let i = 0; i < n; i++) {
      const tx = targetX();
      const k = kernel(cx + (rnd() - 0.5) * 30, cup.bottom - 30);
      const flight = 0.9 + rnd() * 0.3;            // segundos
      const ty = landing(tx, k.r);
      const g = 900;
      k.vx = (tx - k.x) / flight;
      k.vy = (ty - k.y - 0.5 * g * flight * flight) / flight;
      k.g = g; k.t = 0; k.flight = flight; k.tx = tx; k.delay = i * 0.07;
      flying.push(k);
    }
    if (!raf) { last = performance.now(); raf = requestAnimationFrame(loop); }
  }
  let last = 0;
  function loop(now) {
    const dt = Math.min(0.04, (now - last) / 1000);
    last = now;
    for (const k of flying) {
      if (k.delay > 0) { k.delay -= dt; if (k.delay <= 0) onPop(); continue; }
      k.t += dt;
      k.x += k.vx * dt; k.vy += k.g * dt; k.y += k.vy * dt; k.rot += dt * 6;
      if (k.t >= k.flight) { k.x = k.tx; k.y = landing(k.x, k.r); k.done = true; settle(k); }
    }
    flying = flying.filter(k => !k.done);
    draw();
    raf = flying.length ? requestAnimationFrame(loop) : 0;
  }

  function drawKernel(k) {
    const cream = k.tone < 0.7 ? "#F4EEDC" : "#E9DDB8";
    for (let i = 0; i < k.lobes; i++) {
      const a = k.rot + (i / k.lobes) * 6.28;
      ctx.beginPath();
      ctx.arc(k.x + Math.cos(a) * k.r * 0.45, k.y + Math.sin(a) * k.r * 0.45, k.r * 0.62, 0, 6.28);
      ctx.fillStyle = cream;
      ctx.fill();
    }
    ctx.beginPath();
    ctx.arc(k.x + 1, k.y + 1, k.r * 0.28, 0, 6.28);
    ctx.fillStyle = "rgba(198,168,107,.55)";
    ctx.fill();
  }
  function cupPath() {
    ctx.beginPath();
    ctx.moveTo(cx - cup.wTop / 2, cup.top);
    ctx.lineTo(cx + cup.wTop / 2, cup.top);
    ctx.lineTo(cx + cup.wBot / 2, cup.bottom);
    ctx.lineTo(cx - cup.wBot / 2, cup.bottom);
    ctx.closePath();
  }
  function draw() {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    // Palomitas apiladas (detrás del borde del vaso solo por debajo de él)
    settled.forEach(drawKernel);
    // Vaso: rayas violeta y crema, contorno dorado
    ctx.save();
    cupPath();
    ctx.clip();
    const stripes = 7;
    for (let i = 0; i < stripes; i++) {
      const x0 = cx - cup.wTop / 2 + (i * cup.wTop) / stripes;
      ctx.fillStyle = i % 2 ? "#ECE5D8" : "#7651A5";
      ctx.beginPath();
      ctx.moveTo(x0, cup.top);
      ctx.lineTo(x0 + cup.wTop / stripes, cup.top);
      ctx.lineTo(cx - cup.wBot / 2 + ((i + 1) * cup.wBot) / stripes, cup.bottom);
      ctx.lineTo(cx - cup.wBot / 2 + (i * cup.wBot) / stripes, cup.bottom);
      ctx.fill();
    }
    const shade = ctx.createLinearGradient(cx - cup.wTop / 2, 0, cx + cup.wTop / 2, 0);
    shade.addColorStop(0, "rgba(16,18,17,.45)"); shade.addColorStop(0.45, "rgba(16,18,17,0)"); shade.addColorStop(1, "rgba(16,18,17,.55)");
    ctx.fillStyle = shade;
    ctx.fillRect(0, cup.top, W, cup.bottom - cup.top);
    ctx.restore();
    cupPath();
    ctx.strokeStyle = "rgba(198,168,107,.8)";
    ctx.lineWidth = 1.2;
    ctx.stroke();
    // Las que asoman por encima del borde se dibujan delante
    settled.forEach(k => { if (k.y < cup.top + 4) drawKernel(k); });
    flying.forEach(k => { if (k.delay <= 0) drawKernel(k); });
  }

  return {
    burst, fillInstant,
    show: () => draw(),
    destroy: () => { cancelAnimationFrame(raf); raf = 0; },
  };
}
