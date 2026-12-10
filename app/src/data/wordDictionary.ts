export interface WordEntry {
  word: string;
  pos: string;
  meaning: string;
  exampleEn: string;
  exampleEs: string;
  phonetic?: string;
}

/**
 * Diccionario bilingüe didáctico integrado (nivel 5to–7mo EGB).
 * Cubre 100% de las palabras de "Snowman" (Sia), el Tongue Twister del mes y vocabulario clave.
 */
const LOCAL_DICTIONARY: Record<string, WordEntry> = {
  "don't": {
    word: "don't",
    pos: 'Contracción (do + not)',
    meaning: 'No (auxiliar para negar o pedir que alguien no haga algo).',
    exampleEn: "Don't forget your English notebook today.",
    exampleEs: 'No olvides tu cuaderno de inglés hoy.',
  },
  cry: {
    word: 'cry',
    pos: 'Verbo',
    meaning: 'Llorar.',
    exampleEn: 'Please do not cry, everything will be okay.',
    exampleEs: 'Por favor no llores, todo estará bien.',
  },
  snowman: {
    word: 'snowman',
    pos: 'Sustantivo',
    meaning: 'Muñeco de nieve.',
    exampleEn: 'We built a big snowman in the garden during winter.',
    exampleEs: 'Construimos un gran muñeco de nieve en el jardín durante el invierno.',
  },
  not: {
    word: 'not',
    pos: 'Adverbio',
    meaning: 'No (sirve para negar una oración o frase).',
    exampleEn: 'It is not raining outside right now.',
    exampleEs: 'No está lloviendo afuera en este momento.',
  },
  in: {
    word: 'in',
    pos: 'Preposición',
    meaning: 'En / dentro de.',
    exampleEn: 'My pencils are in my backpack.',
    exampleEs: 'Mis lápices están dentro de mi mochila.',
  },
  front: {
    word: 'front',
    pos: 'Sustantivo',
    meaning: 'Frente / parte delantera ("in front of" = enfrente de).',
    exampleEn: 'The teacher stands in front of the class.',
    exampleEs: 'El profesor se para enfrente de la clase.',
  },
  of: {
    word: 'of',
    pos: 'Preposición',
    meaning: 'De (indica pertenencia, contenido o relación).',
    exampleEn: 'She drank a glass of cold water.',
    exampleEs: 'Ella bebió un vaso de agua fría.',
  },
  me: {
    word: 'me',
    pos: 'Pronombre',
    meaning: 'A mí / me.',
    exampleEn: 'Can you help me spell this word?',
    exampleEs: '¿Puedes ayudarme a deletrear esta palabra?',
  },
  "who'll": {
    word: "who'll",
    pos: 'Contracción (who + will)',
    meaning: 'Quién (en futuro: "¿quién va a...?").',
    exampleEn: "Who'll read the first sentence aloud?",
    exampleEs: '¿Quién leerá la primera oración en voz alta?',
  },
  catch: {
    word: 'catch',
    pos: 'Verbo',
    meaning: 'Atrapar / recoger algo en el aire.',
    exampleEn: 'Throw the ball and I will catch it!',
    exampleEs: '¡Lanza la pelota y yo la atraparé!',
  },
  your: {
    word: 'your',
    pos: 'Adjetivo posesivo',
    meaning: 'Tu / tus / su (de usted).',
    exampleEn: 'Write your name at the top of the page.',
    exampleEs: 'Escribe tu nombre en la parte superior de la página.',
  },
  tears: {
    word: 'tears',
    pos: 'Sustantivo (plural)',
    meaning: 'Lágrimas.',
    exampleEn: 'Happy tears rolled down her cheeks.',
    exampleEs: 'Lágrimas de alegría rodaron por sus mejillas.',
  },
  if: {
    word: 'if',
    pos: 'Conjunción',
    meaning: 'Si (condicional, para expresar una condición).',
    exampleEn: 'If you practice every day, you will improve fast.',
    exampleEs: 'Si practicas todos los días, mejorarás rápido.',
  },
  you: {
    word: 'you',
    pos: 'Pronombre',
    meaning: 'Tú / usted / ustedes.',
    exampleEn: 'You did a great job on your presentation!',
    exampleEs: '¡Hiciste un gran trabajo en tu presentación!',
  },
  "can't": {
    word: "can't",
    pos: 'Contracción (cannot)',
    meaning: 'No poder (no puede / no puedes).',
    exampleEn: "I can't find my ruler anywhere.",
    exampleEs: 'No puedo encontrar mi regla en ningún lado.',
  },
  darling: {
    word: 'darling',
    pos: 'Sustantivo / Cariñoso',
    meaning: 'Querido / querida / cariño.',
    exampleEn: 'Good morning, darling! Breakfast is ready.',
    exampleEs: '¡Buenos días, cariño! El desayuno está listo.',
  },
  leave: {
    word: 'leave',
    pos: 'Verbo',
    meaning: 'Irse / dejar / salir de un lugar.',
    exampleEn: 'We leave school at two o’clock.',
    exampleEs: 'Salimos de la escuela a las dos en punto.',
  },
  this: {
    word: 'this',
    pos: 'Determinante',
    meaning: 'Este / esta / esto.',
    exampleEn: 'This song is easy and fun to sing.',
    exampleEs: 'Esta canción es fácil y divertida de cantar.',
  },
  way: {
    word: 'way',
    pos: 'Sustantivo',
    meaning: 'Manera / forma / camino ("this way" = así / de esta manera).',
    exampleEn: 'I like the way you pronounce English words.',
    exampleEs: 'Me gusta la manera en que pronuncias las palabras en inglés.',
  },
  a: {
    word: 'a',
    pos: 'Artículo indefinido',
    meaning: 'Un / una.',
    exampleEn: 'I saw a rainbow after the storm.',
    exampleEs: 'Vi un arcoíris después de la tormenta.',
  },
  puddle: {
    word: 'puddle',
    pos: 'Sustantivo',
    meaning: 'Charco (pequeña acumulación de agua en el suelo).',
    exampleEn: 'The children jumped over a puddle after the rain.',
    exampleEs: 'Los niños saltaron sobre un charco después de la lluvia.',
  },
  water: {
    word: 'water',
    pos: 'Sustantivo',
    meaning: 'Agua.',
    exampleEn: 'Plants need sunlight and water to grow.',
    exampleEs: 'Las plantas necesitan luz solar y agua para crecer.',
  },
  hold: {
    word: 'hold',
    pos: 'Verbo',
    meaning: 'Sostener / abrazar / sujetar.',
    exampleEn: 'Hold my hand when we cross the street.',
    exampleEs: 'Sujeta mi mano cuando crucemos la calle.',
  },
  close: {
    word: 'close',
    pos: 'Adverbio / Adjetivo',
    meaning: 'Cerca / junto a (también significa "cerrar" como verbo).',
    exampleEn: 'Keep your friends close and be kind.',
    exampleEs: 'Mantén cerca a tus amigos y sé amable.',
  },
  baby: {
    word: 'baby',
    pos: 'Sustantivo',
    meaning: 'Bebé / cariño (forma afectuosa en canciones).',
    exampleEn: 'The baby smiled when she heard the music.',
    exampleEs: 'La bebé sonrió cuando escuchó la música.',
  },
  i: {
    word: 'I',
    pos: 'Pronombre',
    meaning: 'Yo (siempre se escribe con mayúscula en inglés).',
    exampleEn: 'I love learning new words in English.',
    exampleEs: 'Me encanta aprender nuevas palabras en inglés.',
  },
  want: {
    word: 'want',
    pos: 'Verbo',
    meaning: 'Querer / desear.',
    exampleEn: 'I want to visit the Galapagos Islands one day.',
    exampleEs: 'Quiero visitar las Islas Galápagos algún día.',
  },
  to: {
    word: 'to',
    pos: 'Preposición',
    meaning: 'A / hacia / para (también acompaña verbos en infinitivo).',
    exampleEn: 'We walk to the park every Sunday.',
    exampleEs: 'Caminamos hacia el parque todos los domingos.',
  },
  know: {
    word: 'know',
    pos: 'Verbo',
    meaning: 'Saber / conocer (la "k" inicial es muda: /noʊ/).',
    exampleEn: 'Do you know the capital of Ecuador?',
    exampleEs: '¿Sabes cuál es la capital de Ecuador?',
  },
  that: {
    word: 'that',
    pos: 'Conjunción / Pronombre',
    meaning: 'Que / ese / esa / aquello.',
    exampleEn: 'I know that practice makes progress.',
    exampleEs: 'Sé que la práctica logra progreso.',
  },
  "i'm": {
    word: "I'm",
    pos: 'Contracción (I + am)',
    meaning: 'Yo soy / yo estoy.',
    exampleEn: "I'm ready for the Spelling Bee!",
    exampleEs: '¡Estoy listo para el Spelling Bee!',
  },
  never: {
    word: 'never',
    pos: 'Adverbio de frecuencia',
    meaning: 'Nunca / jamás.',
    exampleEn: 'We never give up when a word is difficult.',
    exampleEs: 'Nunca nos rendimos cuando una palabra es difícil.',
  },
  leaving: {
    word: 'leaving',
    pos: 'Verbo (-ing)',
    meaning: 'Yéndose / partiendo / abandonando.',
    exampleEn: 'The school bus is leaving in five minutes.',
    exampleEs: 'El autobús escolar sale en cinco minutos.',
  },
  "'cause": {
    word: "'cause",
    pos: 'Contracción (because)',
    meaning: 'Porque (forma corta y coloquial usada en canciones).',
    exampleEn: "I wear a jacket 'cause it is cold today.",
    exampleEs: 'Uso chaqueta porque hace frío hoy.',
  },
  cause: {
    word: 'cause',
    pos: 'Contracción / Sustantivo',
    meaning: 'Porque (forma corta de "because") o "causa".',
    exampleEn: "I'm smiling 'cause I passed my quiz.",
    exampleEs: 'Estoy sonriendo porque aprobé mi prueba.',
  },
  'mrs.': {
    word: 'Mrs.',
    pos: 'Título',
    meaning: 'Señora (abreviatura formal antes de un apellido).',
    exampleEn: 'Mrs. Lopez teaches science on Mondays.',
    exampleEs: 'La señora López enseña ciencias los lunes.',
  },
  mrs: {
    word: 'Mrs.',
    pos: 'Título',
    meaning: 'Señora (abreviatura formal antes de un apellido).',
    exampleEn: 'Mrs. Snow loves winter weather.',
    exampleEs: 'La señora Nieve ama el clima de invierno.',
  },
  snow: {
    word: 'snow',
    pos: 'Sustantivo / Verbo',
    meaning: 'Nieve / nevar.',
    exampleEn: 'White snow covers the top of Cotopaxi.',
    exampleEs: 'La nieve blanca cubre la cima del Cotopaxi.',
  },
  "'til": {
    word: "'til",
    pos: 'Contracción (until)',
    meaning: 'Hasta (forma abreviada de "until").',
    exampleEn: "Let's study 'til five o'clock.",
    exampleEs: 'Estudiemos hasta las cinco en punto.',
  },
  til: {
    word: "'til",
    pos: 'Contracción (until)',
    meaning: 'Hasta (forma abreviada de "until").',
    exampleEn: 'Wait here ’til the rain stops.',
    exampleEs: 'Espera aquí hasta que deje de llover.',
  },
  death: {
    word: 'death',
    pos: 'Sustantivo',
    meaning: 'Muerte ("’til death" = para siempre / toda la vida).',
    exampleEn: 'In fairy tales, friends stay loyal ’til death.',
    exampleEs: 'En los cuentos de hadas, los amigos permanecen leales toda la vida.',
  },
  "we'll": {
    word: "we'll",
    pos: 'Contracción (we + will)',
    meaning: 'Nosotros/as vamos a... (futuro).',
    exampleEn: "We'll sing the song together on Friday.",
    exampleEs: 'Cantaremos la canción juntos el viernes.',
  },
  be: {
    word: 'be',
    pos: 'Verbo',
    meaning: 'Ser / estar.',
    exampleEn: 'Remember to be respectful with everyone.',
    exampleEs: 'Recuerda ser respetuoso con todos.',
  },
  freezing: {
    word: 'freezing',
    pos: 'Adjetivo / Verbo (-ing)',
    meaning: 'Helado / congelándose (muchísimo frío).',
    exampleEn: 'Take a scarf! It is freezing outside.',
    exampleEs: '¡Lleva una bufanda! Está helado afuera.',
  },
  yeah: {
    word: 'yeah',
    pos: 'Expresión',
    meaning: 'Sí (forma informal y musical de decir "yes").',
    exampleEn: 'Yeah! We finished the science project.',
    exampleEs: '¡Sí! Terminamos el proyecto de ciencias.',
  },
  are: {
    word: 'are',
    pos: 'Verbo (to be)',
    meaning: 'Eres / estás / son / están.',
    exampleEn: 'You are doing wonderfully in class.',
    exampleEs: 'Lo estás haciendo maravillosamente en clase.',
  },
  my: {
    word: 'my',
    pos: 'Adjetivo posesivo',
    meaning: 'Mi / mis.',
    exampleEn: 'My favorite subject is Science.',
    exampleEs: 'Mi materia favorita es Ciencias.',
  },
  home: {
    word: 'home',
    pos: 'Sustantivo',
    meaning: 'Hogar / casa (el lugar donde te sientes seguro).',
    exampleEn: 'I practice Spelling Bee at home with my family.',
    exampleEs: 'Practico Spelling Bee en casa con mi familia.',
  },
  for: {
    word: 'for',
    pos: 'Preposición',
    meaning: 'Para / por / durante.',
    exampleEn: 'This worksheet is for fifth grade.',
    exampleEs: 'Esta hoja de trabajo es para quinto grado.',
  },
  all: {
    word: 'all',
    pos: 'Determinante',
    meaning: 'Todo / toda / todos / todas.',
    exampleEn: 'All students brought their books today.',
    exampleEs: 'Todos los estudiantes trajeron sus libros hoy.',
  },
  seasons: {
    word: 'seasons',
    pos: 'Sustantivo (plural)',
    meaning: 'Estaciones del año (primavera, verano, otoño, invierno).',
    exampleEn: 'There are four seasons in many countries.',
    exampleEs: 'Hay cuatro estaciones en muchos países.',
  },
  so: {
    word: 'so',
    pos: 'Conjunción / Adverbio',
    meaning: 'Así que / entonces / tan.',
    exampleEn: 'It was cold, so I wore my sweater.',
    exampleEs: 'Hacía frío, así que me puse mi suéter.',
  },
  come: {
    word: 'come',
    pos: 'Verbo',
    meaning: 'Venir ("come on" = ¡vamos! / ¡ánimo!).',
    exampleEn: 'Come on, let’s practice one more time!',
    exampleEs: '¡Vamos, practiquemos una vez más!',
  },
  on: {
    word: 'on',
    pos: 'Preposición',
    meaning: 'Sobre / en ("come on" = ¡vamos!).',
    exampleEn: 'Put the textbook on your desk.',
    exampleEs: 'Pon el libro de texto sobre tu escritorio.',
  },
  "let's": {
    word: "let's",
    pos: 'Contracción (let + us)',
    meaning: '¡Vamos a...! (sirve para invitar o proponer algo juntos).',
    exampleEn: "Let's read the story together.",
    exampleEs: '¡Leamos la historia juntos!',
  },
  go: {
    word: 'go',
    pos: 'Verbo',
    meaning: 'Ir.',
    exampleEn: 'We go to the library every Tuesday.',
    exampleEs: 'Vamos a la biblioteca todos los martes.',
  },
  below: {
    word: 'below',
    pos: 'Preposición',
    meaning: 'Debajo de / bajo ("below zero" = bajo cero).',
    exampleEn: 'In winter, the temperature drops below zero.',
    exampleEs: 'En invierno, la temperatura baja de cero.',
  },
  zero: {
    word: 'zero',
    pos: 'Número / Sustantivo',
    meaning: 'Cero (0°C es el punto de congelación del agua).',
    exampleEn: 'Water freezes at zero degrees Celsius.',
    exampleEs: 'El agua se congela a cero grados Celsius.',
  },
  and: {
    word: 'and',
    pos: 'Conjunción',
    meaning: 'Y (conecta palabras u oraciones).',
    exampleEn: 'I study English and Science.',
    exampleEs: 'Estudio Inglés y Ciencias.',
  },
  hide: {
    word: 'hide',
    pos: 'Verbo',
    meaning: 'Esconder / esconderse.',
    exampleEn: 'The squirrel likes to hide acorns under the tree.',
    exampleEs: 'A la ardilla le gusta esconder bellotas debajo del árbol.',
  },
  from: {
    word: 'from',
    pos: 'Preposición',
    meaning: 'De / desde.',
    exampleEn: 'We are from Ecuador.',
    exampleEs: 'Somos de Ecuador.',
  },
  the: {
    word: 'the',
    pos: 'Artículo definido',
    meaning: 'El / la / los / las.',
    exampleEn: 'The sun shines brightly in the morning.',
    exampleEs: 'El sol brilla intensamente por la mañana.',
  },
  sun: {
    word: 'sun',
    pos: 'Sustantivo',
    meaning: 'Sol.',
    exampleEn: 'The sun gives light and heat to Earth.',
    exampleEs: 'El sol da luz y calor a la Tierra.',
  },
  love: {
    word: 'love',
    pos: 'Verbo / Sustantivo',
    meaning: 'Amar / encantar / amor.',
    exampleEn: 'I love spending time with my family.',
    exampleEs: 'Me encanta pasar tiempo con mi familia.',
  },
  forever: {
    word: 'forever',
    pos: 'Adverbio',
    meaning: 'Para siempre.',
    exampleEn: 'Good memories last forever.',
    exampleEs: 'Los buenos recuerdos duran para siempre.',
  },
  where: {
    word: 'where',
    pos: 'Adverbio / Conjunción',
    meaning: 'Donde / dónde.',
    exampleEn: 'This is the classroom where we learn English.',
    exampleEs: 'Esta es el aula donde aprendemos inglés.',
  },
  have: {
    word: 'have',
    pos: 'Verbo',
    meaning: 'Tener / pasarla bien ("have fun" = divertirse).',
    exampleEn: 'We always have fun during Spelling Bee.',
    exampleEs: 'Siempre nos divertimos durante el Spelling Bee.',
  },
  some: {
    word: 'some',
    pos: 'Determinante',
    meaning: 'Algo de / unos / algunos.',
    exampleEn: 'Let’s play some music while we draw.',
    exampleEs: 'Pongamos algo de música mientras dibujamos.',
  },
  fun: {
    word: 'fun',
    pos: 'Sustantivo',
    meaning: 'Diversión ("have fun" = divertirse).',
    exampleEn: 'Learning languages with songs is a lot of fun!',
    exampleEs: '¡Aprender idiomas con canciones es muy divertido!',
  },

  // Tongue twister words ("She sells seashells by the seashore...")
  she: {
    word: 'she',
    pos: 'Pronombre',
    meaning: 'Ella.',
    exampleEn: 'She practices pronunciation every afternoon.',
    exampleEs: 'Ella practica pronunciación todas las tardes.',
  },
  sells: {
    word: 'sells',
    pos: 'Verbo (3ª persona)',
    meaning: 'Vende (del verbo "sell" = vender).',
    exampleEn: 'That little shop sells fresh fruit.',
    exampleEs: 'Esa pequeña tienda vende fruta fresca.',
  },
  seashells: {
    word: 'seashells',
    pos: 'Sustantivo (plural)',
    meaning: 'Conchas marinas.',
    exampleEn: 'We collected colorful seashells on the beach.',
    exampleEs: 'Recolectamos conchas marinas de colores en la playa.',
  },
  by: {
    word: 'by',
    pos: 'Preposición',
    meaning: 'Junto a / cerca de / por.',
    exampleEn: 'They live in a small house by the ocean.',
    exampleEs: 'Viven en una casa pequeña junto al océano.',
  },
  seashore: {
    word: 'seashore',
    pos: 'Sustantivo',
    meaning: 'Orilla del mar / costa.',
    exampleEn: 'The waves softly hit the seashore.',
    exampleEs: 'Las olas golpean suavemente la orilla del mar.',
  },
  shells: {
    word: 'shells',
    pos: 'Sustantivo (plural)',
    meaning: 'Conchas / caparazones.',
    exampleEn: 'Turtles carry hard shells on their backs.',
    exampleEs: 'Las tortugas llevan caparazones duros en sus espaldas.',
  },
  surely: {
    word: 'surely',
    pos: 'Adverbio',
    meaning: 'Seguramente / sin duda.',
    exampleEn: 'If you study calmly, you will surely succeed.',
    exampleEs: 'Si estudias con calma, seguramente tendrás éxito.',
  },
};

