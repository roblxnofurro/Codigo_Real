#!/usr/bin/env node
/* =============================================================
   WEB 12 · Sellar el capítulo IV
   Cifra el contenido privado del capítulo IV (sus preguntas y tus
   respuestas) para que el repositorio público solo contenga texto
   ilegible. Se descifra en el navegador de ella con la palabra.

   Uso (desde la carpeta del proyecto):
     node tools/sellar-capitulo-04.mjs research/preguntas/respuestas/capitulo4.privado.json

   Pide la palabra dos veces sin mostrarla y escribe
   scripts/data/ch4-sellado.js. La palabra NO se guarda en ningún sitio.

   Cifrado: AES-GCM 256 con clave derivada por PBKDF2-SHA-256
   (600 000 iteraciones, sal aleatoria de 16 bytes, IV de 12 bytes).
   Solo usa la WebCrypto incluida en Node: sin dependencias.

   La palabra se normaliza igual que en la web: sin mayúsculas, sin
   tildes y sin espacios sobrantes («Violéta » = «violeta»).

   Solo para pruebas: --prueba lee la palabra de la variable WEB12_CLAVE
   y marca el resultado como provisional (la web lo avisa en pantalla).
   ============================================================= */

import { readFile, writeFile } from "node:fs/promises";
import { webcrypto as crypto } from "node:crypto";
import { createInterface } from "node:readline";
import { fileURLToPath } from "node:url";
import path from "node:path";

const ITER = 600_000;
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const OUT = path.join(ROOT, "scripts", "data", "ch4-sellado.js");

export const normalize = s => s.normalize("NFD").replace(/[̀-ͯ]/g, "")
  .toLowerCase().replace(/\s+/g, " ").trim();

function ask(question) {
  return new Promise(resolve => {
    const rl = createInterface({ input: process.stdin, output: process.stdout, terminal: true });
    rl._writeToOutput = s => { if (s.includes(question)) rl.output.write(s); };   // no mostrar lo escrito
    rl.question(question, answer => { rl.close(); process.stdout.write("\n"); resolve(answer); });
  });
}

const b64 = buf => Buffer.from(buf).toString("base64");

async function main() {
  const args = process.argv.slice(2);
  const prueba = args.includes("--prueba");
  const src = args.find(a => !a.startsWith("--"));
  if (!src) { console.error("Indica el JSON privado. Ej.: node tools/sellar-capitulo-04.mjs research/preguntas/respuestas/capitulo4.privado.json"); process.exit(1); }

  const plain = await readFile(src, "utf8");
  const data = JSON.parse(plain);                              // valida que sea JSON
  if (!Array.isArray(data.sections) || !data.sections.length) throw new Error("El JSON no tiene secciones.");

  let word;
  if (prueba) {
    word = process.env.WEB12_CLAVE || "";
  } else {
    word = await ask("Palabra para sellar el capítulo IV: ");
    const again = await ask("Repite la palabra: ");
    if (word !== again) { console.error("Las palabras no coinciden. No se ha escrito nada."); process.exit(1); }
  }
  word = normalize(word);
  if (word.length < 4) { console.error("La palabra debe tener al menos 4 letras."); process.exit(1); }

  const salt = crypto.getRandomValues(new Uint8Array(16));
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const base = await crypto.subtle.importKey("raw", new TextEncoder().encode(word), "PBKDF2", false, ["deriveKey"]);
  const key = await crypto.subtle.deriveKey({ name: "PBKDF2", hash: "SHA-256", salt, iterations: ITER },
    base, { name: "AES-GCM", length: 256 }, false, ["encrypt"]);
  const cipher = await crypto.subtle.encrypt({ name: "AES-GCM", iv }, key, new TextEncoder().encode(JSON.stringify(data)));

  const sealed = { v: 1, provisional: prueba, kdf: "PBKDF2", hash: "SHA-256", iter: ITER, salt: b64(salt), iv: b64(iv), data: b64(cipher) };
  await writeFile(OUT, [
    "/* WEB 12 · Capítulo IV sellado (generado por tools/sellar-capitulo-04.mjs).",
    "   Texto cifrado: no lo edites a mano. Para cambiar el contenido, edita el",
    "   JSON privado y vuelve a ejecutar la herramienta. */",
    `export const SEALED = ${JSON.stringify(sealed)};`, "",
  ].join("\n"), "utf8");
  const n = data.sections.reduce((a, s) => a + s.cards.length, 0);
  console.log(`Sellado: ${n} tarjetas → ${path.relative(ROOT, OUT)}${prueba ? "  (PROVISIONAL: palabra de prueba)" : ""}`);
}

main().catch(e => { console.error(e.message); process.exit(1); });
