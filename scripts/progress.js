/* =============================================================
   WEB 12 · progress.js
   Sistema de progreso guardado en localStorage.

   Reglas:
   - El orden es estricto: un capítulo solo puede completarse si el
     anterior lo está (y el capítulo I exige el prólogo).
   - Solo el propio capítulo llama a complete() cuando sus condiciones
     se cumplen; la interfaz nunca marca nada como completado por su cuenta.
   - Al cargar, se valida lo guardado: si alguien edita localStorage y
     deja huecos, se conserva solo la parte coherente.
   - Esto NO es seguridad: es memoria local del recorrido.
   ============================================================= */

const KEY = "web12:progress:v1";
const PREFS_KEY = "web12:prefs:v1";

/* Almacenamiento con plan B en memoria (p. ej. navegación privada estricta). */
const storage = (() => {
  try {
    const t = "__web12__";
    localStorage.setItem(t, t);
    localStorage.removeItem(t);
    return localStorage;
  } catch {
    const mem = new Map();
    return {
      getItem: k => (mem.has(k) ? mem.get(k) : null),
      setItem: (k, v) => mem.set(k, String(v)),
      removeItem: k => mem.delete(k),
    };
  }
})();

function read(key) {
  try { return JSON.parse(storage.getItem(key)); } catch { return null; }
}
function write(key, value) {
  try { storage.setItem(key, JSON.stringify(value)); } catch { /* cuota llena: se ignora */ }
}

function blank() {
  return { version: 1, prologueDone: false, completed: [], chapters: {}, updatedAt: null };
}

export function createProgress(chapterIds) {
  const raw = read(KEY);
  let state = sanitize(raw);
  const listeners = new Set();
  // Si lo guardado tenía incoherencias, se reescribe ya saneado.
  if (raw && JSON.stringify(raw.completed) !== JSON.stringify(state.completed)) write(KEY, state);

  function sanitize(raw) {
    const s = blank();
    if (!raw || typeof raw !== "object" || raw.version !== 1) return s;
    s.prologueDone = raw.prologueDone === true;
    // Solo el prefijo válido y ordenado de capítulos completados.
    if (s.prologueDone && Array.isArray(raw.completed)) {
      for (const id of chapterIds) {
        if (raw.completed.includes(id)) s.completed.push(id);
        else break;
      }
    }
    if (raw.chapters && typeof raw.chapters === "object") {
      for (const id of chapterIds) {
        if (raw.chapters[id] && typeof raw.chapters[id] === "object") s.chapters[id] = raw.chapters[id];
      }
    }
    s.updatedAt = typeof raw.updatedAt === "string" ? raw.updatedAt : null;
    return s;
  }

  function save() {
    state.updatedAt = new Date().toISOString();
    write(KEY, state);
    listeners.forEach(fn => fn(api));
  }

  const api = {
    ids: chapterIds,

    get prologueDone() { return state.prologueDone; },
    get completedCount() { return state.completed.length; },
    get allDone() { return state.completed.length === chapterIds.length; },
    get started() { return state.prologueDone; },

    /** "locked" | "available" | "completed" */
    status(id) {
      if (state.completed.includes(id)) return "completed";
      if (!state.prologueDone) return "locked";
      const next = chapterIds[state.completed.length];
      return id === next ? "available" : "locked";
    },
    canOpen(id) { return api.status(id) !== "locked"; },

    /** Primer capítulo sin completar (o null si todo está hecho). */
    next() {
      if (!state.prologueDone) return null;
      return chapterIds[state.completed.length] ?? null;
    },

    completePrologue() {
      if (state.prologueDone) return false;
      state.prologueDone = true;
      save();
      return true;
    },

    /** Lo llama el capítulo al cumplir sus condiciones. */
    complete(id) {
      if (api.status(id) !== "available") return false;
      state.completed.push(id);
      save();
      return true;
    },

    /** Estado interno de cada capítulo (tarjetas abiertas, piezas, etc.). */
    chapterState(id) {
      return {
        get: (k, fallback) => (state.chapters[id]?.[k] ?? fallback),
        set: (k, v) => {
          state.chapters[id] = { ...(state.chapters[id] || {}), [k]: v };
          save();
        },
        all: () => ({ ...(state.chapters[id] || {}) }),
      };
    },

    reset() {
      state = blank();
      storage.removeItem(KEY);
      listeners.forEach(fn => fn(api));
    },

    onChange(fn) { listeners.add(fn); return () => listeners.delete(fn); },
  };
  return api;
}

/* Preferencias (sobreviven al reinicio del recorrido). */
export const prefs = {
  get() {
    const p = read(PREFS_KEY) || {};
    return {
      muted: p.muted === true,
      volume: typeof p.volume === "number" ? Math.min(1, Math.max(0, p.volume)) : 0.6,
    };
  },
  set(patch) { write(PREFS_KEY, { ...prefs.get(), ...patch }); },
};
