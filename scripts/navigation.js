/* =============================================================
   WEB 12 · navigation.js
   Rutas con hash (#/diario, #/capitulo/3…). Funcionan en GitHub Pages
   desde cualquier subdirectorio y nunca recargan la página.

     #/              inicio
     #/prologo       la invitación
     #/diario        índice de capítulos
     #/capitulo/N    capítulo N (1–7)
     #/final         pantalla de cierre
   ============================================================= */

export const ROUTES = {
  home:     () => "#/",
  prologue: () => "#/prologo",
  journal:  () => "#/diario",
  chapter:  n  => `#/capitulo/${n}`,
  closing:  () => "#/final",
};

export function parse(hash = location.hash) {
  const path = hash.replace(/^#\/?/, "").replace(/\/+$/, "");
  if (path === "") return { name: "home" };
  if (path === "prologo") return { name: "prologue" };
  if (path === "diario") return { name: "journal" };
  if (path === "final") return { name: "closing" };
  const m = path.match(/^capitulo\/(\d)$/);
  if (m) return { name: "chapter", n: Number(m[1]) };
  return { name: "unknown" };
}

export function go(hash) {
  if (location.hash === hash) window.dispatchEvent(new HashChangeEvent("hashchange"));
  else location.hash = hash;
}

/* Redirección sin dejar rastro en el historial (rutas bloqueadas). */
export function redirect(hash) {
  history.replaceState(null, "", hash);
  window.dispatchEvent(new HashChangeEvent("hashchange"));
}

/* Último punto pulsado: las transiciones nacen ahí. */
let lastPoint = null;
window.addEventListener("pointerdown", e => { lastPoint = { x: e.clientX, y: e.clientY }; }, { capture: true });
export function takePoint() {
  const p = lastPoint;
  lastPoint = null;
  return p;
}
