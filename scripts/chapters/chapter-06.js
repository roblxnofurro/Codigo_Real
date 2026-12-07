/* =============================================================
   WEB 12 · Capítulo VI · Siempre conectados

   Presentación de Mamaster GPS, la aplicación Android que hiciste.
     1. Conexión: un mapa nocturno con dos puntos (violeta = ella,
        verde = él). Mantener pulsado traza la ruta entre ambos; al
        llegar, los dos se encienden: «Conectados».
     2. La app: nombre, descripción y propósito (editables) junto a un
        teléfono con capturas reales o, mientras no las haya, una
        ilustración marcada como tal.
     3. Instalar: QR generado en el navegador a partir de la URL y botón
        de descarga. Sin URL https válida, ambos quedan desactivados.
   El capítulo se completa al llegar a la sección de instalación tras
   conectar. Memoria (ctx.state): connected.
   ============================================================= */

import { html, $, $$, setText } from "../ui/dom.js";
import { fill } from "../data/content.js";
import { reducedMotion } from "../ui/feedback.js";
import { qrSVG } from "../lib/qr.js";

const HOLD_MS = 1400;        // tiempo de pulsación para conectar

/** Solo se acepta un enlace https completo. */
function validUrl(u) {
  if (typeof u !== "string") return null;
  try { const x = new URL(u); return x.protocol === "https:" ? x.href : null; } catch { return null; }
}

/* Mapa: calles finas, dos puntos y la ruta que los une (viewBox 320×220). */
const ROUTE = "M62 168 C96 160 104 120 140 118 C176 116 170 74 206 70 C232 67 246 60 262 50";
function mapSVG(cls = "") {
  const streets = [
    "M0 40 L320 58", "M0 96 L320 84", "M0 150 L320 178", "M0 200 L320 196",
    "M40 0 L58 220", "M110 0 L96 220", "M170 0 L186 220", "M236 0 L224 220", "M292 0 L300 220",
    "M0 128 C80 110 160 150 320 120",
  ];
  return `<svg class="gmap ${cls}" viewBox="0 0 320 220" aria-hidden="true">
    <g class="gmap__streets">${streets.map(d => `<path d="${d}"/>`).join("")}</g>
    <path class="gmap__route-bg" d="${ROUTE}"/>
    <path class="gmap__route" d="${ROUTE}" pathLength="1" data-route/>
    <circle class="gmap__pulse" r="4" data-pulse/>
    <g class="gmap__pin gmap__pin--her" transform="translate(62 168)">
      <circle class="gmap__halo" r="16"/><circle r="6.5"/></g>
    <g class="gmap__pin gmap__pin--him" transform="translate(262 50)">
      <circle class="gmap__halo" r="16"/><circle r="6.5"/></g>
  </svg>`;
}

