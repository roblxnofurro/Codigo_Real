/* =============================================================
   WEB 12 · Capítulo II · Un pequeño compañero

   Un cielo nocturno con tres nubes. Cada nube apartada descubre una
   parte de una constelación y una pista. Con las tres pistas aparece el
   acertijo: las palabras para que despegue. Al acertar, la constelación
   despega y se revela su nombre, con el mensaje que acompaña al peluche.

   La figura es un dibujo ORIGINAL de líneas entre estrellas que alude al
   personaje; no usa imágenes de la serie.

   Memoria (ctx.state): clouds [índices apartados], attempts, solved.
   Textos: scripts/data/content.js → ch2
   ============================================================= */

import { html, $, $$, setText } from "../ui/dom.js";
import { fill } from "../data/content.js";
import { reducedMotion } from "../ui/feedback.js";

const SCROLL = reducedMotion ? "auto" : "smooth";

/* Figura en un lienzo de 400 × 300, dibujada a mano a partir de las
   proporciones del personaje (mira a la izquierda): cuerpo largo y bajo con
   joroba, cabeza grande con hocico ancho, cuernos, flecha que nace en la
   frente y recorre el lomo, seis patas cortas y cola ancha y plana.
   El contorno se divide en tres partes, una por nube (orden = ch2.clues);
   las estrellas se reparten sobre esas curvas. Con las tres, el cuerpo
   entero se ilumina como una nebulosa. */
const PARTS = [
  { // 1 · vientre y seis patas cortas y gruesas (las cercanas; las lejanas van detrás)
    cloud: { x: 44, y: 74, w: 50 },
    d: ["M300 212 C285 214 262 210 250 206 L250 232 C250 240 246 242 240 242 L224 242 C218 242 216 238 217 232 "
      + "L218 208 C208 211 196 211 190 208 L190 232 C190 240 186 242 180 242 L164 242 C158 242 156 238 157 232 "
      + "L158 208 C148 211 138 211 132 208 L132 232 C132 240 128 242 122 242 L106 242 C100 242 98 238 99 232 L100 214"],
  },
  { // 2 · cabeza enorme y baja (un tercio del largo), cara plana, cuerno en gancho
    cloud: { x: 14, y: 55, w: 34 },
    d: ["M100 214 C90 222 74 220 66 212 C52 214 36 210 28 200 C20 192 18 178 22 168 "
      + "C24 150 26 128 34 112 C40 102 50 96 60 96",
        "M82 114 C78 92 66 72 48 58 C41 53 36 59 41 65"],
  },
  { // 3 · joroba alta sobre los hombros, lomo que cae y cola larga, gruesa y caída
    cloud: { x: 60, y: 30, w: 50 },
    d: ["M60 96 C90 78 130 62 165 62 C210 64 260 95 310 140 "
      + "C340 168 370 200 382 238 C386 248 376 252 366 246 C346 232 322 214 300 212"],
  },
];

/* Silueta completa (para el relleno) = lomo + vientre + cabeza.
   Proporciones medidas sobre una vista lateral de referencia: largo ≈ 2 × alto,
   cabeza ≈ 30 % del largo y 2/3 del alto, patas ≈ 1/5 del alto. */
const BODY = PARTS[2].d[0] + " " + PARTS[0].d[0].replace(/^M[\d. ]+/, "") + " "
  + PARTS[1].d[0].replace(/^M[\d. ]+/, "") + " Z";
const FAR_LEGS = [[256, 280], [194, 214], [136, 156]].map(([a, b]) =>
  `M${a} 204 L${a} 232 C${a} 238 ${a + 5} 240 ${a + 10} 240 L${b - 6} 240 C${b - 1} 240 ${b} 236 ${b} 232 L${b} 204 Z`);
