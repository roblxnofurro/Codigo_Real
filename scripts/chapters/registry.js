/* =============================================================
   WEB 12 · Registro de capítulos
   Carga perezosa: cada capítulo se descarga solo al abrirlo
   (importante para el capítulo floral, que será el más pesado).
   ============================================================= */

const LOADERS = {
  ch1: () => import("./chapter-01.js"),
  ch2: () => import("./chapter-02.js"),
  ch3: () => import("./chapter-03.js"),
  ch4: () => import("./chapter-04.js"),
  ch5: () => import("./chapter-05.js"),
  ch6: () => import("./chapter-06.js"),
  ch7: () => import("./chapter-07.js"),
};

export async function loadChapter(id) {
  const mod = await LOADERS[id]();
  return mod.default;
}