export default {
  mount(stage, ctx) {
    const T = ctx.content.ch6;
    const C = T.connect, A = T.app, D = T.download;
    const st = ctx.state;
    let connected = ctx.completed || st.get("connected", false);
    const url = validUrl(D.url);
    const timers = [];
    const later = (fn, ms) => timers.push(setTimeout(fn, reducedMotion ? 0 : ms));

    stage.append(html(`
      <div class="gps">
        <p class="t-lead gps__intro" data-intro></p>

        <section class="gps__connect" data-connect>
          <div class="gps__map" role="img" data-map>${mapSVG()}</div>
          <p class="gps__status t-eyebrow" data-status aria-live="polite"></p>
          <button class="btn-invite gps__hold" type="button" data-hold>
            <span class="btn-invite__gem"></span><span data-hold-label></span><span class="btn-invite__gem"></span>
            <span class="gps__hold-bar" aria-hidden="true"></span>
          </button>
          <p class="t-small t-muted" data-instruction></p>
        </section>

        <section class="gps__app" data-app hidden>
          <div class="phone" data-phone>
            <div class="phone__screen" data-screen></div>
          </div>
          <p class="t-small t-muted gps__mock-note" data-mock-note></p>
          <div class="gps__shots" data-shots hidden></div>
          <div class="gps__info">
            <span class="t-eyebrow t-gold" data-eyebrow></span>
            <h2 class="gps__name" data-name></h2>
            <p class="gps__tagline" data-tagline></p>
            <p class="gps__desc" data-desc></p>
            <h3 class="t-eyebrow gps__purpose-title" data-purpose-title></h3>
            <p class="gps__desc" data-purpose></p>
          </div>
        </section>

        <section class="gps__install paper" data-install hidden>
          <span class="t-eyebrow t-gold" data-d-title></span>
          <div class="gps__qr" data-qr></div>
          <p class="t-small t-muted" data-qr-hint></p>
          <a class="btn-invite gps__download" data-download hidden rel="noopener" target="_blank">
            <span class="btn-invite__gem"></span><span data-download-label></span><span class="btn-invite__gem"></span>
          </a>
          <button class="btn-line gps__download-off" type="button" data-download-off disabled hidden></button>
          <p class="t-small t-muted gps__note" data-note></p>
        </section>
      </div>`));

    const root = $(".gps", stage);
    const q = s => $(s, root);

    /* ---- Textos ---- */
    setText(q("[data-intro]"), T.intro);
    q("[data-map]").setAttribute("aria-label", C.mapLabel);
    setText(q("[data-hold-label]"), C.button);
    setText(q("[data-instruction]"), C.instruction);
    setText(q("[data-eyebrow]"), A.eyebrow);
    setText(q("[data-name]"), A.name);
    setText(q("[data-tagline]"), A.tagline);
    setText(q("[data-desc]"), A.description);
    setText(q("[data-purpose-title]"), A.purposeTitle);
    setText(q("[data-purpose]"), A.purpose);
    setText(q("[data-d-title]"), D.title);
    setText(q("[data-note]"), D.note);

    /* ---- Teléfono: capturas reales o ilustración ---- */
    const screen = q("[data-screen]");
    const shots = (A.screenshots || []).filter(Boolean);
    if (shots.length) {
      const img = new Image();
      img.src = shots[0]; img.alt = fill(A.screenshotAlt, { n: 1 }); img.decoding = "async";
      screen.append(img);
      q("[data-mock-note]").hidden = true;
      if (shots.length > 1) {
        const box = q("[data-shots]");
        box.hidden = false;
        shots.forEach((src, i) => {
          const im = new Image();
          im.src = src; im.alt = fill(A.screenshotAlt, { n: i + 1 }); im.loading = "lazy";
          box.append(im);
        });
      }
    } else {
      screen.innerHTML = `<div class="phone__bar"></div>${mapSVG("gmap--mini is-connected")}
        <div class="phone__card"><span></span><span></span></div>`;
      setText(q("[data-mock-note]"), `${A.mockNote} · ${A.screenshotsPending}`);
    }

    /* ---- Descarga y QR (solo con enlace válido) ---- */
    const dl = q("[data-download]"), off = q("[data-download-off]");
    if (url) {
      q("[data-qr]").innerHTML = qrSVG(url, { ecl: "M", label: D.qrLabel });
      setText(q("[data-qr-hint]"), D.qrHint);
      dl.href = url;
      dl.hidden = false;
      setText(q("[data-download-label]"), D.button);
      dl.addEventListener("click", () => ctx.audio.sfx("tap"));
    } else {
      q("[data-qr]").innerHTML = `<div class="gps__qr-empty" aria-hidden="true"></div>`;
      q("[data-qr-hint]").hidden = true;
      off.hidden = false;
      setText(off, D.unavailable);
    }

    /* ---- 1. Conexión: mantener pulsado ---- */
    const map = q("[data-map]"), route = $("[data-route]", map), pulse = $("[data-pulse]", map);
    const holdBtn = q("[data-hold]");
    const L = route.getTotalLength();
    let raf = 0, t0 = 0, progress = 0, holding = false;

    function draw(p) {
      route.style.strokeDashoffset = String(1 - p);
      const pt = route.getPointAtLength(L * p);
      pulse.setAttribute("cx", pt.x); pulse.setAttribute("cy", pt.y);
      pulse.style.opacity = p > 0 && p < 1 ? "1" : "0";
      holdBtn.style.setProperty("--p", p);
    }
    function frame(now) {
      if (!holding) return;
      progress = Math.min(1, (now - t0) / HOLD_MS);
      draw(progress);
      if (progress >= 1) { holding = false; connect(true); return; }
      raf = requestAnimationFrame(frame);
    }
    function startHold() {
      if (connected || holding) return;
      holding = true;
      t0 = performance.now() - progress * HOLD_MS;
      setText(q("[data-status]"), C.holding);
      map.classList.add("is-searching");
      ctx.audio.sfx("tap");
      raf = requestAnimationFrame(frame);
    }
    function stopHold() {
      if (!holding) return;
      holding = false;
      cancelAnimationFrame(raf);
      map.classList.remove("is-searching");
      // La ruta retrocede suavemente
      const from = progress, s0 = performance.now();
      const back = now => {
        if (holding || connected) return;
        progress = Math.max(0, from - (now - s0) / 500);
        draw(progress);
        if (progress > 0) requestAnimationFrame(back);
        else if (from < 0.25) toast();
        else setText(q("[data-status]"), "");
      };
      requestAnimationFrame(back);
    }
    function toast() { setText(q("[data-status]"), C.tapHint); }

    holdBtn.addEventListener("pointerdown", e => { if (e.button === 0) { try { holdBtn.setPointerCapture(e.pointerId); } catch {} startHold(); } });
    holdBtn.addEventListener("pointerup", stopHold);
    holdBtn.addEventListener("pointercancel", stopHold);
    holdBtn.addEventListener("contextmenu", e => e.preventDefault());
    holdBtn.addEventListener("keydown", e => { if ((e.key === " " || e.key === "Enter") && !e.repeat) { e.preventDefault(); startHold(); } });
    holdBtn.addEventListener("keyup", e => { if (e.key === " " || e.key === "Enter") stopHold(); });
    // Lectores de pantalla y movimiento reducido: un clic basta
    holdBtn.addEventListener("click", e => { if (e.detail === 0 || reducedMotion) connect(true); });

    function connect(animate) {
      if (connected && animate) return;
      connected = true;
      st.set("connected", true);
      cancelAnimationFrame(raf);
      draw(1);
      map.classList.remove("is-searching");
      map.classList.add("is-connected");
      map.classList.toggle("is-instant", !animate);
      setText(q("[data-status]"), C.connected);
      holdBtn.hidden = true;
      q("[data-instruction]").hidden = true;
      if (animate) ctx.audio.sfx("unlock");
      later(() => reveal(animate), animate ? 1100 : 0);
    }

    /* ---- 2 y 3. Presentación e instalación ---- */
    let io = null;
    function reveal(animate) {
      const app = q("[data-app]"), inst = q("[data-install]");
      app.hidden = false; inst.hidden = false;
      app.classList.toggle("is-revealing", animate);
      inst.classList.toggle("is-revealing", animate);
      if (animate) setTimeout(() => app.scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth", block: "start" }), 120);
      if (ctx.completed) return;
      // Completa al ver la sección de instalación
      io = new IntersectionObserver(entries => {
        if (entries.some(e => e.isIntersecting)) {
          io.disconnect(); io = null;
          later(() => ctx.complete(), 1600);
        }
      }, { threshold: 0.6 });
      io.observe(inst);
    }

    draw(0);
    if (connected) connect(false);

    return () => { timers.forEach(clearTimeout); cancelAnimationFrame(raf); io?.disconnect(); };
  },
};
