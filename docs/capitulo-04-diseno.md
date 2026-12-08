# Capítulo IV · Diseño de la experiencia interactiva (propuesta)

> Estado: **construido** con la opción B (capítulo cifrado), el título
> «Todo lo que querías conocer de mí» y valores por defecto en las decisiones
> todavía abiertas (sin «Entonces te dije», sin notas previas, respuestas
> literales, III.3 no se fusiona). Procedimiento de sellado: README, «Capítulo
> IV sellado». Este documento no contiene citas ni respuestas personales: esas viven
> en `research/preguntas/respuestas/` (privado). La maqueta visual con contenido
> real está en `research/preguntas/respuestas/maqueta-capitulo-04.html` y solo
> se ve en local.

## 1. De dónde partimos

- **El capítulo actual** (`scripts/chapters/chapter-04.js`): tarjetas sobre una
  mesa. Al tocar una, gira y muestra la pregunta. Luego se despliega una nota
  breve con la respuesta, y la tarjeta vuelve sellada como «Respondida». Está
  pensado para frases cortas.
- **El material nuevo** (documento de trabajo del capítulo IV):
  - 14 entradas esenciales en tres secciones, cada una con citas literales de
    ella, fecha y plataforma, y respuestas de entre 500 y 1.800 caracteres.
  - Varias citas por pregunta.
  - Algunas conversaciones delicadas.
  - Las secciones IV a VI se pasaron.

La mecánica actual no sirve para respuestas largas: la nota está pensada para
dos líneas. El cambio principal es **cómo se lee**, no cómo se juega.

## 2. Concepto: «El archivo de tus preguntas»

Ella fue haciendo preguntas a lo largo de los meses. Él las guardó, las ordenó
y por fin las responde.

- **La mesa** del capítulo actual se conserva: misma noche, mismo papel marfil,
  mismos sellos. Encima ya no hay tarjetas sueltas, sino **tres legajos**
  (paquetes de tarjetas atados con cinta y lacre), uno por sección.
- **Sus palabras van en su color** (lila, papel marfil, tinta violeta) y **las
  de él en el suyo** (verde). Es la regla del sistema visual: violeta = ella,
  verde = él.
- **Leer es el centro.** La respuesta se abre como una hoja de carta a pantalla
  completa, con la tipografía de la carta del capítulo VII y un ritmo tranquilo.
- **Sin espectáculo en lo delicado.** Ninguna tarjeta tiene efectos especiales
  por su tema. Las difíciles se tratan igual que las demás, con la misma
  sobriedad.

### Título

| Opción | Comentario |
|---|---|
| «Preguntas sin respuesta» (actual) | Ya no es exacto: muchas tenían respuesta y aquí se amplían |
| **«Todo lo que querías conocer de mí»** (recomendado) | Es el nombre que usaste para esta fase. El índice y la portada lo muestran |

## 3. Recorrido

```
Portada del capítulo (numeral IV)
  └─ La mesa: intro + tres legajos lacrados (I · II · III)
       └─ Abrir un legajo: la cinta se suelta y sus tarjetas se abren en abanico
            └─ Abrir una tarjeta
                 1. Gira → SUS PALABRAS (una o varias citas, matasellos con fecha y plataforma)
                 2. (opcional) «Entonces te dije» → su respuesta de aquel momento, literal
                 3. «Leer mi respuesta» → HOJA DE RESPUESTA a pantalla completa
                 4. «Guardar la tarjeta» → vuelve al abanico con sello dorado «Respondida»
       └─ Legajo completo → su lacre se imprime en dorado
  └─ Los tres legajos completos → se atan juntos → mensaje final (tuyo) → sello del capítulo
```

### 3.1 La mesa
- Intro breve (un texto de interfaz que puedes cambiar).
- Tres legajos, en vertical en el móvil y en fila en pantallas anchas. Cada uno
  lleva:
  - el lacre con su numeral (I, II, III);
  - el título de la sección;
  - el progreso («2 de 5»).
- Los tres legajos están disponibles desde el principio, en el orden que ella
  quiera. Se sugiere el I con un leve brillo dorado, como en el diario.

### 3.2 El legajo abierto
- La cinta se desata (animación de 600 ms) y las tarjetas se abren en abanico.
  Se reutiliza el componente `.qcard` con sus cuatro variantes (sello, lacre,
  cinta y matasellos).
