/* =============================================================
   WEB 12 · Tallos, hojas, atado y luz inicial (Canvas 2D)
   Geometría 2D de python/flowers/stem.py (una planta o un ramo).

   Ramo: la luz aparece en el atado y cada tallo crece desde ahí, hacia
   su flor y hacia su extremo cortado. Planta suelta: crece desde la base.
   ============================================================= */

import { ease, clamp } from "./lily-renderer.js";

const GREENS = ["#183D32", "#287A58", "#83B99A"];
const GOLD = [198, 168, 107];
const rgbaHex = (h, a) => {
  const [r, g, b] = [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  return `rgba(${r},${g},${b},${a.toFixed(3)})`;
};

export function createPlantModel(data) {
  const s = 1 / data.scale;
  const toF = a => Float32Array.from(a, v => v * s);
  const stems = data.stems.map((st, si) => {
    const lines = st.lines.map(toF);
    const n = st.pts;
    const tieS = st.tieS ?? 0;
    return {
      lines, pts: n, top: st.top, topAngle: st.topAngle, tieS,
      tieI: tieS * (n - 1),
      // retraso por línea: las centrales primero
      delay: st.offsets.map((o, i) => Math.abs(o) * 0.10 + (((i + si) * 0.37) % 1) * 0.06),
    };
  });
  const leaves = data.leaves.map(l => ({
    stem: l.stem ?? 0, attach: l.attach, side: l.side, pts: l.pts, v: l.v,
    lines: l.lines.map(toF),
    base: [l.lines[0][0] * s, l.lines[0][1] * s],
  }));
  const tie = data.tie ? [...data.tie] : null;
  // Ancho del haz en el atado (para las vueltas de hilo).
  let tieHalf = 0;
  if (tie) {
    for (const st of stems) for (const line of st.lines) {
      const i = Math.round(st.tieI);
      tieHalf = Math.max(tieHalf, Math.abs(line[i * 2] - tie[0]));
    }
  }
  return { stems, leaves, tie, tieHalf, pivotY: tie ? tie[1] : 0,
           bounds: data.bounds, flowers: data.flowers };
}

/** Punto del tallo en el índice fraccional x de su línea central. */
function linePoint(line, n, x) {
  x = clamp(x, 0, n - 1);
  const i = Math.min(n - 2, Math.floor(x)), f = x - i;
  return [line[i * 2] + (line[i * 2 + 2] - line[i * 2]) * f,
          line[i * 2 + 1] + (line[i * 2 + 3] - line[i * 2 + 1]) * f];
}

/** Añade al trazo actual el tramo [a, b] (índices fraccionales) de una polilínea. */
function traceRange(ctx, line, n, a, b, X, Y) {
  if (b - a < 1e-3) return;
  let [x, y] = linePoint(line, n, a);
  ctx.moveTo(X(x, y), Y(y));
  for (let i = Math.floor(a) + 1; i < b; i++) ctx.lineTo(X(line[i * 2], line[i * 2 + 1]), Y(line[i * 2 + 1]));
  [x, y] = linePoint(line, n, b);
  ctx.lineTo(X(x, y), Y(y));
}

/**
 * @param {CanvasRenderingContext2D} ctx
 * @param {object} m  createPlantModel()
 * @param {object} p  ox, oy (px del origen), S (px por unidad), time,
 *                    seed 0–1, stems [0–1 por tallo], leaves [0–1 por hoja],
 *                    sway [desplazamiento en la punta por tallo], tie 0–1, alpha
 * @returns {{tops:[number,number][]}} puntas de los tallos en px
 */
export function drawPlant(ctx, m, p) {
  const { ox, oy, S } = p;
  const A = p.alpha ?? 1;
  const lw = Math.max(0.6, S / 420);
  const sways = p.sway || [];
  // Balanceo: desplazamiento horizontal que crece por encima del pivote.
  const mapper = si => {
    const st = m.stems[si];
    const h = (st.top[1] - m.pivotY) || 1;
    const sw = sways[si] || 0;
    return [
      (x, y) => { const k = Math.max(0, (y - m.pivotY) / h); return ox + (x + sw * k * k) * S; },
      y => oy - y * S,
    ];
  };

  ctx.save();
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  // Luz inicial (en el atado o en la base)
  if (p.seed > 0) {
    const [sx, sy] = m.tie || [0, 0];
    const px = ox + sx * S, py = oy - sy * S;
    const growth = Math.max(0, ...(p.stems || [0]));
    const r = S * (0.05 + 0.03 * Math.sin(p.time * 3.2)) * p.seed;
    const g = ctx.createRadialGradient(px, py, 0, px, py, r * 3);
    const warm = clamp(1 - growth * 1.5);
    g.addColorStop(0, `rgba(${198 - 67 * (1 - warm) | 0},${168 + 17 * (1 - warm) | 0},${107 + 47 * (1 - warm) | 0},${0.9 * p.seed * A})`);
    g.addColorStop(0.25, `rgba(198,168,107,${0.25 * p.seed * A})`);
    g.addColorStop(1, "rgba(198,168,107,0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(px, py, r * 3, 0, Math.PI * 2);
    ctx.fill();
  }

  // Hojas (detrás de los tallos)
  m.leaves.forEach((leaf, li) => {
    const g = ease(p.leaves?.[li] ?? 0);
    if (g <= 0) return;
    const [X, Y] = mapper(leaf.stem);
    const [bx, by] = leaf.base;
    const unfurl = 0.25 + 0.75 * g;                  // la hoja se despliega desde su base
    const n = leaf.pts;
    const P = (arr, i) => {
      const y = by + (arr[i * 2 + 1] - by) * unfurl;
      return [X(bx + (arr[i * 2] - bx) * unfurl, y), Y(y)];
    };
    const first = leaf.lines[0], last = leaf.lines[leaf.lines.length - 1];
    ctx.beginPath();
    for (let i = 0; i < n; i++) { const [x, y] = P(first, i); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
    for (let i = n - 1; i >= 0; i--) { const [x, y] = P(last, i); ctx.lineTo(x, y); }
    ctx.closePath();
    ctx.fillStyle = rgbaHex("#183D32", 0.38 * g * A);
    ctx.fill();
    leaf.lines.forEach((line, k) => {
      const mid = Math.abs(leaf.v[k]) < 0.01;
      const gk = mid ? clamp(g * 1.4) : clamp((g - 0.2) / 0.8);
      if (gk <= 0) return;
      ctx.strokeStyle = rgbaHex(mid ? GREENS[2] : GREENS[k % 2 ? 1 : 0], (mid ? 0.75 : 0.6) * A);
      ctx.lineWidth = lw * (mid ? 1.1 : 0.8);
      ctx.beginPath();
      const m2 = Math.max(1, gk * (n - 1));
      for (let i = 0; i <= Math.floor(m2); i++) { const [x, y] = P(line, i); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
      ctx.stroke();
    });
  });

  // Tallos: haz de líneas que crece desde el atado (o la base)
  const tops = [];
  m.stems.forEach((st, si) => {
    const [X, Y] = mapper(si);
    const grow = p.stems?.[si] ?? 0;
    const n = st.pts, last = n - 1, t0 = st.tieI;
    if (grow > 0) {
      GREENS.forEach((col, ci) => {
        ctx.strokeStyle = rgbaHex(col, (ci === 2 ? 0.55 : 0.8) * A);
        ctx.lineWidth = lw * (ci === 2 ? 0.8 : 1.05);
        ctx.beginPath();
        st.lines.forEach((line, k) => {
          if (k % 3 !== ci) return;
          const g = clamp((grow - st.delay[k]) / (1 - 0.16));
          if (g <= 0) return;
          traceRange(ctx, line, n, t0, t0 + g * (last - t0), X, Y);           // hacia la flor
          if (t0 > 0) traceRange(ctx, line, n, t0 - clamp(g * 1.6) * t0, t0, X, Y); // hacia el corte
        });
        ctx.stroke();
      });
    }
    const mid = st.lines[st.lines.length >> 1];
    const [tx, ty] = linePoint(mid, n, last);
    tops.push([X(tx, ty), Y(ty)]);
  });

  // Atado: vueltas de hilo dorado y dos cabos
  if (m.tie && p.tie > 0) {
    const [cx, cy] = m.tie;
    const k = ease(p.tie);
    const w = (m.tieHalf + 0.035) * S, x0 = ox + cx * S, y0 = oy - cy * S;
    ctx.lineWidth = lw * 1.1;
    const wraps = 4;
    for (let i = 0; i < wraps; i++) {
      const g = clamp(k * wraps - i);
      if (g <= 0) break;
      const y = y0 + (i - (wraps - 1) / 2) * S * 0.026;
      ctx.strokeStyle = `rgba(${GOLD},${(0.55 + 0.3 * (i % 2)) * A})`;
      ctx.beginPath();
      ctx.moveTo(x0 - w, y - S * 0.008);
      ctx.quadraticCurveTo(x0, y + S * 0.016, x0 - w + 2 * w * g, y - S * 0.008 + S * 0.014 * g);
      ctx.stroke();
    }
    const tail = clamp((k - 0.7) / 0.3);
    if (tail > 0) {
      ctx.strokeStyle = `rgba(${GOLD},${0.7 * A})`;
      for (const [dx, len] of [[0.6, 0.30], [0.9, 0.22]]) {
        const sx = x0 + w * dx * 0.5, sy = y0 + S * 0.03;
        ctx.beginPath();
        ctx.moveTo(sx, sy);
        ctx.quadraticCurveTo(sx + S * 0.10 * dx, sy + S * len * 0.5 * tail, sx + S * 0.04 * dx, sy + S * len * tail);
        ctx.stroke();
      }
    }
  }
  ctx.restore();
  return { tops };
}