const HOOVES = [[233, 241, 1], [173, 241, 1], [115, 241, 1], [268, 239, 0], [204, 239, 0], [146, 239, 0]];
const MUZZLE = "M22 168 C40 162 70 164 90 172 C94 186 92 202 86 210 C66 214 40 212 28 200 C20 192 18 178 22 168 Z";
const HORN_FAR = "M104 108 C100 86 88 66 70 52 C63 47 58 53 63 59 C78 72 86 92 88 110 Z";
const HORN_NEAR = PARTS[1].d[1] + " C56 80 64 98 64 116 Z";
const ARROW_HEAD = "M30 132 L54 98 L90 106 Z";
const ARROW_SHAFT = "M70 104 C95 86 130 70 165 70 C210 72 260 102 310 146 "
  + "L314 138 C262 92 212 62 165 62 C128 62 92 80 66 98 Z";
/* Mechones claros que separan la cabeza del cuerpo y cubren la frente. */
const MANE = "M98 108 C108 134 112 170 104 212 M36 116 C46 130 62 136 82 134";
const TAIL_STRIPES = ["M334 162 L346 174 C346 196 342 214 336 228 L322 220 C328 204 332 184 334 162 Z",
                      "M360 196 L370 210 C372 222 372 234 368 244 L356 240 C360 228 360 212 360 196 Z"];

const normalize = s => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]/g, "");

/** Estrellas de fondo deterministas (mismo cielo en cada visita). */
function skyStars(n) {
  let seed = 12;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  return Array.from({ length: n }, () => {
    const r = rnd() < 0.85 ? 0.5 + rnd() * 0.5 : 1.1 + rnd() * 0.5;
    return `<circle cx="${(rnd() * 400).toFixed(1)}" cy="${(rnd() * 300).toFixed(1)}" r="${r.toFixed(2)}" style="--d:${(rnd() * 5).toFixed(2)}s"/>`;
  }).join("");
}

function constellationSVG() {
  const parts = PARTS.map((part, i) =>
    `<g class="apa__part" data-part="${i}">${part.d.map(d => `<path pathLength="1" d="${d}"/>`).join("")}</g>`).join("");
  return `<g class="apa__figure">
    <g class="apa__body" aria-hidden="true">
      ${FAR_LEGS.map(d => `<path class="apa__far" d="${d}"/>`).join("")}
      <path class="apa__horn apa__horn--far" d="${HORN_FAR}"/>
      <path class="apa__fur" d="${BODY}" data-fur/>
      <g data-stripes></g>
      ${TAIL_STRIPES.map(d => `<path class="apa__stripe" d="${d}"/>`).join("")}
      <path class="apa__arrow" d="${ARROW_SHAFT}"/>
      <path class="apa__arrow" d="${ARROW_HEAD}"/>
      <path class="apa__mane" d="${MANE}"/>
      <path class="apa__nose" d="${MUZZLE}"/>
      <path class="apa__horn" d="${HORN_NEAR}"/>
      <ellipse class="apa__eye" cx="60" cy="156" rx="3" ry="2.2"/>
      <path class="apa__mouth" d="M28 198 C46 206 70 206 88 200"/>
      <ellipse class="apa__nostril" cx="27" cy="180" rx="2" ry="3.2"/>
      ${HOOVES.map(([x, y, near]) => `<ellipse class="apa__hoof${near ? "" : " apa__hoof--far"}" cx="${x}" cy="${y}" rx="${near ? 13 : 11}" ry="3"/>`).join("")}
    </g>
    ${parts}
    <g data-stars></g>
  </g>`;
}

/* Pelaje: el contorno liso se convierte en mechones hacia fuera.
   amp(t) da el largo del mechón a lo largo de cada tramo (t de 0 a 1). */
const FUR = [
  { part: 2, amp: t => (t < 0.45 ? 5 : 2.5) },                          // joroba y lomo lanudos; cola más lisa
  { part: 0, amp: t => 3 },                                              // vientre y patas
  { part: 1, amp: t => (t < 0.3 ? 8 : t > 0.8 ? 4 : 0) },                // pelo bajo la barbilla; hocico liso
];