- Cada tarjeta muestra un número de orden y un estado: «Cerrada», «Abierta» o
  «Respondida».
- «Volver a la mesa» cierra el legajo.

### 3.3 La tarjeta: sus palabras
- La tarjeta gira, igual que hoy. En la cara de atrás:
  - **Rótulo:** «Me preguntaste».
  - **Sus citas literales**, en Cormorant itálica, tinta violeta sobre marfil.
    Si hay varias, van separadas por un filete fino, en el orden en que las
    escribió.
  - **Matasellos** en la esquina con fecha y plataforma (p. ej. «3 · IV · 2026 —
    WhatsApp»). Es el único dato de contexto obligatorio.
- **Nota previa (opcional, la escribes tú):** una línea en gris humo antes de
  sus palabras, para las tarjetas que necesiten contexto (p. ej. las de
  conversaciones difíciles). Vacía por defecto. Yo no escribo ninguna.
- **«Entonces te dije» (opcional):** una tira pequeña, en verde apagado, con tu
  respuesta literal de aquel momento. Hace visible el «antes y ahora» sin adornarlo. Tú eliges en qué
  tarjetas aparece.

### 3.4 La hoja de respuesta
- Sube desde abajo y ocupa toda la pantalla en el móvil. En escritorio es una
  columna de 34rem centrada sobre la mesa oscurecida.
- Papel marfil, como la carta del capítulo VII:
  - rótulo «Mi respuesta» en verde;
  - un recuerdo de una línea con su pregunta principal arriba, para no perder
    el hilo;
  - los párrafos en Cormorant 1.2–1.3rem, con interlineado 1.65.
- Cada párrafo emerge (de desenfocado a nítido, 900 ms) al entrar en pantalla
  mientras ella desplaza, no todos a la vez.
- Una **guía verde** fina en el margen izquierdo crece con el desplazamiento:
  es la enredadera del diario convertida en indicador de lectura.
- Al llegar al final aparece «Guardar la tarjeta». La tarjeta solo cuenta como
  respondida si se llegó al final de la hoja (o se pulsó el botón, que está al
  final).
- Se puede cerrar en cualquier momento («Cerrar», o la tecla Esc). Si no se
  llegó al final, la tarjeta queda «Abierta».

### 3.5 El final
- Cuando las tarjetas de los tres legajos están respondidas:
  - los legajos se juntan y se atan con una sola cinta;
  - aparece tu mensaje final (`ch4.finale.text`, lo escribes tú);
  - el capítulo se completa (`ctx.complete()`) y llega el sello, como en los
    demás capítulos.
- Al releer el capítulo ya completado, todo está abierto y se puede leer en
  cualquier orden.

## 4. Qué tarjetas entran (propuesta)

Solo entra lo que tiene respuesta tuya en el documento de trabajo.

| Legajo | Tarjetas | Observaciones |
|---|---|---|
| I · Sobre el amor y las relaciones | I.1, I.2, I.3, I.4, I.5 | I.1 e I.5 vienen de conversaciones difíciles: ¿nota previa? |
| II · Mi mundo interior | II.1, II.2, II.3a, II.4 | En II.4 hay una frase por decidir |
| III · Tú, yo y lo que construimos | III.1, III.2, III.4a, III.4b | III.3 no tiene respuesta propia: se propone añadir su cita del 10-07 a la tarjeta III.2 |

**Total: 13 tarjetas.**

Hay dos cajones opcionales que el diseño admite pero que salen vacíos, porque
pasaste esas secciones:
- **«Pequeñas curiosidades»:** un cuarto legajo, más pequeño y sin lacre. Se
  añade solo si algún día respondes alguna.
- **«Lo que aún te debo»:** no se incluye. Las preguntas abiertas de la sección
  VI no aparecen en la web salvo que lo decidas.

## 5. Modelo de datos (`CONTENT.ch4`)

