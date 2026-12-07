/* =============================================================
   WEB 12 · Escena de floración (ramo o flor suelta)

   Línea de tiempo del storyboard (docs/storyboard-floral.md):
     fondo → luz → tallos → atado y hojas → botones → apertura →
     color → estambres, motas y filamentos → reposo.
   Cada flor sigue la misma línea desplazada por su "delay"
   (python/flowers/bouquet.py), así el ramo se abre escalonado.

   API:
     const scene = await createBloomScene(canvas, opts)
     scene.play() · scene.replay() · scene.seek(seg) · scene.pause()
     scene.finish() · scene.setOverrides({ openness, tilt, yaw, roll })
     scene.duration · scene.stageAt(seg) · scene.destroy()
   opts.composition: "bouquet" (ramo, por defecto) | "single" (prototipo)
   ============================================================= */

import { loadLily, createLilyModel, drawLily, ease, clamp } from "./lily-renderer.js";
import { createPlantModel, drawPlant } from "./plant-renderer.js";

const LILY_URL = new URL("../../assets/flowers/lily.json", import.meta.url);
const PLANT_URLS = {
  bouquet: new URL("../../assets/flowers/plant-bouquet.json", import.meta.url),
  single: new URL("../../assets/flowers/plant-single.json", import.meta.url),
};

/* Tiempos en segundos para la primera flor. Cambiarlos aquí ajusta todo el
   ritmo; cada flor añade su propio retraso. */
export const TIMELINE = {
  bg:      [0.0, 1.2],
  seed:    [1.2, 2.6],
  stem:    [2.4, 6.0],
  tie:     [5.0, 6.6],
  leaves:  [3.6, 2.2],     // [inicio a la altura 0, duración]; sube con la altura de la hoja
  bud:     [6.0, 7.8],
  open:    [7.8, 12.8],
  color:   [9.5, 12.8],
  stamens: [11.2, 13.6],
  specks:  [11.6, 14.2],
  hairs:   [11.4, 14.2],
  rest:    [14.2, 15.6],
  end: 14.6,               // + retraso máximo: aquí se considera "completa"
};

const STAGES = [
  ["bg", "Fondo"], ["seed", "Luz"], ["stem", "Tallos"], ["tie", "Atado y hojas"], ["bud", "Botones"],
  ["open", "Apertura"], ["stamens", "Detalles interiores"], ["rest", "Reposo"],
];
const BASE_VIEW = { tilt: -32, yaw: 10, roll: 14 };   // referencia de los ajustes del laboratorio

const span = (t, [a, b]) => clamp((t - a) / (b - a));
const easeInOut = x => (x < 0.5 ? 4 * x * x * x : 1 - (-2 * x + 2) ** 3 / 2);
const plantCache = new Map();
const loadPlant = url => {
  if (!plantCache.has(url)) plantCache.set(url, fetch(url).then(r => {
    if (!r.ok) throw new Error(`No se pudo cargar ${url}`);
    return r.json();
  }));
  return plantCache.get(url);
};