export function normalizeLookupWord(raw: string): string {
  return raw
    .replace(/[’‘]/g, "'")
    .replace(/^[^a-zA-Z']+/, '')
    .replace(/[^a-zA-Z']+$/, '')
    .toLowerCase();
}

export function lookupLocalWord(raw: string): WordEntry | null {
  const cleaned = normalizeLookupWord(raw);
  if (!cleaned) return null;
  if (LOCAL_DICTIONARY[cleaned]) return LOCAL_DICTIONARY[cleaned];

  const withoutLeadingApostrophe = cleaned.replace(/^'+/, '');
  if (LOCAL_DICTIONARY[withoutLeadingApostrophe]) {
    return LOCAL_DICTIONARY[withoutLeadingApostrophe];
  }

  return null;
}

/**
 * Fallback en línea (gratuito, sin API key) para canciones futuras cargadas desde Notion.
 */
export async function lookupWordWithFallback(raw: string): Promise<WordEntry> {
  const local = lookupLocalWord(raw);
  if (local) return local;

  const cleaned = normalizeLookupWord(raw).replace(/^'+|'+$/g, '');
  const display = raw.replace(/^[^a-zA-Z'’]+|[^a-zA-Z'’]+$/g, '') || cleaned;

  try {
    const res = await fetch(
      `https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(cleaned)}`
    );
    if (res.ok) {
      const json = await res.json();
      const first = Array.isArray(json) ? json[0] : null;
      const firstMeaning = first?.meanings?.[0];
      const firstDef = firstMeaning?.definitions?.[0];

      if (firstDef?.definition) {
        return {
          word: first.word || display,
          pos: firstMeaning?.partOfSpeech || 'Palabra en inglés',
          meaning: firstDef.definition,
          exampleEn:
            firstDef.example || `Try using "${first.word || display}" in a short sentence today.`,
          exampleEs: 'Ejemplo de diccionario en inglés.',
          phonetic: first.phonetic || first.phonetics?.find((p: { text?: string }) => p.text)?.text,
        };
      }
    }
  } catch {
    // Graceful offline fallback below
  }

  return {
    word: display,
    pos: 'Vocabulario en inglés',
    meaning: `Palabra "${display}" de la canción del mes. Escúchala para practicar su pronunciación.`,
    exampleEn: `Listen carefully and repeat the word "${display}" aloud.`,
    exampleEs: `Escucha con atención y repite en voz alta la palabra "${display}".`,
  };
}

export function speakEnglish(text: string, rate = 0.92): void {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  try {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'en-GB';
    utterance.rate = rate;
    const voices = window.speechSynthesis.getVoices();
    const preferred =
      voices.find((v) => v.lang.toLowerCase().startsWith('en-gb')) ||
      voices.find((v) => v.lang.toLowerCase().startsWith('en-us')) ||
      voices.find((v) => v.lang.toLowerCase().startsWith('en'));
    if (preferred) utterance.voice = preferred;
    window.speechSynthesis.speak(utterance);
  } catch {
    // Speech synthesis unavailable in this browser
  }
}