```js
ch4: {
  intro, instruction, …textos de interfaz…,
  sections: [
    { id: "amor", numeral: "I", title: "Sobre el amor y las relaciones",
      cards: [
        { id: "I.2",
          her: ["…cita literal…", "…otra cita…"],   // sus palabras, en orden
          when: "3 · IV · 2026", where: "WhatsApp",  // matasellos
          note: null,                                // nota previa opcional (tuya)
          then: null,                                // «Entonces te dije» opcional (literal)
          answer: ["párrafo 1", "párrafo 2", …] }    // tu respuesta, un elemento por párrafo
      ] },
    …
  ],
  extras: [],                                        // «Pequeñas curiosidades» (vacío)
  finale: { eyebrow, text },                         // tu mensaje final
}
```

- Las tarjetas se identifican por `id`, no por posición. Así se pueden añadir,
  quitar o reordenar sin perder lo leído.
- El estado se guarda en `ctx.state`: `opened: [ids]`, `read: [ids]`.
- El texto de las respuestas se copia del documento de trabajo **sin
  cambios**. Un script de comprobación verificará que cada respuesta y cada cita
  coinciden letra por letra con el documento.

## 6. Accesibilidad y rendimiento

- La hoja y la tarjeta son `<dialog>`: el foco queda atrapado, Esc cierra y el
  foco vuelve a la tarjeta que se abrió.
- Todo el texto es texto real, no imágenes. El matasellos tiene su texto
  accesible («Instagram, 17 de septiembre de 2026»).
- Con `prefers-reduced-motion`: no hay giros 3D, la cinta no se desata con
  animación y los párrafos aparecen sin desenfoque. Se conservan el orden y los
  fundidos.
- Objetivos táctiles de al menos 48 px. Contraste AA: en la hoja, la tinta
  violeta y la verde se oscurecen sobre el marfil.
- Sin dependencias ni recursos nuevos: CSS y JS propios y las tipografías ya
  incluidas.

## 7. Privacidad: decisión necesaria antes de construir

GitHub Pages es **público**: cualquiera con el enlace puede leer la web y su
código, y `content.js` se lee en texto plano. Este capítulo tendría:
- citas literales de ella;
- tus respuestas más íntimas, sobre tristeza, miedos y deseo.

| Opción | Qué implica |
|---|---|
| A. Publicarlo tal cual | Cualquiera con el enlace puede leerlo todo |
| **B. Cifrar solo el capítulo IV** (recomendado) | El texto va cifrado en el repositorio (AES-GCM con WebCrypto del navegador, sin servicios externos). Al entrar, ella escribe una palabra que solo conoce ella y el capítulo se descifra en su navegador. Sin la palabra, en el código solo hay texto ilegible. La palabra nunca se guarda en el repositorio |
| C. No publicarlo | Se lo enseñas en local o en tu dispositivo |

Con la opción B se añade un paso de entrada antes de la mesa: un pequeño
candado de lacre. La palabra tendrías que dársela tú, por ejemplo junto al
regalo físico.

## 8. Decisiones pendientes (tuyas)

1. Título: ¿«Todo lo que querías conocer de mí»?
2. Privacidad: ¿A, B o C?
3. ¿«Entonces te dije» en qué tarjetas? ¿En todas las que tenían respuesta
   previa, en algunas o en ninguna?
4. ¿Nota previa en I.1 e I.5? (la escribirías tú)
5. II.4: ¿la frase sensible señalada en el documento de trabajo va en la web?
6. Trato «tú/ella»: en I.5 y III.2 hay frases en tercera persona. ¿Se dejan
   tal cual o las ajustas tú?
7. III.3: ¿su cita del 10-07 se añade a la tarjeta III.2?
8. Mensaje final del capítulo (`ch4.finale.text`): lo escribes tú.

## 9. Construcción (después de aprobar)

1. Ampliar `CONTENT.ch4` con el modelo nuevo y copiar las 13 tarjetas del
   documento de trabajo, comprobadas con el script.
2. Reescribir `scripts/chapters/chapter-04.js` y su bloque en
   `styles/screens.css`. No se toca ningún otro capítulo.
3. Si eliges B: añadir el cifrado (un script local de Python para cifrar y el
   descifrado en el navegador) y el paso del candado.
4. Probar en móvil (375 px), tableta y escritorio, con teclado, lector de
   pantalla y movimiento reducido, y en `serve.py 8013 --subdir web-12`.
5. Actualizar el README (tabla de contenido personal) y
   `docs/pruebas-fase-8.md`.
