/* =============================================================
   WEB 12 · feedback.js
   Aviso breve, velo de transición y diálogo de confirmación.
   ============================================================= */

const wait = ms => new Promise(r => setTimeout(r, ms));
export const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ---- Aviso breve -------------------------------------------- */
let toastT;
export function toast(msg) {
  const el = document.querySelector(".toast");
  if (!el) return;
  el.textContent = msg;
  el.classList.add("is-visible");
  clearTimeout(toastT);
  toastT = setTimeout(() => el.classList.remove("is-visible"), 2800);
}

/* ---- Velo ----------------------------------------------------
   cover(point) cubre la pantalla desde un punto; reveal() la descubre.
   `slow` alarga la escena (entrada a un capítulo, momentos especiales). */
let busy = Promise.resolve();
export function transition(point, swap, { slow = false } = {}) {
  busy = busy.then(async () => {
    const veil = document.querySelector(".veil");
    if (!veil || reducedMotion) { await swap(); return; }
    veil.style.setProperty("--x", `${point?.x ?? innerWidth / 2}px`);
    veil.style.setProperty("--y", `${point?.y ?? innerHeight / 2}px`);
    veil.getBoundingClientRect();
    veil.classList.add("is-covering");
    await wait(1150);
    await swap();
    scrollTo(0, 0);
    if (slow) await wait(500);
    veil.classList.add("is-leaving");
    await wait(950);
    veil.classList.remove("is-covering", "is-leaving");
  });
  return busy;
}

/* ---- Confirmación ---------------------------------------------
   Diálogo nativo <dialog>: foco atrapado, Escape cancela. */
export function confirmDialog({ title, body, confirm, cancel }) {
  return new Promise(resolve => {
    const dlg = document.createElement("dialog");
    dlg.className = "confirm paper";
    dlg.innerHTML = `
      <form method="dialog" class="confirm__inner">
        <span class="t-eyebrow">Confirmar</span>
        <h2 class="t-h3"></h2>
        <p class="confirm__body"></p>
        <div class="confirm__actions">
          <button class="btn-line" value="cancel" autofocus></button>
          <button class="btn-line btn-line--danger" value="ok"></button>
        </div>
      </form>`;
    dlg.querySelector("h2").textContent = title;
    dlg.querySelector(".confirm__body").textContent = body;
    dlg.querySelector('[value="cancel"]').textContent = cancel;
    dlg.querySelector('[value="ok"]').textContent = confirm;
    dlg.addEventListener("close", () => {
      resolve(dlg.returnValue === "ok");
      dlg.remove();
    });
    dlg.addEventListener("click", e => { if (e.target === dlg) dlg.close("cancel"); });
    document.body.append(dlg);
    dlg.showModal();
  });
}

export { wait };