function buildFur(svg) {
  const pts = [];
  for (const { part, amp } of FUR) {
    const tmp = document.createElementNS("http://www.w3.org/2000/svg", "path");
    tmp.setAttribute("d", PARTS[part].d[0]);
    svg.append(tmp);
    const L = tmp.getTotalLength();
    const n = Math.round(L / 3.2);
    for (let i = 0; i < n; i++) {
      const t = i / n;
      const p = tmp.getPointAtLength(L * t);
      const q = tmp.getPointAtLength(Math.min(L, L * t + 1));
      const tx = q.x - p.x, ty = q.y - p.y, len = Math.hypot(tx, ty) || 1;
      const k = (i % 8) / 8;                                  // un mechón redondo cada 8 muestras
      const tuft = amp(t) * Math.sqrt(Math.sin(Math.PI * k));
      pts.push([p.x + (ty / len) * tuft, p.y - (tx / len) * tuft]);
    }
    tmp.remove();
  }
  svg.querySelector("[data-fur]").setAttribute("d", `M${pts.map(p => p.map(v => v.toFixed(1)).join(" ")).join(" L")} Z`);

  // Franjas pardas que cruzan el lomo
  const back = document.createElementNS("http://www.w3.org/2000/svg", "path");
  back.setAttribute("d", PARTS[2].d[0]);
  svg.append(back);
  const L = back.getTotalLength();
  const box = svg.querySelector("[data-stripes]");
  [0.16, 0.29, 0.42].forEach((t, i) => {
    const p = back.getPointAtLength(L * t), q = back.getPointAtLength(L * t + 1);
    const tx = q.x - p.x, ty = q.y - p.y, len = Math.hypot(tx, ty) || 1;
    const nx = -ty / len, ny = tx / len;                     // hacia dentro del cuerpo
    const depth = [52, 46, 36][i], w = [11, 10, 8][i], top = 10;   // bajo la línea de la flecha
    const a = [p.x + nx * top - (tx / len) * w, p.y + ny * top - (ty / len) * w];
    const b = [p.x + nx * top + (tx / len) * w, p.y + ny * top + (ty / len) * w];
        const el = document.createElementNS("http://www.w3.org/2000/svg", "path");
    el.setAttribute("class", "apa__stripe");
    // banda ancha que se estrecha un poco y termina redondeada
    const c = [b[0] + nx * depth - (tx / len) * 4, b[1] + ny * depth - (ty / len) * 4];
    const d = [a[0] + nx * depth + (tx / len) * 1, a[1] + ny * depth + (ty / len) * 1];
    const r = [(c[0] + d[0]) / 2 + nx * 6, (c[1] + d[1]) / 2 + ny * 6];
    el.setAttribute("d", `M${a.join(" ")} L${b.join(" ")} L${c.join(" ")} Q${r.join(" ")} ${d.join(" ")} Z`);
    box.append(el);
  });
  back.remove();
}

/** Reparte estrellas sobre las curvas de cada parte (una cada ~24 px). */
function placeStars(svg) {
  const box = svg.querySelector("[data-stars]");
  const ns = "http://www.w3.org/2000/svg";
  svg.querySelectorAll(".apa__part").forEach(g => {
    g.querySelectorAll("path").forEach((path, k) => {
      const tmp = path.cloneNode();
      tmp.removeAttribute("pathLength");
      svg.append(tmp);
      const L = tmp.getTotalLength();
      const n = Math.max(2, Math.round(L / (k === 0 ? 24 : 18)));
      for (let i = 0; i <= n; i++) {
        const pt = tmp.getPointAtLength((L * i) / n);
        const c = document.createElementNS(ns, "circle");
        c.setAttribute("class", "apa__star");
        c.dataset.part = g.dataset.part;
        c.setAttribute("cx", pt.x.toFixed(1));
        c.setAttribute("cy", pt.y.toFixed(1));
        c.setAttribute("r", i % 3 === 0 ? 2.3 : 1.5);
        c.style.transitionDelay = `${(i / n) * 1.6 + 0.3}s`;
        box.append(c);
      }
      tmp.remove();
    });
  });
}