export async function createBloomScene(canvas, {
  device = {}, onComplete = () => {}, onStage = () => {},
  composition = "bouquet", speed = 1, density,
} = {}) {
  const [lilyData, plantData] = await Promise.all([
    loadLily(LILY_URL.href),
    loadPlant(PLANT_URLS[composition].href),
  ]);
  const low = !!device.lowPower;
  const still = low || !!device.reducedMotion;
  const lily = createLilyModel(lilyData, { density: density ?? (low ? 0.5 : 1) });
  const plant = createPlantModel(plantData);
  const flowers = [...plant.flowers].sort((a, b) => a.z - b.z);
  const maxDelay = Math.max(0, ...flowers.map(f => f.delay));
  const delayOfStem = plant.stems.map((_, i) => plant.flowers.find(f => f.stem === i)?.delay ?? 0);
  const END = TIMELINE.end + maxDelay;
  const DURATION = TIMELINE.rest[1] + maxDelay;
  const ctx = canvas.getContext("2d");

  let W = 0, H = 0, dpr = 1;
  let t = 0, last = 0, raf = 0, playing = false, completed = false, stage = "";
  let overrides = {};
  let sp = speed;

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, low ? 1.25 : 2);
    W = canvas.clientWidth; H = canvas.clientHeight;
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    draw();
  }
  const ro = new ResizeObserver(resize);
  ro.observe(canvas);

  function stageAt(time) {
    let name = STAGES[0][1];
    for (const [k, label] of STAGES) if (time >= TIMELINE[k][0]) name = label;
    return name;
  }

  function draw() {
    const T = TIMELINE;
    // La finalización no depende de que el lienzo ya tenga tamaño.
    if (!completed && t >= END) { completed = true; onComplete(); }
    if (!W || !H) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);

    // 1. Fondo: viñeta violeta que se abre
    const bg = ease(span(t, T.bg));
    if (bg > 0) {
      const g = ctx.createRadialGradient(W / 2, H * 0.42, 0, W / 2, H * 0.42, Math.max(W, H) * 0.7);
      g.addColorStop(0, `rgba(53,35,68,${0.55 * bg})`);
      g.addColorStop(0.55, `rgba(24,28,30,${0.35 * bg})`);
      g.addColorStop(1, "rgba(10,12,11,0)");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, H);
    }

    // 2. Composición: encaja los límites del ramo en el lienzo
    const [x0, y0, x1, y1] = plant.bounds;
    const S = Math.min((H * 0.95) / (y1 - y0), (W * 0.96) / (x1 - x0));
    const ox = W / 2 - ((x0 + x1) / 2) * S;
    // Sobra espacio en vertical → se centra; si no, apoya abajo.
    const oy = Math.min(H - Math.max(10, H * 0.025) + y0 * S, H / 2 + ((y0 + y1) / 2) * S);

    // Balanceo en reposo: cada tallo con su propia fase
    const restK = ease(span(t, [T.rest[0] + maxDelay * 0.5, T.rest[1] + maxDelay]));
    const now = performance.now() / 1000;
    const sway = plant.stems.map((_, i) =>
      still ? 0 : restK * 0.02 * Math.sin(now * (0.7 + 0.07 * i) + i * 1.7));

    // 3. Tallos, hojas y atado
    const growth = plant.stems.map((_, i) => easeInOut(span(t - delayOfStem[i] * 0.45, T.stem)));
    const leaves = plant.leaves.map(l => {
      const a = T.leaves[0] + l.attach * 2.4 + delayOfStem[l.stem] * 0.45;
      return span(t, [a, a + T.leaves[1]]);
    });
    const seed = ease(span(t, T.seed)) * (1 - 0.7 * ease(span(t, [5.5, 8])));
    const { tops } = drawPlant(ctx, plant, {
      ox, oy, S, time: t, seed, stems: growth, leaves, sway,
      tie: span(t, T.tie),
    });

    // 4. Flores: de atrás hacia delante
    const forced = overrides.openness;
    const dv = {
      tilt: (overrides.tilt ?? BASE_VIEW.tilt) - BASE_VIEW.tilt,
      yaw: (overrides.yaw ?? BASE_VIEW.yaw) - BASE_VIEW.yaw,
      roll: (overrides.roll ?? BASE_VIEW.roll) - BASE_VIEW.roll,
    };
    for (const f of flowers) {
      const tl = t - f.delay;
      const budK = ease(span(tl, T.bud));
      if (budK <= 0) continue;
      const k = forced ?? easeInOut(span(tl, T.open));
      const open = f.open * k;
      const bloom = f.open > 0.6;               // solo las flores abiertas muestran el interior
      const detail = x => (bloom ? x : 0);
      const sw = sway[f.stem] || 0;
      // Los botones siguen alargándose mientras las flores se abren.
      const grown = bloom ? ease(open) : 0.85 * ease(k);
      ctx.save();
      ctx.translate(tops[f.stem][0], tops[f.stem][1]);
      ctx.rotate(-((f.lean || 0) + sw * 25) * Math.PI / 180);   // sigue la dirección del tallo
      drawLily(ctx, lily, {
        cx: 0, cy: 0,
        size: S * f.size * (0.26 + 0.20 * budK + 0.30 * grown),
        tilt: f.tilt + dv.tilt,
        yaw: f.yaw + dv.yaw + sw * 60,
        roll: f.roll + dv.roll + sw * 40,
        openness: open,
        // Los botones conservan su verde; las flores abiertas pasan al violeta.
        green: 1 - (forced != null ? ease(k * 1.3) : ease(span(tl, T.color))) * (0.55 + 0.45 * f.open),
        stamens: detail(forced != null ? ease((k - 0.6) / 0.4) : span(tl, T.stamens)),
        specks: detail(forced != null ? ease((k - 0.55) / 0.45) : span(tl, T.specks)),
        hairs: (forced != null ? ease((k - 0.5) / 0.5) : span(tl, T.hairs)) * (bloom ? 1 : 0),
        alpha: budK,
      });
      ctx.restore();
    }

    const s = stageAt(t);
    if (s !== stage) { stage = s; onStage(s, t); }
  }

  function loop(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    if (playing) t = Math.min(DURATION, t + dt * sp);
    draw();
    // En reposo, el balanceo se dibuja a ~30 fps; en equipos modestos se detiene.
    const resting = t >= DURATION;
    if (resting && still) { raf = 0; return; }
    raf = requestAnimationFrame(resting ? n => requestAnimationFrame(loop.bind(null, n)) : loop);
  }
  function kick() {
    if (!raf) { last = performance.now(); raf = requestAnimationFrame(loop); }
  }

  // Pausa automática si la pestaña se oculta.
  const onVis = () => { if (document.hidden) { cancelAnimationFrame(raf); raf = 0; } else kick(); };
  document.addEventListener("visibilitychange", onVis);

  const api = {
    duration: DURATION,
    end: END,
    get time() { return t; },
    get completed() { return completed; },
    stageAt,
    play() { playing = true; kick(); },
    pause() { playing = false; },
    replay() { t = 0; completed = false; playing = true; kick(); },
    /** Salta a un instante (pausado). */
    seek(sec) { t = clamp(sec, 0, DURATION); playing = false; if (t < END) completed = false; draw(); kick(); },
    /** Muestra el ramo ya abierto (movimiento reducido, relecturas). */
    finish() { t = DURATION; completed = false; playing = true; draw(); kick(); },
    setSpeed(v) { sp = v; },
    setOverrides(o) { overrides = { ...overrides, ...o }; for (const k in overrides) if (overrides[k] == null) delete overrides[k]; draw(); },
    destroy() {
      cancelAnimationFrame(raf); raf = 0; playing = false;
      ro.disconnect();
      document.removeEventListener("visibilitychange", onVis);
    },
  };
  return api;
}
