/* =============================================================
   WEB 12 · content.js
   ÚNICO lugar donde viven los textos, enlaces y recursos.
   Para cambiar una frase, cámbiala aquí y en ningún otro sitio.

   Convención:
     { value: "…", editable: true }  → texto PROVISIONAL. En pantalla
                                       aparece marcado como "editable".
                                       Cuando escribas el tuyo, deja
                                       solo el texto: "Mi frase".
     null                            → contenido que todavía no existe
                                       (la interfaz lo oculta o desactiva).
   ============================================================= */

export const CONTENT = {
  meta: {
    title: "WEB 12",
    recipient: "Niña Caramelo",
  },

  /* ---- Pantalla de inicio --------------------------------------- */
  home: {
    firstVisitCta: "Abrir la invitación",
    returnCta: "Continuar",
    returnNote: "{chapter} te espera",          // {chapter} se sustituye solo
    allDoneNote: "Todos los sellos están abiertos",
    soundHint: "Con sonido, si puedes",
  },

  /* ---- Prólogo: la invitación ------------------------------------ */
  prologue: {
    envelopeTo: "Para",
    recipient: "Niña Caramelo",
    envelopeHint: "Rompe el lacre",
    eyebrow: "Una invitación",
    // Texto narrativo provisional (no es un mensaje personal).
    text: {
      value: "Este diario tiene siete sellos. Cada uno guarda algo, y solo se abre cuando el anterior ha sido descubierto.",
      editable: true,
    },
    signature: { value: "— Firma", editable: true },
    cta: "Comenzar",
  },

  /* ---- Diario (índice) -------------------------------------------- */
  journal: {
    eyebrow: "Índice",
    title: "El diario",
    lead: { value: "Sigue la enredadera. Ella sabe hasta dónde has llegado.", editable: true },
    progress: "{n} de {total} sellos descubiertos",
    continueLabel: "Continuar",
    allDone: "Todos los sellos están abiertos",
    prologueLink: "Releer la invitación",
    closingLink: "Ir al final",
    resetLabel: "Empezar de nuevo",
    status: {
      locked: "Sellado",
      available: "Te espera",
      completed: "Descubierto",
    },
    lockedMessage: "Este sello todavía no se abre.",
  },

  /* ---- Capítulos ---------------------------------------------------
     Títulos del brief. "icon" = grabado del sello al completarlo.
     El contenido propio de cada capítulo se añadirá en su fase. */
  chapters: [
    { id: "ch1", numeral: "I",   title: "Las cosas que florecen",  icon: "flower" },
    { id: "ch2", numeral: "II",  title: "Un pequeño compañero",    icon: "cloud"  },
    { id: "ch3", numeral: "III", title: "Lo que quedó pendiente",  icon: "ticket" },
    { id: "ch4", numeral: "IV",  title: "Preguntas sin respuesta", icon: "card"   },
    { id: "ch5", numeral: "V",   title: "El significado del 12",   icon: "twelve" },
    { id: "ch6", numeral: "VI",  title: "Siempre conectados",      icon: "pin"    },
    { id: "ch7", numeral: "VII", title: "Lo que quería decirte",   icon: "letter" },
  ],

  /* ---- Capítulo I · Las cosas que florecen -------------------------
     La dedicatoria acompaña al ramo físico: la escribes tú. */
  ch1: {
    intro: "Antes de que llegue el ramo, deja que crezca uno aquí.",
    start: "Sembrar la semilla",
    hint: "Toca la tierra para sembrar",
    dedicationEyebrow: "Para ti",
    dedication: {
      value: "Aquí irá tu dedicatoria del ramo. Edítala en scripts/data/content.js → ch1.dedication.",
      editable: true,
    },
    replay: "Verla crecer de nuevo",
    canvasLabel: "Un ramo de lirios violeta crece y se abre",
  },

  /* ---- Capítulo II · Un pequeño compañero ---------------------------
     Representación original y alusiva: una constelación, no imágenes de
     la serie. Las pistas y el acertijo hablan del personaje; el mensaje
     final y la frase de la entrega son tuyos. */
  ch2: {
    intro: "Esta vez la pista no está en la tierra. Está en el cielo.",
    instruction: "Aparta las nubes para descubrir quién viaja entre ellas.",
    cloudLabel: "Apartar la nube {n}",
    cluesTitle: "Pistas",
    clues: [
      "Tiene seis patas y ninguna prisa.",          // nube 1 → patas
      "Lleva una flecha dibujada en la frente.",    // nube 2 → cabeza
      "Le bastan dos palabras para despegar.",      // nube 3 → lomo y cola
    ],
    riddle: {
      question: "¿Qué le dirías para que despegue?",
      placeholder: "Escribe las dos palabras",
      submit: "Decírselo",
      // Se comparan sin mayúsculas, tildes, espacios ni signos.
      answers: ["yip yip"],
      wrong: "Las nubes no se mueven todavía.",
      hints: ["Son dos palabras iguales.", "Cada una tiene tres letras y empieza por «y»."],
      reveal: "Ver la respuesta",
      revealed: "Era «yip yip».",
    },
    name: "Apa",
    nameEyebrow: "Tu pequeño compañero",
    message: {
      value: "Aquí irá tu mensaje sobre Apa. Edítalo en scripts/data/content.js → ch2.message.",
      editable: true,
    },
    gift: {
      value: "Aquí irá la frase que acompaña la entrega del peluche (ch2.gift).",
      editable: true,
    },
    // Foto TUYA del peluche para la revelación (opcional). No uses imágenes
    // de la serie: GitHub Pages es público.
    photo: null,          // p. ej. "assets/images/apa.webp"
    photoAlt: "Apa, el peluche",
    skyLabel: "Cielo nocturno con nubes y una constelación escondida",
  },

  /* ---- Capítulo III · Lo que quedó pendiente ------------------------
     Hechos del brief: la deuda de un vaso de palomitas, una camiseta,
     una tarjeta y el estreno que no se pudo compartir. Todo lo que diga
     algo en tu nombre queda editable. */
  ch3: {
    ticket: {
      eyebrow: "Entrada",
      film: "Spider-Man: Brand New Day",
      show: "Función de estreno",
      fields: [["Sala", "—"], ["Fila", "—"], ["Asiento", "—"]],
      status: "Función pendiente",
      stub: "Talón",
      tearHint: "Desliza el talón para entrar",
      tearButton: "Cortar el talón",
    },
    intro: "El estreno llegó, pero la función se quedó esperando.",
    roomLead: "En la sala quedaron tres cosas pendientes.",
    next: "Siguiente",
    reelLabel: "Pendiente {n} de {total}",
    popcorn: {
      title: "La deuda",
      lead: "Un vaso de palomitas sigue sin pagarse.",
      action: "Hacer palomitas",
      progress: "{n} de {total}",
      voucherTitle: "Vale por un vaso de palomitas",
      voucherNote: {
        value: "Escribe aquí las condiciones de la deuda: quién la paga, cuándo y de qué tamaño es el vaso (ch3.popcorn.voucherNote).",
        editable: true,
      },
      claim: "Guardar el vale",
      claimed: "Vale guardado",
    },
    shirt: {
      title: "La camiseta",
      lead: "Estaba preparada para ese día.",
      action: "Desdoblarla",
      caption: {
        value: "Aquí irá lo que quieras contar de la camiseta (ch3.shirt.caption).",
        editable: true,
      },
      photo: null,          // p. ej. "assets/images/camiseta.webp"
      photoAlt: "La camiseta",
    },
    card: {
      title: "La tarjeta",
      lead: "También esperaba su momento.",
      action: "Abrir la tarjeta",
      text: {
        value: "Aquí irá lo que dice la tarjeta, o una foto de ella (ch3.card.text / ch3.card.photo).",
        editable: true,
      },
      photo: null,
      photoAlt: "La tarjeta",
    },
    finale: {
      eyebrow: "Fin de la función",
      title: "La función sigue pendiente",
      text: {
        value: "Aquí irá tu mensaje para cerrar el capítulo (ch3.finale.text).",
        editable: true,
      },
    },
  },

  /* ---- Capítulo IV · Preguntas sin respuesta ------------------------
     Preguntas REALES que ella te hizo y TUS respuestas. Aquí solo hay
     huecos marcados: no se ha inventado ninguna.
     Para añadir o quitar tarjetas, añade o quita elementos de "cards";
     la escena se adapta sola (el aspecto de cada tarjeta varía con su
     posición: sello, lacre, cinta o matasellos). */
  ch4: {
    intro: "Algunas preguntas se quedaron esperando su respuesta. Aquí están, guardadas.",
    instruction: "Toca una tarjeta para abrirla.",
    cardLabel: "Tarjeta {n} de {total}",
    stateClosed: "Cerrada",
    stateOpen: "Abierta",
    stateAnswered: "Respondida",
    questionEyebrow: "Me preguntaste",
    answerEyebrow: "Mi respuesta",
    reveal: "Leer la respuesta",
    close: "Guardar la tarjeta",
    progress: "{n} de {total} respondidas",
    finale: {
      eyebrow: "Todas respondidas",
      text: {
        value: "Aquí irá tu mensaje para cerrar el capítulo (ch4.finale.text).",
        editable: true,
      },
    },
    cards: [
      {
        question: { value: "Pregunta 1: escribe aquí la pregunta real (ch4.cards[0].question).", editable: true },
        answer:   { value: "Respuesta 1: escribe aquí tu respuesta (ch4.cards[0].answer).", editable: true },
      },
      {
        question: { value: "Pregunta 2: escribe aquí la pregunta real (ch4.cards[1].question).", editable: true },
        answer:   { value: "Respuesta 2: escribe aquí tu respuesta (ch4.cards[1].answer).", editable: true },
      },
      {
        question: { value: "Pregunta 3: escribe aquí la pregunta real (ch4.cards[2].question).", editable: true },
        answer:   { value: "Respuesta 3: escribe aquí tu respuesta (ch4.cards[2].answer).", editable: true },
      },
      {
        question: { value: "Pregunta 4: escribe aquí la pregunta real (ch4.cards[3].question).", editable: true },
        answer:   { value: "Respuesta 4: escribe aquí tu respuesta (ch4.cards[3].answer).", editable: true },
      },
    ],
  },

  /* ---- Capítulo V · El significado del 12 ---------------------------
     Las tres operaciones son del brief. Su significado (la fecha o el
     acontecimiento de cada una) y el porqué del nombre los escribes tú. */
  ch5: {
    intro: "El 12 se puede formar de muchas maneras. Tres de ellas guardan algo.",
    instruction: "Une dos fragmentos del calendario que juntos sumen 12.",
    tileLabel: "Fragmento {n}",
    wrong: "Esos dos no suman 12.",
    progress: "{n} de {total} descubiertas",
    pairs: [
      {
        a: 3, b: 9,
        label: null,     // p. ej. una fecha corta, "3 · 9", si quieres mostrarla
        meaning: { value: "Aquí irá qué significa 3 + 9 (ch5.pairs[0].meaning).", editable: true },
      },
      {
        a: 6, b: 6,
        label: null,
        meaning: { value: "Aquí irá qué significa 6 + 6 (ch5.pairs[1].meaning).", editable: true },
      },
      {
        a: 4, b: 8,
        label: null,
        meaning: { value: "Aquí irá qué significa 4 + 8 (ch5.pairs[2].meaning).", editable: true },
      },
    ],
    // Fragmentos que no forman 12 con ningún otro (dan algo de juego).
    // Elige números que no completen 12 con los de arriba ni entre sí.
    decoys: [5, 10],
    whyEyebrow: "Por qué WEB 12",
    why: {
      value: "Aquí irá por qué la web se llama WEB 12 (ch5.why).",
      editable: true,
    },
    compositionLabel: "Las tres sumas que forman el 12",
  },

  /* ---- Capítulo VI · Siempre conectados -----------------------------
     Presentación de Mamaster GPS, la app Android que hiciste.
     La descripción, el propósito y las capturas son tuyos.
     DESCARGA: el botón y el QR solo aparecen si download.url es un
     enlace https. Si lo dejas en null, ambos quedan desactivados.
     El QR se genera en el navegador a partir de esa misma URL, así que
     al cambiar el enlace el QR cambia solo. */
  ch6: {
    intro: "Esta vez el regalo no se envuelve: se instala.",
    connect: {
      instruction: "Mantén pulsado para unir los dos puntos.",
      button: "Conectar",
      holding: "Buscando señal…",
      connected: "Conectados",
      tapHint: "Mantén pulsado un momento",
      mapLabel: "Mapa con dos puntos que se conectan",
    },
    app: {
      eyebrow: "Aplicación Android",
      name: "Mamaster GPS",
      tagline: { value: "Una creación personal. Un pequeño regalo tecnológico.", editable: true },
      description: {
        value: "Aquí irá la descripción definitiva de Mamaster GPS (ch6.app.description).",
        editable: true,
      },
      purposeTitle: "Para qué sirve",
      purpose: {
        value: "Aquí irá el propósito de la aplicación, contado por ti (ch6.app.purpose).",
        editable: true,
      },
      // Representación ilustrada mientras no haya capturas reales.
      mockNote: "Ilustración, no es una captura de la app",
      // Capturas REALES de la app, p. ej. ["assets/images/app/1.webp", …]
      screenshots: [],
      screenshotAlt: "Captura de Mamaster GPS {n}",
      screenshotsPending: "Capturas pendientes",
    },
    download: {
      title: "Instálala",
      qrHint: "Escanéalo con el móvil Android",
      qrLabel: "Código QR para descargar Mamaster GPS",
      button: "Descargar el APK",
      unavailable: "Descarga pendiente: el enlace todavía no está listo",
      note: "Android pedirá permiso para instalar aplicaciones de origen desconocido.",
      // Enlace facilitado en el brief. Los enlaces directos de MediaFire
      // (downloadNNNN.mediafire.com/…) suelen caducar: si deja de
      // funcionar, sustitúyelo por uno estable (p. ej. GitHub Releases).
      url: "https://download1514.mediafire.com/t3svcx7cnhsgJeLr3VvPIQL09jN0xzDirn276r5C6KEXcX1Ry91Xg9861w_TJnhTTxvNse29mWs9TfncTl2KDz_8FOCL_WL-7XmGLJcqjgeghRtCDrAdCeNGJUqdGfULlJZcMTAakMS4MiC7Hag-q6QkmkztpWTjc4l1bjcwP8oK/tohoc6z7ih5zeri/app-debug.apk",
    },
  },

  /* ---- Capítulo VII · Lo que quería decirte -------------------------
     El cierre. La carta, el mensaje, el secreto y la sorpresa son
     TUYOS: aquí solo hay huecos marcados como editables.
     Recorrido: transición → carta → capítulo secreto (clave de la tinta
     invisible + lámpara violeta) → mensaje final → sorpresa en persona. */
  ch7: {
    transition: {
      lines: ["Seis sellos abiertos.", "Falta el último."],
      skip: "Saltar",
    },
    envelope: {
      to: "Para",
      hint: "Rompe el lacre",
    },
    letter: {
      date: { value: "Fecha o lugar (ch7.letter.date)", editable: true },
      greeting: { value: "Saludo (ch7.letter.greeting)", editable: true },
      // Un elemento por párrafo: añade o quita los que necesites.
      body: [
        { value: "Primer párrafo de tu carta (ch7.letter.body[0]).", editable: true },
        { value: "Segundo párrafo (ch7.letter.body[1]).", editable: true },
        { value: "Tercer párrafo (ch7.letter.body[2]).", editable: true },
      ],
      closing: { value: "Despedida (ch7.letter.closing)", editable: true },
      signature: { value: "Firma", editable: true },
      // Posdata que conecta la carta con la pista física en tinta invisible.
      postscript: {
        value: "P. D.: Hay algo escrito que no se ve a simple vista. Búscalo con luz violeta (ch7.letter.postscript).",
        editable: true,
      },
      readLabel: "Carta leída",
    },
    secret: {
      eyebrow: "Capítulo secreto",
      title: "Lo que no se ve",
      lead: "Este sello solo se abre con lo que encontraste bajo la luz violeta.",
      placeholder: "Escribe lo que encontraste",
      submit: "Abrir el sello",
      wrong: "El sello no reconoce esa palabra.",
      // ⚠ PROVISIONAL: la clave debe coincidir con lo que escribas en
      // tinta invisible en la pista física. Se compara sin mayúsculas,
      // tildes, espacios ni signos. Puedes aceptar varias.
      answers: ["violeta"],
      lampHint: "Mueve la luz sobre el papel",
      lampButton: "Encender la lámpara",
      found: "Lo encontraste",
      message: {
        value: "Aquí irá el mensaje secreto que se revela con la luz violeta (ch7.secret.message).",
        editable: true,
      },
      paperLabel: "Papel con un mensaje escrito en tinta invisible",
    },
    message: {
      eyebrow: "Lo que quería decirte",
      text: {
        value: "Aquí irá tu mensaje personal final (ch7.message.text).",
        editable: true,
      },
    },
    // No describas aquí la sorpresa: el código es público.
    surprise: {
      eyebrow: "Una última cosa",
      text: {
        value: "La última sorpresa no cabe en una pantalla. (ch7.surprise.text)",
        editable: true,
      },
    },
  },

  /* ---- Al completar un capítulo ------------------------------------ */
  chapterEnd: {
    eyebrow: "Sello descubierto",
    next: "Continuar",
    toJournal: "Volver al diario",
    toClosing: "Ir al final",
    revisit: "Ya descubriste este capítulo",
  },

  /* ---- Cierre ------------------------------------------------------ */
  closing: {
    eyebrow: "Fin del diario",
    title: { value: "Gracias por llegar hasta aquí", editable: true },
    text: { value: "Aquí irá tu texto de cierre del diario (closing.text).", editable: true },
    toJournal: "Volver al diario",
    toHome: "Volver al inicio",
  },

  /* ---- Reinicio ---------------------------------------------------- */
  reset: {
    title: "¿Empezar de nuevo?",
    body: "Se borrará el progreso guardado en este dispositivo: los sellos abiertos y todo lo descubierto en cada capítulo. No se puede deshacer.",
    confirm: "Sí, borrar el progreso",
    cancel: "Cancelar",
    done: "El diario vuelve a estar sellado.",
  },

  /* ---- Música y sonido --------------------------------------------- */
  audio: {
    // Ruta relativa a un archivo AUTORIZADO, p. ej. "assets/audio/tema.mp3".
    // Mientras sea null no se reproduce música y el panel lo indica.
    src: null,
    title: null,
    panelTitle: "Sonido",
    musicLabel: "Música",
    noMusic: "Sin archivo",
    volumeLabel: "Volumen",
    muteLabel: "Silenciar todo",
    unmuteLabel: "Activar sonido",
  },
};

/* Utilidad: rellena {claves} en una plantilla. */
export function fill(template, vars) {
  return template.replace(/\{(\w+)\}/g, (_, k) => vars[k] ?? "");
}
