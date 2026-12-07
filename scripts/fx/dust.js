/* =============================================================
   WEB 12 · dust.js
   Motas de luz del prólogo: "pequeños detalles de luz" en la
   oscuridad. Pocas, lentas, de los tres colores con significado.
   Se detienen solas cuando la escena deja de verse.
   ============================================================= */

const COLORS = [
  [198, 168, 107], // dorado
  [185, 155, 213], // lila  (ella)
  [131, 185, 154], // verde (él)
];

export function startDust(canvas, { reducedMotion = false, lowPower = false } = {}) {
  const ctx = canvas.getContext("2d");
  const dpr = Math.min(window.devicePixelRatio || 1, lowPower ? 1 : 2);
  let w = 0, h = 0, raf = 0, running = true;
  let motes = [];

  function resize() {
    w = canvas.clientWidth;
    h = canvas.clientHeight;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const count = Math.round(Math.min(64, (w * h) / (lowPower ? 26000 : 14000)));
    motes = Array.from({ length: count }, () => spawn(true));
    if (reducedMotion) drawFrame(0);
  }

  function spawn(anywhere) {
    const c = COLORS[Math.random() < 0.5 ? 0 : Math.random() < 0.5 ? 1 : 2];
    return {
      x: Math.random() * w,
      y: anywhere ? Math.random() * h : h + 10,
      r: 0.5 + Math.random() * 1.5,
      vy: 0.06 + Math.random() * 0.18,
      sway: Math.random() * Math.PI * 2,
      tw: 0.4 + Math.random() * 1.2,
      c,
    };
  }

  function drawFrame(t) {
    ctx.clearRect(0, 0, w, h);
    for (const m of motes) {
      if (!reducedMotion) {
        m.y -= m.vy;
        m.x += Math.sin(t * 0.0004 + m.sway) * 0.12;
        if (m.y < -10) Object.assign(m, spawn(false));
      }
      const a = 0.18 + 0.32 * (0.5 + 0.5 * Math.sin(t * 0.001 * m.tw + m.sway));
      const g = ctx.createRadialGradient(m.x, m.y, 0, m.x, m.y, m.r * 4);
      g.addColorStop(0, `rgba(${m.c},${a})`);
      g.addColorStop(1, `rgba(${m.c},0)`);
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(m.x, m.y, m.r * 4, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function loop(t) {
    if (!running) return;
    drawFrame(t);
    raf = requestAnimationFrame(loop);
  }

  resize();
  window.addEventListener("resize", resize);
  if (!reducedMotion) raf = requestAnimationFrame(loop);

  return function stop() {
    running = false;
    cancelAnimationFrame(raf);
    window.removeEventListener("resize", resize);
  };
}
