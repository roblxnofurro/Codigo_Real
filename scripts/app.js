/* =============================================================
   WEB 12 · app.js
   Orquestador: progreso, audio, rutas, barra superior y escenas.
   Cada escena es un módulo con mount(root, app, params) → cleanup.
   ============================================================= */

import { CONTENT } from "./data/content.js";
import { createProgress } from "./progress.js";
import { createAudio } from "./audio.js";
import { parse, ROUTES, redirect, takePoint } from "./navigation.js";
import { transition, toast } from "./ui/feedback.js";
import { $, $$ } from "./ui/dom.js";

import * as Home from "./screens/home.js";
import * as Prologue from "./chapters/prologue.js";
import * as Journal from "./screens/journal.js";
import * as Chapter from "./screens/chapter-shell.js";
import * as Closing from "./screens/closing.js";

/* ---- Dispositivo ---------------------------------------------- */
const device = {
  reducedMotion: matchMedia("(prefers-reduced-motion: reduce)").matches,
  lowPower:
    (navigator.hardwareConcurrency > 0 && navigator.hardwareConcurrency <= 4) ||
    (navigator.deviceMemory > 0 && navigator.deviceMemory <= 4) ||
    navigator.connection?.saveData === true,
};
document.documentElement.classList.toggle("is-low-power", device.lowPower);

/* ---- Núcleo ---------------------------------------------------- */
const progress = createProgress(CONTENT.chapters.map(c => c.id));
const audio = createAudio({ src: CONTENT.audio.src, onChange: paintSound });

let pending = null;            // opciones de la próxima transición
const app = {
  CONTENT, progress, audio, device,
  firstRender: true,
  vineReach: undefined,
  /** Navegar: go(ROUTES.journal(), { point, slow }) */
  go(hash, opts = {}) {
    pending = opts;
    if (location.hash === hash) route();
    else location.hash = hash;
  },
};

/* ---- Rutas ------------------------------------------------------ */
const SCREENS = { home: Home, prologue: Prologue, journal: Journal, chapter: Chapter, closing: Closing };
const BAR = { home: false, prologue: false, journal: "brand", chapter: "back", closing: "back" };
const root = $("#app");
let cleanup = () => {};
let current = null;

/** Decide qué se puede ver. Devuelve la ruta a la que redirigir, o null. */
function guard(r) {
  if (r.name === "unknown") return ROUTES.home();
  if (r.name === "home" || r.name === "prologue") return null;
  if (!progress.started) return ROUTES.home();
  if (r.name === "chapter") {
    const ch = CONTENT.chapters[r.n - 1];
    if (!ch) return ROUTES.journal();
    if (!progress.canOpen(ch.id)) { toast(CONTENT.journal.lockedMessage); return ROUTES.journal(); }
  }
  if (r.name === "closing" && !progress.allDone) { toast(CONTENT.journal.lockedMessage); return ROUTES.journal(); }
  return null;
}

function route() {
  const r = parse();
  const to = guard(r);
  if (to) { redirect(to); return; }

  const opts = pending || {};
  pending = null;
  const point = opts.point ?? takePoint();

  const swap = () => {
    cleanup();
    root.innerHTML = "";
    const screen = SCREENS[r.name];
    current = r;
    cleanup = screen.mount(root, app, r) || (() => {});
    document.title = screen.title(app, r);
    paintBar(r);
    // Lectores de pantalla y teclado: foco en el título de la escena.
    requestAnimationFrame(() => root.querySelector("h1[tabindex]")?.focus({ preventScroll: true }));
  };

  if (app.firstRender) {
    swap();
    app.firstRender = false;
  } else {
    transition(point, swap, { slow: !!opts.slow });
  }
}
window.addEventListener("hashchange", route);

/* ---- Barra superior ------------------------------------------- */
const bar = $("#topbar");
const pips = $("[data-pips]", bar);
pips.innerHTML = CONTENT.chapters.map(c =>
  `<i data-pip="${c.id}" title="Capítulo ${c.numeral}"></i>`).join("");

function paintBar(r = current) {
  const mode = r ? BAR[r.name] : false;
  bar.hidden = !mode;
  $("[data-brand]", bar).hidden = mode !== "brand";
  $("[data-back]", bar).hidden = mode !== "back";
  const curId = r?.name === "chapter" ? CONTENT.chapters[r.n - 1]?.id : null;
  for (const pip of $$("[data-pip]", pips)) {
    const id = pip.dataset.pip;
    pip.dataset.state = progress.status(id);
    pip.classList.toggle("is-current", id === curId);
  }
  pips.setAttribute("aria-label", `${progress.completedCount} de ${CONTENT.chapters.length} capítulos descubiertos`);
}
progress.onChange(() => paintBar());

$("[data-brand]", bar).addEventListener("click", () => app.go(ROUTES.home()));
$("[data-back]", bar).addEventListener("click", () => app.go(ROUTES.journal()));

/* ---- Panel de sonido ------------------------------------------- */
const A = CONTENT.audio;
const soundBtn = $("[data-sound-toggle]", bar);
const panel = $("[data-sound-panel]", bar);
$("[data-sound-title]", panel).textContent = A.panelTitle;
$("[data-music-label]", panel).textContent = A.musicLabel;
$("[data-volume-label]", panel).textContent = A.volumeLabel;

function paintSound() {
  soundBtn.classList.toggle("is-playing", audio.playing);
  soundBtn.classList.toggle("is-muted", audio.muted);
  soundBtn.dataset.empty = String(!audio.hasMusic);
  const music = $("[data-music]", panel);
  music.disabled = !audio.hasMusic;
  music.textContent = !audio.hasMusic ? A.noMusic : audio.playing ? "Pausar" : "Reproducir";
  music.setAttribute("aria-pressed", String(audio.playing));
  $("[data-volume]", panel).value = String(Math.round(audio.volume * 100));
  $("[data-mute]", panel).textContent = audio.muted ? A.unmuteLabel : A.muteLabel;
  soundBtn.setAttribute("aria-label", `${A.panelTitle}: ${audio.muted ? "silenciado" : audio.playing ? "música sonando" : "activo"}`);
}
function setPanel(open) {
  panel.hidden = !open;
  soundBtn.setAttribute("aria-expanded", String(open));
  if (open) paintSound();
}
soundBtn.addEventListener("click", e => { e.stopPropagation(); setPanel(panel.hidden); });
panel.addEventListener("click", e => e.stopPropagation());
document.addEventListener("click", () => setPanel(false));
document.addEventListener("keydown", e => { if (e.key === "Escape" && !panel.hidden) { setPanel(false); soundBtn.focus(); } });
$("[data-music]", panel).addEventListener("click", () => { audio.start(); audio.toggleMusic(); });
$("[data-mute]", panel).addEventListener("click", () => { audio.start(); audio.toggleMute(); });
$("[data-volume]", panel).addEventListener("input", e => audio.setVolume(e.target.value / 100));
paintSound();

/* ---- Arranque --------------------------------------------------- */
route();
