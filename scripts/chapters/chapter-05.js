/* =============================================================
   WEB 12 · Capítulo V · El significado del 12

   Hojas sueltas de un calendario sobre la mesa, cada una con un número.
   Hay que unir dos que juntas sumen 12; al acertar, un hilo dorado las
   ata y aparece la operación con su significado. Las tres sumas del
   brief (3 + 9, 6 + 6, 4 + 8) y unas hojas que no forman pareja.
   Con las tres, las seis hojas se colocan en un círculo, cada pareja
   enfrentada, y sus hilos se cruzan en un gran 12: por qué WEB 12.

   Significados y explicación final: CONTENT.ch5 (editables).
   Memoria (ctx.state): found [3].
   ============================================================= */

import { html, $, $$, setText } from "../ui/dom.js";
import { fill } from "../data/content.js";
import { reducedMotion } from "../ui/feedback.js";

const NS = "http://www.w3.org/2000/svg";
// Cabecera de cada hoja (se recicla): violeta = ella, verde = él, dorado.
const TONES = ["her", "him", "gold"];

/** Mezcla determinista: el mismo orden en cada visita. */
function shuffle(list, seed = 12) {
  const a = [...list];
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}

export default {
  mount(stage, ctx) {
    const T = ctx.content.ch5;
    const P = T.pairs;
    const st = ctx.state;
    const all = ctx.completed;
    const found = all ? P.map(() => true) : P.map((_, i) => !!st.get("found", [])[i]);
    const timers = [];
    const later = (fn, ms) => timers.push(setTimeout(fn, reducedMotion ? 0 : ms));

    // Hojas: dos por pareja (con a qué pareja pertenecen) + señuelos.
    const tiles = shuffle([
      ...P.flatMap((p, i) => [{ n: p.a, pair: i }, { n: p.b, pair: i }]),
      ...T.decoys.map(n => ({ n, pair: -1 })),
    ]).map((t, k) => ({ ...t, id: k, rot: [-6, 4, -2, 7, -4, 3, 5, -7][k % 8] }));

    stage.append(html(`
      <div class="twelve">
        <p class="t-lead twelve__intro" data-intro></p>
        <p class="t-small t-muted" data-instruction></p>
        <div class="twelve__board" data-board>
          <svg class="twelve__threads" aria-hidden="true" data-threads></svg>
          ${tiles.map((t, k) => `
            <button type="button" class="leaf leaf--${TONES[k % 3]}" data-tile="${k}" aria-pressed="false" style="--rot:${t.rot}deg">
              <span class="leaf__rings" aria-hidden="true"></span>
              <span class="leaf__num">${t.n}</span>
            </button>`).join("")}
        </div>
        <p class="t-small twelve__status" data-status aria-live="polite"></p>
        <ol class="twelve__found" data-found></ol>

        <section class="twelve__finale" data-finale hidden>
          <svg class="twelve__dial" viewBox="0 0 320 320" role="img" data-dial></svg>
          <span class="t-eyebrow t-gold" data-why-eyebrow></span>
          <div class="twelve__why" data-why></div>
        </section>
      </div>`));

    const root = $(".twelve", stage);
    const q = s => $(s, root);
    const board = q("[data-board]"), threads = q("[data-threads]");
    const btns = $$("[data-tile]", root);
    let picked = -1;

    setText(q("[data-intro]"), T.intro);
    setText(q("[data-instruction]"), T.instruction);
    setText(q("[data-why-eyebrow]"), T.whyEyebrow);
    // El porqué admite un párrafo o una lista de párrafos.
    for (const para of [].concat(T.why ?? [])) {
      const p = document.createElement("p");
      setText(p, para);
      q("[data-why]").append(p);
    }
    btns.forEach((b, k) => b.setAttribute("aria-label", `${fill(T.tileLabel, { n: k + 1 })}: ${tiles[k].n}`));

    /* ---- Operaciones descubiertas ---- */
    const list = q("[data-found]");
    function addEquation(i, animate) {
      const p = P[i];
      const li = html(`<li class="eq${animate ? " is-arriving" : ""}" data-eq="${i}">
        <p class="eq__sum"><span>${p.a}</span><i>+</i><span>${p.b}</span><i>=</i><b>12</b></p>
        <span class="t-eyebrow t-gold eq__label" data-label></span>
        <p class="eq__meaning" data-meaning></p>
      </li>`).firstElementChild;
      setText($("[data-label]", li), p.label);
      setText($("[data-meaning]", li), p.meaning);
      // En orden de las parejas, no de descubrimiento
      const after = $$("[data-eq]", list).find(el => +el.dataset.eq > i);
      list.insertBefore(li, after || null);
    }

    /* ---- Hilos dorados entre las parejas encontradas ---- */
    function drawThreads(animateIndex = -1) {
      const box = board.getBoundingClientRect();
      threads.setAttribute("viewBox", `0 0 ${box.width} ${box.height}`);
      threads.replaceChildren();
      P.forEach((_, i) => {
        if (!found[i]) return;
        const [a, b] = tiles.filter(t => t.pair === i).map(t => btns[t.id].getBoundingClientRect());
        const pa = [a.left + a.width / 2 - box.left, a.top + a.height / 2 - box.top];
        const pb = [b.left + b.width / 2 - box.left, b.top + b.height / 2 - box.top];
        // El hilo se curva hacia un lado (perpendicular al tramo), como si colgara
        const dx = pb[0] - pa[0], dy = pb[1] - pa[1], len = Math.hypot(dx, dy) || 1;
        let nx = -dy / len, ny = dx / len;
        if (ny < 0 || (ny === 0 && nx < 0)) { nx = -nx; ny = -ny; }
        const sag = Math.min(34, 12 + len * 0.12);
        const mid = [(pa[0] + pb[0]) / 2 + nx * sag, (pa[1] + pb[1]) / 2 + ny * sag];
        const path = document.createElementNS(NS, "path");
        path.setAttribute("d", `M${pa} Q${mid} ${pb}`);
        path.setAttribute("pathLength", "1");
        if (i === animateIndex) path.classList.add("is-drawing");
        threads.append(path);
      });
    }

    function paint() {
      btns.forEach((b, k) => {
        const t = tiles[k];
        const done = t.pair >= 0 && found[t.pair];
        b.classList.toggle("is-found", done);
        b.disabled = done;
        b.classList.toggle("is-picked", k === picked);
        b.setAttribute("aria-pressed", String(k === picked));
      });
      const n = found.filter(Boolean).length;
      setText(q("[data-status]"), fill(T.progress, { n, total: P.length }));
      q("[data-instruction]").hidden = n === P.length;
    }

    /* ---- Elegir hojas ---- */
    function choose(k) {
      if (picked === -1) { picked = k; ctx.audio.sfx("tap"); paint(); return; }
      if (picked === k) { picked = -1; paint(); return; }
      const a = tiles[picked], b = tiles[k];
      const first = picked;
      picked = -1;
      // Cualquier pareja de hojas que sume 12 y pertenezca a una suma pendiente
      const i = a.n + b.n === 12
        ? P.findIndex((p, j) => !found[j] && ((p.a === a.n && p.b === b.n) || (p.a === b.n && p.b === a.n)))
        : -1;
      if (i < 0) {
        ctx.audio.sfx("deny");
        ctx.toast(T.wrong);
        [btns[first], btns[k]].forEach(el => {
          el.classList.remove("is-wrong"); void el.offsetWidth; el.classList.add("is-wrong");
        });
        paint();
        return;
      }
      // Reasigna las hojas a esa pareja (con dos 6, cualquiera de las dos vale)
      const own = tiles.filter(t => t.pair === i && t !== a && t !== b);
      const swap = [a, b].filter(t => t.pair !== i);
      swap.forEach((t, z) => { const o = own[z]; [t.pair, o.pair] = [o.pair, t.pair]; });
      found[i] = true;
      st.set("found", found);
      ctx.audio.sfx("seal");
      paint();
      drawThreads(i);
      addEquation(i, true);
      if (found.every(Boolean)) later(() => finale(true), 1600);
    }
    btns.forEach((b, k) => b.addEventListener("click", () => choose(k)));

    /* ---- Composición final: el 12 ---- */
    function buildDial() {
      const svg = q("[data-dial]");
      svg.setAttribute("aria-label", T.compositionLabel);
      const c = 160, R = 118;
      let marks = "", chords = "";
      P.forEach((p, i) => {
        const ang = ((180 + i * 60) * Math.PI) / 180;
        const A = [c + Math.cos(ang) * R, c + Math.sin(ang) * R];
        const B = [c - Math.cos(ang) * R, c - Math.sin(ang) * R];
        chords += `<line class="dial__chord" pathLength="1" x1="${A[0]}" y1="${A[1]}" x2="${B[0]}" y2="${B[1]}" style="--i:${i}"/>`;
        [[A, p.a], [B, p.b]].forEach(([pt, n], s) => {
          marks += `<g class="dial__mark" style="--i:${i}">
            <circle cx="${pt[0]}" cy="${pt[1]}" r="19"/>
            <text x="${pt[0]}" y="${pt[1]}" dy=".35em">${n}</text></g>`;
        });
      });
      svg.innerHTML = `
        <circle class="dial__ring" cx="${c}" cy="${c}" r="${R}" pathLength="1"/>
        ${chords}
        <circle class="dial__core" cx="${c}" cy="${c}" r="52"/>
        ${marks}
        <text class="dial__twelve" x="${c}" y="${c}" dy=".34em">12</text>`;
    }

    function finale(animate) {
      const f = q("[data-finale]");
      if (!f.hidden) return;
      buildDial();
      f.hidden = false;
      f.classList.toggle("is-revealing", animate);
      root.classList.add("is-complete");
      if (animate) {
        ctx.audio.sfx("unlock");
        setTimeout(() => f.scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth", block: "center" }), 150);
        later(() => ctx.complete(), 4200);
      } else if (!ctx.completed) ctx.complete();
    }

    /* ---- Estado inicial ---- */
    P.forEach((_, i) => { if (found[i]) addEquation(i, false); });
    paint();
    const ro = new ResizeObserver(() => drawThreads());
    ro.observe(board);
    if (found.every(Boolean)) finale(false);

    return () => { timers.forEach(clearTimeout); ro.disconnect(); };
  },
};