export default {
  mount(stage, ctx) {
    const T = ctx.content.ch2;
    const R = T.riddle;
    const st = ctx.state;
    const revealed = new Set(ctx.completed ? [0, 1, 2] : st.get("clouds", []));
    let attempts = st.get("attempts", 0);
    let solved = ctx.completed || st.get("solved", false);
    let completeT = 0;

    stage.append(html(`
      <div class="apa">
        <p class="t-lead apa__intro" data-intro></p>
        <div class="apa__sky">
          <svg class="apa__svg" viewBox="0 0 400 300" role="img" preserveAspectRatio="xMidYMid meet">
            <defs>
              <radialGradient id="apa-glow" cx="50%" cy="45%" r="60%">
                <stop offset="0" stop-color="#352344" stop-opacity=".55"/>
                <stop offset="1" stop-color="#101211" stop-opacity="0"/>
              </radialGradient>
              <radialGradient id="apa-fur" cx="40%" cy="35%" r="75%">
                <stop offset="0" stop-color="#F6F1E4" stop-opacity=".9"/>
                <stop offset=".6" stop-color="#E6DCC8" stop-opacity=".66"/>
                <stop offset="1" stop-color="#C9B9D8" stop-opacity=".3"/>
              </radialGradient>
            </defs>
            <rect width="400" height="300" fill="url(#apa-glow)"/>
            <g class="apa__bg-stars">${skyStars(70)}</g>
            ${constellationSVG()}
          </svg>
          ${PARTS.map((p, i) => `
            <button class="apa__cloud" type="button" data-cloud="${i}"
              style="--x:${p.cloud.x}%;--y:${p.cloud.y}%;--w:${p.cloud.w}%">
              <span></span><span></span><span></span>
            </button>`).join("")}
        </div>
        <p class="t-small t-muted apa__instruction" data-instruction></p>

        <section class="apa__clues" aria-labelledby="apa-clues-title">
          <h2 class="t-eyebrow t-gold" id="apa-clues-title" data-clues-title></h2>
          <ol>${PARTS.map((_, i) => `<li data-clue="${i}"><span class="apa__clue-n">${i + 1}</span><span data-clue-text></span></li>`).join("")}</ol>
        </section>

        <form class="apa__riddle" data-riddle hidden novalidate>
          <label class="t-h3" for="apa-answer" data-question></label>
          <div class="apa__answer">
            <input id="apa-answer" name="answer" autocomplete="off" autocapitalize="off" spellcheck="false">
            <button class="btn-line" type="submit" data-submit></button>
          </div>
          <p class="apa__feedback" data-feedback aria-live="polite"></p>
          <button class="btn-text" type="button" data-reveal hidden></button>
        </form>

        <section class="apa__reveal" data-reveal-box hidden>
          <span class="t-eyebrow t-gold" data-name-eyebrow></span>
          <p class="t-script apa__name" data-name></p>
          <div class="photo apa__photo" data-photo hidden></div>
          <div class="apa__message" data-message></div>
          <p class="hint apa__gift"><span class="hint__label">✦</span><span data-gift></span></p>
        </section>
      </div>`));

    const root = $(".apa", stage);
    $(".apa__svg", root).setAttribute("aria-label", T.skyLabel);
    buildFur($(".apa__svg", root));
    placeStars($(".apa__svg", root));
    setText($("[data-intro]", root), T.intro);
    setText($("[data-instruction]", root), T.instruction);
    setText($("[data-clues-title]", root), T.cluesTitle);
    setText($("[data-question]", root), R.question);
    $("#apa-answer", root).placeholder = R.placeholder;
    setText($("[data-submit]", root), R.submit);
    setText($("[data-reveal]", root), R.reveal);
    setText($("[data-name-eyebrow]", root), T.nameEyebrow);
    setText($("[data-name]", root), T.name);
    // Mensaje: título opcional y uno o varios párrafos.
    const msg = $("[data-message]", root);
    if (T.messageTitle) {
      const h = document.createElement("p");
      h.className = "apa__message-title";
      setText(h, T.messageTitle);
      msg.append(h);
    }
    for (const para of [].concat(T.message ?? [])) {
      const p = document.createElement("p");
      setText(p, para);
      msg.append(p);
    }
    setText($("[data-gift]", root), T.gift);
    if (T.photo) {                       // foto propia del peluche (opcional)
      const img = new Image();
      img.src = T.photo; img.alt = T.photoAlt; img.loading = "lazy";
      $("[data-photo]", root).append(img);
      $("[data-photo]", root).hidden = false;
    }

    const clouds = $$("[data-cloud]", root);
    clouds.forEach((b, i) => b.setAttribute("aria-label", fill(T.cloudLabel, { n: i + 1 })));
    const form = $("[data-riddle]", root);
    const input = $("#apa-answer", root);
    const feedback = $("[data-feedback]", root);
    const revealBtn = $("[data-reveal]", root);
    const figure = $(".apa__figure", root);

    function paint(animate) {
      clouds.forEach((b, i) => {
        const on = revealed.has(i);
        b.classList.toggle("is-gone", on);
        b.disabled = on;
        b.tabIndex = on ? -1 : 0;
      });
      $$("[data-part]", figure).forEach(el => {
        el.classList.toggle("is-lit", revealed.has(Number(el.dataset.part)));
        el.classList.toggle("is-instant", !animate);
      });
      figure.classList.toggle("is-whole", revealed.size === PARTS.length);
      $(".apa__body", figure).classList.toggle("is-instant", !animate);
      $$("[data-clue]", root).forEach((li, i) => {
        const on = revealed.has(i);
        li.classList.toggle("is-found", on);
        setText($("[data-clue-text]", li), on ? T.clues[i] : "· · ·");
      });
      form.hidden = revealed.size < PARTS.length || solved;
      $("[data-instruction]", root).hidden = revealed.size === PARTS.length;
      if (attempts >= 1) feedback.textContent = R.hints[Math.min(attempts, R.hints.length) - 1];
      revealBtn.hidden = attempts < R.hints.length + 1;
    }

    function blow(i) {
      if (revealed.has(i)) return;
      revealed.add(i);
      st.set("clouds", [...revealed]);
      ctx.audio.sfx("whoosh");
      paint(true);
      if (revealed.size === PARTS.length && !solved) {
        setTimeout(() => form.scrollIntoView({ behavior: SCROLL, block: "center" }), reducedMotion ? 0 : 700);
      }
    }

    function solve(animate) {
      solved = true;
      st.set("solved", true);
      form.hidden = true;
      figure.classList.add(animate ? "is-flying" : "is-floating");
      const box = $("[data-reveal-box]", root);
      box.hidden = false;
      box.classList.toggle("is-revealing", animate);
      if (animate) {
        ctx.audio.sfx("unlock");
        // Primero se ve despegar la constelación; después, su nombre.
        if (reducedMotion) box.scrollIntoView({ block: "center" });
        else {
          $(".apa__sky", root).scrollIntoView({ behavior: SCROLL, block: "center" });
          setTimeout(() => box.scrollIntoView({ behavior: SCROLL, block: "center" }), 3000);
        }
      }
      if (!ctx.completed) completeT = setTimeout(() => ctx.complete(), animate && !reducedMotion ? 6200 : 300);
    }

    clouds.forEach((b, i) => {
      b.addEventListener("click", () => blow(i));
      // Arrastrar también aparta la nube.
      let x0 = null;
      b.addEventListener("pointerdown", e => { x0 = [e.clientX, e.clientY]; });
      b.addEventListener("pointermove", e => {
        if (x0 && Math.hypot(e.clientX - x0[0], e.clientY - x0[1]) > 24) { x0 = null; blow(i); }
      });
      b.addEventListener("pointerup", () => { x0 = null; });
    });

    form.addEventListener("submit", e => {
      e.preventDefault();
      const ok = R.answers.some(a => normalize(a) === normalize(input.value));
      if (ok) { ctx.audio.sfx("tap"); solve(true); return; }
      attempts += 1;
      st.set("attempts", attempts);
      ctx.audio.sfx("deny");
      form.classList.remove("is-wrong"); void form.offsetWidth; form.classList.add("is-wrong");
      paint(false);
      if (attempts === 1) feedback.textContent = `${R.wrong} ${R.hints[0]}`;
    });
    revealBtn.addEventListener("click", () => {
      input.value = R.answers[0];
      feedback.textContent = R.revealed;
      setTimeout(() => solve(true), 600);
    });

    paint(false);
    if (solved) solve(false);

    return () => clearTimeout(completeT);
  },
};
