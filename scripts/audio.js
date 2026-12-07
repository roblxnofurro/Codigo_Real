/* =============================================================
   WEB 12 · audio.js
   Música ambiental persistente + efectos discretos.

   - Nada suena antes de una interacción (start() se llama desde
     el botón «Comenzar» o «Continuar»).
   - La música vive fuera de las escenas: no se reinicia al cambiar
     de capítulo.
   - Se recuerda si la persona la silenció y el volumen elegido.
   - Si no hay archivo autorizado (CONTENT.audio.src = null) la
     interfaz lo dice y los efectos siguen funcionando.
   - Los efectos se sintetizan con Web Audio: no hay archivos de sonido
     de terceros.
   ============================================================= */

import { prefs } from "./progress.js";

export function createAudio({ src, onChange = () => {} }) {
  let p = prefs.get();
  let el = null;
  let ctx = null;
  let started = false;
  let fadeT = 0;
  let resumeOnVisible = false;

  if (src) {
    el = new Audio();
    el.src = src;
    el.loop = true;
    el.preload = "none";
    el.volume = 0;
    el.addEventListener("play", () => onChange(api));
    el.addEventListener("pause", () => onChange(api));
    el.addEventListener("error", () => { el = null; onChange(api); });
  }

  function fadeTo(target, ms = 1200, then) {
    cancelAnimationFrame(fadeT);
    if (!el) return;
    const from = el.volume, t0 = performance.now();
    const step = t => {
      const k = Math.min(1, (t - t0) / ms);
      el.volume = from + (target - from) * k;
      if (k < 1) fadeT = requestAnimationFrame(step);
      else then?.();
    };
    fadeT = requestAnimationFrame(step);
  }

  async function play() {
    if (!el) return;
    try {
      await el.play();
      fadeTo(p.volume);
    } catch { /* el navegador lo bloqueó: se espera otra interacción */ }
  }
  function pause() { if (el) fadeTo(0, 500, () => el.pause()); }

  // Pausa al ocultar la pestaña; retoma al volver.
  document.addEventListener("visibilitychange", () => {
    if (!el) return;
    if (document.hidden) { resumeOnVisible = !el.paused; el.pause(); }
    else if (resumeOnVisible && !p.muted) play();
  });

  /* ---- Efectos (Web Audio, muy suaves) ---- */
  function audioCtx() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
    }
    if (ctx.state === "suspended") ctx.resume();
    return ctx;
  }
  function tone({ freq, dur = 0.5, type = "sine", gain = 0.05, attack = 0.01, glide = 0 }) {
    const c = audioCtx();
    if (!c) return;
    const t = c.currentTime;
    const o = c.createOscillator();
    const g = c.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq, t);
    if (glide) o.frequency.exponentialRampToValueAtTime(freq * glide, t + dur);
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(gain * p.volume * 1.4, t + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(c.destination);
    o.start(t);
    o.stop(t + dur + 0.05);
  }
  /** Ráfaga de ruido filtrado (papel, aire, palomitas). */
  function noise({ dur = 0.2, gain = 0.04, freq = 1200, q = 0.8, type = "bandpass", attack = 0.005 }) {
    const c = audioCtx();
    if (!c) return;
    const t = c.currentTime;
    const len = Math.ceil(c.sampleRate * dur);
    const buf = c.createBuffer(1, len, c.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    const src = c.createBufferSource();
    src.buffer = buf;
    const f = c.createBiquadFilter();
    f.type = type; f.frequency.value = freq; f.Q.value = q;
    const g = c.createGain();
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(gain * p.volume * 1.4, t + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(f).connect(g).connect(c.destination);
    src.start(t);
  }
  const SFX = {
    pop:    () => noise({ dur: 0.07, gain: 0.05, freq: 900 + Math.random() * 700, q: 2.5 }),
    whoosh: () => noise({ dur: 0.7, gain: 0.03, freq: 500, q: 0.6, attack: 0.25 }),
    tear:   () => noise({ dur: 0.35, gain: 0.04, freq: 2600, q: 0.7, type: "highpass", attack: 0.03 }),
    tap:    () => tone({ freq: 880, dur: 0.12, gain: 0.025, type: "triangle" }),
    deny:   () => tone({ freq: 160, dur: 0.22, gain: 0.05, type: "triangle", glide: 0.8 }),
    seal:   () => { tone({ freq: 110, dur: 0.5, gain: 0.09, glide: 0.6 }); tone({ freq: 660, dur: 1.2, gain: 0.02 }); },
    unlock: () => [523.25, 659.25, 783.99].forEach((f, i) => setTimeout(() => tone({ freq: f, dur: 1.4, gain: 0.025 }), i * 110)),
    page:   () => tone({ freq: 300, dur: 0.3, gain: 0.02, type: "triangle", glide: 1.6 }),
  };

  const api = {
    get hasMusic() { return !!el; },
    get playing() { return !!el && !el.paused; },
    get muted() { return p.muted; },
    get volume() { return p.volume; },

    /** Llamar SOLO desde un gesto de la persona. */
    start() {
      started = true;
      audioCtx();
      if (!p.muted) play();
      onChange(api);
    },
    toggleMusic() {
      if (!el) return false;
      if (el.paused) { p.muted = false; play(); }
      else { p.muted = true; pause(); }
      prefs.set({ muted: p.muted });
      onChange(api);
      return true;
    },
    toggleMute() {
      p.muted = !p.muted;
      prefs.set({ muted: p.muted });
      if (p.muted) pause(); else if (started) play();
      onChange(api);
    },
    setVolume(v) {
      p.volume = Math.min(1, Math.max(0, v));
      prefs.set({ volume: p.volume });
      if (el && !el.paused) { cancelAnimationFrame(fadeT); el.volume = p.volume; }
      onChange(api);
    },
    sfx(name) {
      if (p.muted || !started) return;
      SFX[name]?.();
    },
  };
  return api;
}
