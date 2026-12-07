/* =============================================================
   WEB 12 · dom.js — utilidades mínimas de DOM.
   ============================================================= */

export const $  = (s, r = document) => r.querySelector(s);
export const $$ = (s, r = document) => [...r.querySelectorAll(s)];

/** Crea elementos a partir de HTML (plantillas de cada escena). */
export function html(markup) {
  const t = document.createElement("template");
  t.innerHTML = markup.trim();
  return t.content;
}

/**
 * Escribe un valor de content.js en un elemento.
 * Acepta "texto" o { value, editable } y marca lo provisional.
 */
export function setText(el, v) {
  if (!el) return;
  if (v == null) { el.hidden = true; return; }
  if (typeof v === "object") {
    el.textContent = v.value;
    el.classList.toggle("editable", !!v.editable);
  } else {
    el.textContent = v;
    el.classList.remove("editable");
  }
}

/** Centro de un elemento en pantalla (origen de transiciones). */
export function centerOf(el) {
  const r = el.getBoundingClientRect();
  return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
}
