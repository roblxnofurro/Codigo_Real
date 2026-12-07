/* =============================================================
   WEB 12 · seal.js
   Sello de cera en SVG. El borde se genera con ruido para que
   cada sello tenga una silueta propia, como la cera real.
   ============================================================= */

const NS = "http://www.w3.org/2000/svg";

/* Grabados (24×24, trazo). Originales, dibujados para este proyecto. */
export const ICONS = {
  flower:
    "M12 21v-8 M12 13c-2.6-2.4-2.8-6.4 0-9.5 2.8 3.1 2.6 7.1 0 9.5z " +
    "M12 13c-3.4.2-6.4-2-7.4-5.6 3.6-.6 6.6 1.6 7.4 5.6z " +
    "M12 13c3.4.2 6.4-2 7.4-5.6-3.6-.6-6.6 1.6-7.4 5.6z M12 18c-1.8-1.3-3.8-1.3-5.2 0 1.6 1.2 3.4 1.2 5.2 0z",
  cloud:
    "M6.5 16.5h10a3.6 3.6 0 0 0 .4-7.2 5 5 0 0 0-9.5-1.3A3.3 3.3 0 0 0 6.5 16.5z M4 20h7 M14 20h3",
  ticket:
    "M4 6.5h16v3.5a2 2 0 0 0 0 4v3.5H4V14a2 2 0 0 0 0-4z M14.5 7v1.5 M14.5 11v2 M14.5 15.5V17",
  card:
    "M7.5 3.5h9a1 1 0 0 1 1 1v15a1 1 0 0 1-1 1h-9a1 1 0 0 1-1-1v-15a1 1 0 0 1 1-1z " +
    "M10.3 10a1.8 1.8 0 1 1 2.4 1.7c-.5.2-.7.6-.7 1.1v.6 M12 16.2v.1",
  twelve:
    "M6.5 7.5 9 6v12 M13 9a2.6 2.6 0 0 1 5.2 0c0 2.4-5.2 5.4-5.2 9h5.4",
  pin:
    "M12 21s-6-5.4-6-10.2a6 6 0 0 1 12 0C18 15.6 12 21 12 21z M12 12.6a1.8 1.8 0 1 0 0-3.6 1.8 1.8 0 0 0 0 3.6z",
  letter:
    "M3.5 6.5h17v11h-17z M3.5 6.5l8.5 6.5 8.5-6.5",
};

/* Pseudoaleatorio determinista: el mismo capítulo, el mismo sello. */
function seeded(seed) {
  let s = seed * 9301 + 49297;
  return () => ((s = (s * 9301 + 49297) % 233280) / 233280);
}

function waxPath(seed, r = 45, cx = 50, cy = 50) {
  const rand = seeded(seed);
  const lobes = 9 + Math.floor(rand() * 4);
  const phase = rand() * Math.PI * 2;
  const pts = [];
  const N = 72;
  for (let i = 0; i < N; i++) {
    const a = (i / N) * Math.PI * 2;
    const rr = r
      + Math.sin(a * lobes + phase) * 1.6
      + Math.sin(a * 3 + phase * 2) * 1.2
      + (rand() - 0.5) * 0.9;
    pts.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr]);
  }
  return "M" + pts.map(p => p.map(n => n.toFixed(2)).join(" ")).join("L") + "Z";
}

/**
 * Crea un sello.
 * @param {{numeral:string, icon:string, seed:number, label:string}} opts
 * @returns {SVGSVGElement}
 */
export function createSealSVG({ numeral, icon, seed }) {
  const svg = document.createElementNS(NS, "svg");
  svg.setAttribute("viewBox", "0 0 100 100");
  svg.setAttribute("aria-hidden", "true");
  svg.innerHTML = `
    <circle class="seal__ring" cx="50" cy="50" r="49"></circle>
    <path class="seal__wax" d="${waxPath(seed)}"></path>
    <circle class="seal__rim" cx="50" cy="50" r="34"></circle>
    <text class="seal__mark t-numeral" x="50" y="50" text-anchor="middle"
          dominant-baseline="central" font-size="${numeral.length > 2 ? 17 : 21}">${numeral}</text>
    <path class="seal__icon" d="${ICONS[icon] ?? ""}" transform="translate(32 32) scale(1.5)"></path>`;
  return svg;
}

/* Definiciones compartidas (gradientes de cera y relieve). Se inyectan una vez. */
export function ensureSealDefs() {
  if (document.getElementById("seal-defs")) return;
  const defs = document.createElementNS(NS, "svg");
  defs.id = "seal-defs";
  defs.setAttribute("width", "0");
  defs.setAttribute("height", "0");
  defs.setAttribute("aria-hidden", "true");
  defs.style.position = "absolute";
  defs.innerHTML = `
    <defs>
      <radialGradient id="wax-locked" cx="38%" cy="32%" r="75%">
        <stop offset="0" stop-color="#232826"/>
        <stop offset="1" stop-color="#121514"/>
      </radialGradient>
      <radialGradient id="wax-available" cx="38%" cy="32%" r="75%">
        <stop offset="0" stop-color="#2a2433"/>
        <stop offset="1" stop-color="#141117"/>
      </radialGradient>
      <radialGradient id="wax-completed" cx="36%" cy="30%" r="78%">
        <stop offset="0" stop-color="#9474C0"/>
        <stop offset="0.45" stop-color="#7651A5"/>
        <stop offset="1" stop-color="#352344"/>
      </radialGradient>
      <filter id="wax-relief" x="-10%" y="-10%" width="120%" height="120%">
        <feGaussianBlur in="SourceAlpha" stdDeviation="1.6" result="b"/>
        <feSpecularLighting in="b" surfaceScale="3" specularConstant="0.55"
                            specularExponent="18" lighting-color="#e9dcf7" result="s">
          <fePointLight x="20" y="10" z="60"/>
        </feSpecularLighting>
        <feComposite in="s" in2="SourceAlpha" operator="in" result="s2"/>
        <feComposite in="SourceGraphic" in2="s2" operator="arithmetic" k1="0" k2="1" k3="0.6" k4="0"/>
      </filter>
    </defs>`;
  document.body.prepend(defs);
}
