/* =============================================================
   WEB 12 · chapter-map.js
   Índice del diario: sellos de cera unidos por una enredadera.
   La enredadera crece hasta el último sello abierto; ese
   crecimiento es el indicador de progreso.
   ============================================================= */

import { createSealSVG, ensureSealDefs } from "./seal.js";

const NS = "http://www.w3.org/2000/svg";
const LEAF = "M0 0C3.5-4.5 10-4.8 14 0 10 4.8 3.5 4.5 0 0Z";

/**
 * @param {HTMLElement} root   contenedor .chapter-map
 * @param {object} opts
 * @param {Array}  opts.chapters   CONTENT.chapters
 * @param {object} opts.labels     CONTENT.journal.status
 * @param {(id:string)=>"locked"|"available"|"completed"} opts.stateOf
 * @param {(chapter:object, el:HTMLElement)=>void} opts.onOpen
 * @param {(chapter:object, el:HTMLElement)=>void} opts.onLocked
 */
export function createChapterMap(root, { chapters, labels, stateOf, onOpen, onLocked }) {
  ensureSealDefs();

  root.innerHTML = `
    <svg class="chapter-map__vine" aria-hidden="true">
      <path class="vine__track"></path>
      <path class="vine__grown"></path>
      <g class="vine__leaves"></g>
    </svg>
    <ol class="chapter-list" role="list"></ol>`;

  const list = root.querySelector(".chapter-list");
  const vine = root.querySelector(".chapter-map__vine");
  const track = vine.querySelector(".vine__track");
  const grown = vine.querySelector(".vine__grown");
  const leavesG = vine.querySelector(".vine__leaves");

  const entries = chapters.map((ch, i) => {
    const li = document.createElement("li");
    li.className = "chapter-entry";
    li.innerHTML = `
      <button class="seal" type="button"></button>
      <div class="chapter-entry__text">
        <span class="t-eyebrow">Capítulo ${ch.numeral}</span>
        <span class="chapter-entry__title"></span>
        <span class="chapter-entry__status"></span>
      </div>`;
    const seal = li.querySelector(".seal");
    seal.append(createSealSVG({ numeral: ch.numeral, icon: ch.icon, seed: i + 3 }));
    seal.addEventListener("click", () => {
      const st = stateOf(ch.id);
      if (st === "locked") onLocked?.(ch, seal);
      else onOpen?.(ch, seal);
    });
    list.append(li);
    return { ch, li, seal };
  });

  /* Actualiza estados, títulos y la enredadera. */
  /**
   * @param {{animate?:boolean, reach?:number}} opts
   *   reach: índice hasta donde dibujar la enredadera (por defecto, el real).
   *          Permite pintar primero lo último que se vio y luego crecer.
   */
  function render({ animate = true, reach } = {}) {
    for (const { ch, li, seal } of entries) {
      const st = stateOf(ch.id);
      li.dataset.state = st;
      seal.dataset.state = st;
      const title = li.querySelector(".chapter-entry__title");
      if (st === "locked") {
        // El nombre de un capítulo bloqueado no está ni en el DOM.
        title.innerHTML = `<span class="redacted" aria-hidden="true">${
          [38, 22, 30].map(w => `<i style="width:${w + (ch.numeral.length * 3)}px"></i>`).join("")
        }</span>`;
        seal.setAttribute("aria-label", `Capítulo ${ch.numeral}: ${labels.locked}`);
        seal.setAttribute("aria-disabled", "true");
      } else {
        title.textContent = ch.title;
        seal.setAttribute("aria-label", `Capítulo ${ch.numeral}, ${ch.title}: ${labels[st]}`);
        seal.removeAttribute("aria-disabled");
      }
      li.querySelector(".chapter-entry__status").textContent = labels[st];
    }
    return drawVine(animate, reach);
  }

  /* Enredadera: curva por los centros de los sellos. */
  let lastReach = -1, lastTarget = 0;
  function drawVine(animate, reachOverride) {
    const box = root.getBoundingClientRect();
    vine.setAttribute("viewBox", `0 0 ${box.width} ${box.height}`);
    const pts = entries.map(({ seal }) => {
      const r = seal.getBoundingClientRect();
      return [r.left - box.left + r.width / 2, r.top - box.top + r.height / 2];
    });
    if (!pts.length) return -1;

    const start = [pts[0][0], 0];
    const segs = [`M${start[0]} ${start[1]}`];
    const prefixes = [];          // trayecto acumulado hasta cada sello
    let prev = start;
    for (const p of pts) {
      const dy = p[1] - prev[1];
      segs.push(`C${prev[0]} ${prev[1] + dy * 0.55} ${p[0]} ${p[1] - dy * 0.55} ${p[0]} ${p[1]}`);
      prefixes.push(segs.join(""));
      prev = p;
    }
    const d = segs.join("");
    track.setAttribute("d", d);
    grown.setAttribute("d", d);

    const total = grown.getTotalLength();
    const measure = document.createElementNS(NS, "path");
    vine.append(measure);
    const nodeLen = prefixes.map(pd => { measure.setAttribute("d", pd); return measure.getTotalLength(); });
    measure.remove();

    // Hasta dónde crece: el sello disponible, o el último si todo está completo.
    const states = entries.map(e => stateOf(e.ch.id));
    let reach = states.lastIndexOf("available");
    if (reach < 0) reach = states.lastIndexOf("completed");
    if (typeof reachOverride === "number") reach = reachOverride;
    lastReach = reach;
    const target = reach < 0 ? 0 : nodeLen[reach];

    grown.style.strokeDasharray = `${total} ${total}`;
    if (!animate) {
      grown.style.transition = "none";
      grown.style.strokeDashoffset = total - target;
      grown.getBoundingClientRect();
      grown.style.transition = "";
    } else {
      if (!grown.style.strokeDashoffset) {
        grown.style.transition = "none";
        grown.style.strokeDashoffset = total;
        grown.getBoundingClientRect();          // fija el punto de partida
        grown.style.transition = "";
      }
      requestAnimationFrame(() => { grown.style.strokeDashoffset = total - target; });
    }

    const prevTarget = lastTarget;
    lastTarget = target;
    // Hojas: dos entre cada par de sellos, alternando lado.
    leavesG.innerHTML = "";
    const marks = [];
    let prevLen = 0;
    nodeLen.forEach(len => {
      marks.push(prevLen + (len - prevLen) * 0.38, prevLen + (len - prevLen) * 0.68);
      prevLen = len;
    });
    marks.forEach((at, i) => {
      const p = grown.getPointAtLength(at);
      const q = grown.getPointAtLength(Math.min(total, at + 1));
      const tangent = Math.atan2(q.y - p.y, q.x - p.x) * 180 / Math.PI;
      const side = i % 2 ? 1 : -1;
      const g = document.createElementNS(NS, "g");
      g.setAttribute("transform", `translate(${p.x} ${p.y}) rotate(${tangent + side * 55})`);
      const leaf = document.createElementNS(NS, "path");
      leaf.setAttribute("class", "vine__leaf");
      leaf.setAttribute("d", LEAF);
      g.append(leaf);
      leavesG.append(g);
      if (at <= target) {
        const already = at <= prevTarget;      // ya estaba crecida: sin animar
        const delay = animate ? 300 + (at / Math.max(target, 1)) * 2000 : 0;
        leaf.style.transitionDelay = `${delay}ms`;
        if (animate && !already) requestAnimationFrame(() => leaf.classList.add("is-grown"));
        else { leaf.style.transition = "none"; leaf.classList.add("is-grown"); }
      }
    });
    return reach;
  }

  let resizeT;
  const onResize = () => { clearTimeout(resizeT); resizeT = setTimeout(() => drawVine(false, lastReach), 120); };
  window.addEventListener("resize", onResize);

  return {
    render,
    entries,
    destroy: () => window.removeEventListener("resize", onResize),
  };
}
