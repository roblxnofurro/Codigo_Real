/* =============================================================
   WEB 12 · Renderizador del lirio (Canvas 2D)

   Recibe la geometría generada por python/flowers/build.py
   (5 fotogramas clave de apertura) y, en cada fotograma:
     1. interpola la apertura de cada tépalo,
     2. proyecta 3D → 2D con la rotación de esa flor,
     3. ordena por profundidad,
     4. dibuja por lotes de color: cuerpo, líneas, motas, filamentos.

   No calcula geometría: solo interpola y pinta.
   ============================================================= */

const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const ease = x => { x = clamp(x); return x * x * (3 - 2 * x); };

/* ---- Color ---------------------------------------------------- */
const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const RAMP_CENTER = [[0.00, hex("#6E8F79")], [0.22, hex("#C9B2E4")], [1.00, hex("#E4D6F3")]];
const RAMP_EDGE   = [[0.00, hex("#3B2550")], [0.30, hex("#7651A5")], [0.80, hex("#9E7CC9")], [1.00, hex("#C7AEE2")]];
const BUD_GREEN   = hex("#7FA88A");
const BACK_TINT   = hex("#5E4A72");

function ramp(stops, t) {
  for (let i = 0; i < stops.length - 1; i++) {
    const [t0, c0] = stops[i], [t1, c1] = stops[i + 1];
    if (t <= t1) {
      const k = (t - t0) / (t1 - t0 || 1);
      return [0, 1, 2].map(j => c0[j] + (c1[j] - c0[j]) * k);
    }
  }
  return stops[stops.length - 1][1];
}
const mix = (a, b, k) => [0, 1, 2].map(i => a[i] + (b[i] - a[i]) * k);
const rgba = (c, a) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a.toFixed(3)})`;

const T_BINS = 7, S_BINS = 3;

/* ---- Carga y preparación ---------------------------------------- */
let cache = null;
export function loadLily(url) {
  cache ??= fetch(url).then(r => {
    if (!r.ok) throw new Error(`No se pudo cargar ${url}`);
    return r.json();
  });
  return cache;
}

/**
 * Convierte el JSON en búferes listos para interpolar.
 * @param {object} data
 * @param {{density?: number}} opts  density 1 = completo, 0.5 = ligero
 */
export function createLilyModel(data, { density = 1 } = {}) {
  const s = 1 / data.scale;
  const toF = a => Float32Array.from(a, v => v * s);
  const stride = density < 0.75 ? 2 : 1;

  const tepals = data.tepals.map(tp => {
    const L = tp.fillLines, P = tp.fillPts;
    const keepLine = [...Array(L).keys()].filter(i => i % stride === 0 || i === L - 1);
    // Reempaqueta solo las líneas conservadas.
    const fill = tp.fill.map(kf => {
      const out = new Float32Array(keepLine.length * P * 3);
      keepLine.forEach((li, n) => out.set(kf.slice(li * P * 3, (li + 1) * P * 3).map(v => v * s), n * P * 3));
      return out;
    });
    const fillU = keepLine.map(i => tp.fillU[i]);
    const nH = tp.hairT.length, keepH = [...Array(nH).keys()].filter(i => i % stride === 0);
    const hairs = tp.hairs.map(kf => {
      const out = new Float32Array(keepH.length * 6);
      keepH.forEach((h, n) => { for (let j = 0; j < 6; j++) out[n * 6 + j] = kf[h * 6 + j] * s; });
      return out;
    });
    const nS = tp.speckT.length, keepS = [...Array(nS).keys()].filter(i => i % stride === 0);
    const speckles = tp.speckles.map(kf => {
      const out = new Float32Array(keepS.length * 3);
      keepS.forEach((h, n) => { for (let j = 0; j < 3; j++) out[n * 3 + j] = kf[h * 3 + j] * s; });
      return out;
    });

    // Cubo de color de cada segmento (estático: depende de t y u).
    const lines = keepLine.length;
    const buckets = Array.from({ length: T_BINS * S_BINS }, () => []);
    for (let l = 0; l < lines; l++) {
      const stripe = Math.exp(-((fillU[l] / 0.15) ** 2));
      const sb = Math.min(S_BINS - 1, Math.floor(stripe * S_BINS));
      for (let j = 0; j < P - 1; j++) {
        const tb = Math.min(T_BINS - 1, Math.floor(((tp.fillT[j] + tp.fillT[j + 1]) / 2) * T_BINS));
        buckets[tb * S_BINS + sb].push(l * P + j);
      }
    }

    return {
      kind: tp.kind,
      lines, pts: P, fill, fillU, buckets,
      hairs, hairT: keepH.map(i => tp.hairT[i]),
      speckles, speckT: keepS.map(i => tp.speckT[i]), speckS: keepS.map(i => tp.speckS[i]),
      speckPale: keepS.map(i => tp.speckPale[i]),
      speckRank: keepS.map((_, n) => ((n * 0.61803) % 1)),          // orden de llegada
      // Búferes de trabajo
      w3: new Float32Array(lines * P * 3), p2: new Float32Array(lines * P * 2),
      h3: new Float32Array(keepH.length * 6), h2: new Float32Array(keepH.length * 4),
      s3: new Float32Array(keepS.length * 3), s2: new Float32Array(keepS.length * 2),
      z: 0,
    };
  });

  const stamens = data.stamens.map(st => ({
    fil: st.fil.map(toF), anther: st.anther.map(toF),
    f3: new Float32Array(st.fil[0].length), f2: new Float32Array(st.fil[0].length / 3 * 2),
    a3: new Float32Array(st.anther[0].length), a2: new Float32Array(st.anther[0].length / 3 * 2),
  }));
  const pistil = {
    style: data.pistil.style.map(toF), stigma: data.pistil.stigma.map(toF),
    f3: new Float32Array(data.pistil.style[0].length), f2: new Float32Array(data.pistil.style[0].length / 3 * 2),
    a3: new Float32Array(data.pistil.stigma[0].length), a2: new Float32Array(data.pistil.stigma[0].length / 3 * 2),
  };
  return { tepals, stamens, pistil, nKF: data.keyframes.length };
}

/* ---- Interpolación y proyección --------------------------------- */
function lerpKF(frames, o, out, nKF) {
  const x = clamp(o) * (nKF - 1);
  const i = Math.min(nKF - 2, Math.floor(x)), f = x - i;
  const A = frames[i], B = frames[i + 1];
  for (let k = 0; k < out.length; k++) out[k] = A[k] + (B[k] - A[k]) * f;
}

function rotation(tilt, yaw, roll) {
  const [t, y, r] = [tilt, yaw, roll].map(d => d * Math.PI / 180);
  const cr = Math.cos(r), sr = Math.sin(r), ct = Math.cos(t), st = Math.sin(t), cy = Math.cos(y), sy = Math.sin(y);
  // R = Ry · Rx · Rz
  const Rz = [cr, -sr, 0, sr, cr, 0, 0, 0, 1];
  const Rx = [1, 0, 0, 0, ct, -st, 0, st, ct];
  const Ry = [cy, 0, sy, 0, 1, 0, -sy, 0, cy];
  const mul = (A, B) => {
    const C = new Array(9).fill(0);
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) for (let k = 0; k < 3; k++) C[i * 3 + j] += A[i * 3 + k] * B[k * 3 + j];
    return C;
  };
  return mul(Ry, mul(Rx, Rz));
}

/** Proyecta src (xyz) en dst (xy); devuelve la z media. */
function project(src, dst, R, cx, cy, size) {
  let zs = 0;
  const n = src.length / 3;
  for (let i = 0; i < n; i++) {
    const x = src[i * 3], y = src[i * 3 + 1], z = src[i * 3 + 2];
    const vx = R[0] * x + R[1] * y + R[2] * z;
    const vy = R[3] * x + R[4] * y + R[5] * z;
    const vz = R[6] * x + R[7] * y + R[8] * z;
    const f = 4 / (4 - vz);
    dst[i * 2] = cx + vx * size * f;
    dst[i * 2 + 1] = cy - vy * size * f;
    zs += vz;
  }
  return zs / n;
}

/* ---- Dibujo ------------------------------------------------------- */
/**
 * @param {CanvasRenderingContext2D} ctx
 * @param {object} model   createLilyModel()
 * @param {object} p
 *   cx, cy, size       posición y tamaño en px CSS
 *   tilt, yaw, roll    orientación (grados)
 *   openness 0–1       apertura (los tépalos internos van algo detrás)
 *   green 0–1          tinte verde de capullo
 *   stamens 0–1        crecimiento de estambres
 *   specks 0–1         llegada de las motas
 *   hairs 0–1          crecimiento de filamentos del borde
 *   alpha 0–1          opacidad global
 */
export function drawLily(ctx, model, p) {
  const R = rotation(p.tilt, p.yaw, p.roll);
  const { cx, cy, size } = p;
  const lw = Math.max(0.55, size / 300);
  const A = p.alpha ?? 1;
  const nKF = model.nKF;

  // 1. Interpolar y proyectar tépalos
  for (const tp of model.tepals) {
    const o = tp.kind === "outer" ? p.openness : clamp((p.openness - 0.1) / 0.9);
    tp.o = o;
    lerpKF(tp.fill, o, tp.w3, nKF);
    tp.z = project(tp.w3, tp.p2, R, cx, cy, size);
    if (p.hairs > 0) { lerpKF(tp.hairs, o, tp.h3, nKF); project(tp.h3, tp.h2, R, cx, cy, size); }
    if (p.specks > 0) { lerpKF(tp.speckles, o, tp.s3, nKF); project(tp.s3, tp.s2, R, cx, cy, size); }
  }

  // Estambres
  let stamZ = -Infinity;
  if (p.stamens > 0) {
    let zs = 0;
    for (const st of [...model.stamens, model.pistil]) {
      lerpKF(st.fil ?? st.style, p.openness, st.f3, nKF);
      lerpKF(st.anther ?? st.stigma, p.openness, st.a3, nKF);
      zs += project(st.f3, st.f2, R, cx, cy, size);
      project(st.a3, st.a2, R, cx, cy, size);
    }
    stamZ = zs / (model.stamens.length + 1);
  }

  // 2. Orden por profundidad
  const items = model.tepals.map(tp => ({ z: tp.z, tp }));
  if (p.stamens > 0) items.push({ z: stamZ + 0.05, stam: true });
  items.sort((a, b) => a.z - b.z);

  ctx.save();
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  for (const it of items) {
    if (it.stam) drawStamens(ctx, model, p, lw, A);
    else drawTepal(ctx, it.tp, p, lw, A);
  }
  ctx.restore();
}

function signedArea(p2, lines, P) {
  // Contorno: primera línea (u=-1) de base a punta, última de punta a base.
  let a = 0;
  const pts = [];
  for (let j = 0; j < P; j++) pts.push(0 * P + j);
  for (let j = P - 1; j >= 0; j--) pts.push((lines - 1) * P + j);
  for (let i = 0; i < pts.length; i++) {
    const k1 = pts[i] * 2, k2 = pts[(i + 1) % pts.length] * 2;
    a += p2[k1] * p2[k2 + 1] - p2[k2] * p2[k1 + 1];
  }
  return a / 2;
}

function drawTepal(ctx, tp, p, lw, A) {
  const { p2, lines, pts: P } = tp;
  const back = signedArea(p2, lines, P) < 0;        // vemos el envés
  const green = clamp(p.green);

  // Cuerpo: velo de color bajo las líneas (da saturación y profundidad).
  const b = 0, tip = (lines >> 1) * P + (P - 1);
  const grad = ctx.createLinearGradient(p2[b * 2], p2[b * 2 + 1], p2[tip * 2], p2[tip * 2 + 1]);
  const cBase = mix(hex("#2A1838"), BUD_GREEN, green * 0.8);
  const cMid  = mix(back ? BACK_TINT : hex("#5B3D85"), BUD_GREEN, green * 0.7);
  const cTip  = mix(back ? hex("#7D6795") : hex("#8C6BB8"), BUD_GREEN, green * 0.6);
  grad.addColorStop(0, rgba(cBase, 0.68 * A));
  grad.addColorStop(0.45, rgba(cMid, 0.54 * A));
  grad.addColorStop(1, rgba(cTip, 0.40 * A));
  ctx.beginPath();
  for (let j = 0; j < P; j++) {
    const k = j * 2;
    j ? ctx.lineTo(p2[k], p2[k + 1]) : ctx.moveTo(p2[k], p2[k + 1]);
  }
  for (let j = P - 1; j >= 0; j--) {
    const k = ((lines - 1) * P + j) * 2;
    ctx.lineTo(p2[k], p2[k + 1]);
  }
  ctx.closePath();
  ctx.fillStyle = grad;
  ctx.fill();

  // Líneas de relleno, por lotes de color.
  ctx.lineWidth = lw;
  for (let bi = 0; bi < tp.buckets.length; bi++) {
    const segs = tp.buckets[bi];
    if (!segs.length) continue;
    const tb = Math.floor(bi / S_BINS), sb = bi % S_BINS;
    const t = (tb + 0.5) / T_BINS, stripe = (sb + 0.5) / S_BINS;
    let c = mix(ramp(RAMP_EDGE, t), ramp(RAMP_CENTER, t), stripe * (back ? 0.4 : 1));
    if (back) c = mix(c, BACK_TINT, 0.35);
    c = mix(c, BUD_GREEN, green * 0.85);
    ctx.strokeStyle = rgba(c, (back ? 0.42 : 0.62) * A);
    ctx.beginPath();
    for (const s of segs) {
      const k = s * 2;
      ctx.moveTo(p2[k], p2[k + 1]);
      ctx.lineTo(p2[k + 2], p2[k + 3]);
    }
    ctx.stroke();
  }

  // Motas: llegan desde la izquierda dejando una estela.
  if (p.specks > 0 && !back) {
    const s2 = tp.s2, n = tp.speckT.length;
    const dark = [], pale = [], trails = [];
    const travel = p.size * 0.9;
    for (let i = 0; i < n; i++) {
      const k = clamp((p.specks - tp.speckRank[i] * 0.65) / 0.35);
      if (k <= 0) continue;
      const e = 1 - (1 - k) ** 3;
      const x = s2[i * 2] - (1 - e) * travel, y = s2[i * 2 + 1];
      const r = (0.55 + tp.speckS[i] * 0.75) * lw * 1.6;
      (tp.speckPale[i] ? pale : dark).push(x, y, r);
      if (k < 1) trails.push(x, y, x - (1 - e) * travel * 0.35, y);
    }
    if (trails.length) {
      ctx.strokeStyle = rgba([167, 163, 170], 0.22 * A);
      ctx.lineWidth = lw * 0.6;
      ctx.beginPath();
      for (let i = 0; i < trails.length; i += 4) { ctx.moveTo(trails[i], trails[i + 1]); ctx.lineTo(trails[i + 2], trails[i + 3]); }
      ctx.stroke();
    }
    ctx.fillStyle = rgba(hex("#24152F"), 0.85 * A);
    for (let i = 0; i < dark.length; i += 3) ctx.fillRect(dark[i] - dark[i + 2] / 2, dark[i + 1] - dark[i + 2] / 2, dark[i + 2], dark[i + 2]);
    ctx.fillStyle = rgba(hex("#D8C4EE"), 0.75 * A);
    for (let i = 0; i < pale.length; i += 3) ctx.fillRect(pale[i] - pale[i + 2] / 2, pale[i + 1] - pale[i + 2] / 2, pale[i + 2] * 0.8, pale[i + 2] * 0.8);
  }

  // Filamentos del borde: luz aditiva.
  if (p.hairs > 0) {
    const h2 = tp.h2, n = tp.hairT.length;
    ctx.globalCompositeOperation = "lighter";
    ctx.strokeStyle = rgba(back ? [180, 160, 205] : [226, 212, 246], (back ? 0.22 : 0.40) * A);
    ctx.lineWidth = lw * 0.7;
    ctx.beginPath();
    for (let i = 0; i < n; i++) {
      const k = ease((p.hairs - tp.hairT[i] * 0.55) / 0.45);
      if (k <= 0) continue;
      const x0 = h2[i * 4], y0 = h2[i * 4 + 1];
      ctx.moveTo(x0, y0);
      ctx.lineTo(x0 + (h2[i * 4 + 2] - x0) * k, y0 + (h2[i * 4 + 3] - y0) * k);
    }
    ctx.stroke();
    ctx.globalCompositeOperation = "source-over";
  }
}

function polyline(ctx, a2, upto) {
  const n = a2.length / 2;
  const m = Math.max(1, upto * (n - 1));
  const whole = Math.floor(m), frac = m - whole;
  ctx.moveTo(a2[0], a2[1]);
  for (let i = 1; i <= whole; i++) ctx.lineTo(a2[i * 2], a2[i * 2 + 1]);
  if (whole < n - 1 && frac > 0) {
    const i = whole;
    ctx.lineTo(a2[i * 2] + (a2[i * 2 + 2] - a2[i * 2]) * frac, a2[i * 2 + 1] + (a2[i * 2 + 3] - a2[i * 2 + 1]) * frac);
  }
}

function drawStamens(ctx, model, p, lw, A) {
  const g = ease(p.stamens);
  // Filamentos
  ctx.strokeStyle = rgba(hex("#A9C9B2"), 0.85 * A);
  ctx.lineWidth = lw * 1.3;
  ctx.beginPath();
  for (const st of model.stamens) polyline(ctx, st.f2, g);
  ctx.stroke();
  // Estilo
  ctx.strokeStyle = rgba(hex("#83B99A"), 0.95 * A);
  ctx.lineWidth = lw * 1.9;
  ctx.beginPath();
  polyline(ctx, model.pistil.f2, g);
  ctx.stroke();
  // Anteras doradas y estigma lila, al final del crecimiento
  const k = ease((p.stamens - 0.75) / 0.25);
  if (k > 0) {
    ctx.lineWidth = lw * 3.4 * k;
    ctx.strokeStyle = rgba(hex("#8A6A34"), 0.9 * A * k);
    ctx.beginPath();
    for (const st of model.stamens) polyline(ctx, st.a2, 1);
    ctx.stroke();
    ctx.lineWidth = lw * 2.2 * k;
    ctx.strokeStyle = rgba(hex("#C6A86B"), A * k);
    ctx.stroke();
    ctx.strokeStyle = rgba(hex("#B99BD5"), A * k);
    ctx.lineWidth = lw * 1.6;
    ctx.beginPath();
    const s2 = model.pistil.a2;
    for (let i = 0; i < s2.length; i += 4) { ctx.moveTo(s2[i], s2[i + 1]); ctx.lineTo(s2[i + 2], s2[i + 3]); }
    ctx.stroke();
  }
}

export { ease, clamp };
