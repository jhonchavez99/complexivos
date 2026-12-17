export interface WordEntry {
  word: string;
  pos: string;
  meaning: string;
  spanish?: string;
  exampleEn: string;
  phonetic?: string;
}

declare global {
  interface Window {
    responsiveVoice?: {
      speak: (
        text: string,
        voice: string,
        params?: { rate?: number; pitch?: number; volume?: number; onend?: () => void }
      ) => void;
      cancel: () => void;
      voiceSupport?: () => boolean;
    };
  }
}

const LOCAL_DICTIONARY: Record<string, WordEntry> = {
  "don't": {
    word: "don't",
    pos: 'Contraction (do + not)',
    meaning: 'Used to make a negative sentence or ask someone not to do something.',
    spanish: 'no',
    exampleEn: "Don't forget your English notebook today.",
  },
  cry: {
    word: 'cry',
    pos: 'Verb',
    meaning: 'To shed tears from your eyes when sad or upset.',
    spanish: 'llorar',
    exampleEn: 'Please do not cry, everything will be alright.',
  },
  snowman: {
    word: 'snowman',
    pos: 'Noun',
    meaning: 'A figure of a person made out of snow.',
    spanish: 'muñeco de nieve',
    exampleEn: 'We built a tall snowman in the garden during winter.',
  },
  not: {
    word: 'not',
    pos: 'Adverb',
    meaning: 'Used to make a verb or statement negative.',
    spanish: 'no',
    exampleEn: 'It is not raining outside right now.',
  },
  in: {
    word: 'in',
    pos: 'Preposition',
    meaning: 'Inside a place, object, or space.',
    spanish: 'en / dentro de',
    exampleEn: 'My pencils are in my rucksack.',
  },
  front: {
    word: 'front',
    pos: 'Noun',
    meaning: 'The forward-facing side ("in front of" = ahead of someone or something).',
    spanish: 'frente / delante',
    exampleEn: 'The teacher stands in front of the class.',
  },
  of: {
    word: 'of',
    pos: 'Preposition',
    meaning: 'Shows belonging, material, or part of something.',
    spanish: 'de',
    exampleEn: 'She drank a glass of cold water.',
  },
  me: {
    word: 'me',
    pos: 'Pronoun',
    meaning: 'Refers to the person speaking as the object of a verb.',
    spanish: 'a mí / me',
    exampleEn: 'Can you help me spell this word?',
  },
  "who'll": {
    word: "who'll",
    pos: 'Contraction (who + will)',
    meaning: 'Short form of "who will", used to ask about the future.',
    spanish: 'quién va a...',
    exampleEn: "Who'll read the first sentence aloud?",
  },
  catch: {
    word: 'catch',
    pos: 'Verb',
    meaning: 'To grab or hold something that is moving through the air.',
    spanish: 'atrapar',
    exampleEn: 'Throw the ball and I will catch it!',
  },
  your: {
    word: 'your',
    pos: 'Possessive',
    meaning: 'Belonging to the person you are speaking to.',
    spanish: 'tu / tus',
    exampleEn: 'Write your name at the top of the page.',
  },
  tears: {
    word: 'tears',
    pos: 'Noun (plural)',
    meaning: 'Drops of salty water that fall from your eyes when crying.',
    spanish: 'lágrimas',
    exampleEn: 'Happy tears rolled down her cheeks.',
  },
  if: {
    word: 'if',
    pos: 'Conjunction',
    meaning: 'Introduces a condition ("on the condition that").',
    spanish: 'si (condicional)',
    exampleEn: 'If you practice every day, you will improve fast.',
  },
  you: {
    word: 'you',
    pos: 'Pronoun',
    meaning: 'Refers to the person or people being spoken to.',
    spanish: 'tú / ustedes',
    exampleEn: 'You did a brilliant job on your presentation!',
  },
  "can't": {
    word: "can't",
    pos: 'Contraction (cannot)',
    meaning: 'Not able to do something.',
    spanish: 'no poder',
    exampleEn: "I can't find my ruler anywhere.",
  },
  darling: {
    word: 'darling',
    pos: 'Noun',
    meaning: 'An affectionate word for someone you love very much.',
    spanish: 'querido / cariño',
    exampleEn: 'Good morning, darling! Breakfast is ready.',
  },
  leave: {
    word: 'leave',
    pos: 'Verb',
    meaning: 'To go away from a place or person.',
    spanish: 'irse / dejar',
    exampleEn: 'We leave school at two o’clock.',
  },
  this: {
    word: 'this',
    pos: 'Determiner',
    meaning: 'Points to a specific thing close to the speaker.',
    spanish: 'este / esta',
    exampleEn: 'This song is fun to sing in class.',
  },
  way: {
    word: 'way',
    pos: 'Noun',
    meaning: 'A manner, method, or path ("this way" = like this).',
    spanish: 'manera / camino',
    exampleEn: 'I like the way you pronounce English words.',
  },
  a: {
    word: 'a',
    pos: 'Article',
    meaning: 'Used before a singular noun starting with a consonant sound.',
    spanish: 'un / una',
    exampleEn: 'I saw a rainbow after the storm.',
  },
  puddle: {
    word: 'puddle',
    pos: 'Noun',
    meaning: 'A small pool of liquid, especially rainwater, on the ground.',
    spanish: 'charco',
    exampleEn: 'The children jumped over a puddle after the rain.',
  },
  water: {
    word: 'water',
    pos: 'Noun',
    meaning: 'A clear liquid that all living things need to survive.',
    spanish: 'agua',
    exampleEn: 'Plants need sunlight and water to grow.',
  },
  hold: {
    word: 'hold',
    pos: 'Verb',
    meaning: 'To keep or carry something in your hands or arms.',
    spanish: 'sostener / abrazar',
    exampleEn: 'Hold my hand when we cross the street.',
  },
  close: {
    word: 'close',
    pos: 'Adverb / Adjective',
    meaning: 'Near in distance or affection.',
    spanish: 'cerca',
    exampleEn: 'Keep your friends close and be kind.',
  },
  baby: {
    word: 'baby',
    pos: 'Noun',
    meaning: 'A very young child, or an affectionate name used in songs.',
    spanish: 'bebé / cariño',
    exampleEn: 'The baby smiled when she heard the music.',
  },
  i: {
    word: 'I',
    pos: 'Pronoun',
    meaning: 'Refers to yourself (always written with a capital letter).',
    spanish: 'yo',
    exampleEn: 'I enjoy learning new words in English.',
  },
  want: {
    word: 'want',
    pos: 'Verb',
    meaning: 'To wish for or desire something.',
    spanish: 'querer',
    exampleEn: 'I want to visit London one day.',
  },
  to: {
    word: 'to',
    pos: 'Preposition',
    meaning: 'Shows direction or introduces the base form of a verb.',
    spanish: 'a / hacia / para',
    exampleEn: 'We walk to the park every Sunday.',
  },
  know: {
    word: 'know',
    pos: 'Verb',
    meaning: 'To have information or understanding in your mind (silent "k").',
    spanish: 'saber / conocer',
    exampleEn: 'Do you know the capital of the United Kingdom?',
  },
  that: {
    word: 'that',
    pos: 'Conjunction / Pronoun',
    meaning: 'Connects two parts of a sentence or points to something.',
    spanish: 'que / ese',
    exampleEn: 'I know that daily practice helps a lot.',
  },
  "i'm": {
    word: "I'm",
    pos: 'Contraction (I + am)',
    meaning: 'Short form of "I am".',
    spanish: 'yo soy / estoy',
    exampleEn: "I'm ready for the Spelling Bee!",
  },
  never: {
    word: 'never',
    pos: 'Adverb',
    meaning: 'Not at any time.',
    spanish: 'nunca',
    exampleEn: 'We never give up when a word is tricky.',
  },
  leaving: {
    word: 'leaving',
    pos: 'Verb (-ing)',
    meaning: 'Going away or departing from a place.',
    spanish: 'yéndose / saliendo',
    exampleEn: 'The school bus is leaving in five minutes.',
  },
  "'cause": {
    word: "'cause",
    pos: 'Contraction (because)',
    meaning: 'Informal short form of "because", often used in songs.',
    spanish: 'porque',
    exampleEn: "I wear a coat 'cause it is cold today.",
  },
  cause: {
    word: 'cause',
    pos: 'Contraction / Noun',
    meaning: 'Short for "because", or the reason something happens.',
    spanish: 'porque / causa',
    exampleEn: "I'm smiling 'cause I passed my quiz.",
  },
  'mrs.': {
    word: 'Mrs.',
    pos: 'Title',
    meaning: 'A polite title used before a married woman’s surname.',
    spanish: 'señora',
    exampleEn: 'Mrs. Lopez teaches science on Mondays.',
  },
  mrs: {
    word: 'Mrs.',
    pos: 'Title',
    meaning: 'A polite title used before a married woman’s surname.',
    spanish: 'señora',
    exampleEn: 'Mrs. Snow loves winter weather.',
  },
  snow: {
    word: 'snow',
    pos: 'Noun / Verb',
    meaning: 'Soft white ice crystals that fall from the sky in cold weather.',
    spanish: 'nieve / nevar',
    exampleEn: 'White snow covers the mountain peaks.',
  },
  "'til": {
    word: "'til",
    pos: 'Contraction (until)',
    meaning: 'Short form of "until" (up to a certain point in time).',
    spanish: 'hasta',
    exampleEn: "Let's study 'til five o'clock.",
  },
  til: {
    word: "'til",
    pos: 'Contraction (until)',
    meaning: 'Short form of "until" (up to a certain point in time).',
    spanish: 'hasta',
    exampleEn: "Wait here 'til the rain stops.",
  },
  death: {
    word: 'death',
    pos: 'Noun',
    meaning: 'The end of life ("\'til death" = forever).',
    spanish: 'muerte',
    exampleEn: 'In classic tales, loyal friends stay true ’til death.',
  },
  "we'll": {
    word: "we'll",
    pos: 'Contraction (we + will)',
    meaning: 'Short form of "we will", expressing a future action.',
    spanish: 'nosotros vamos a...',
    exampleEn: "We'll sing the song together on Friday.",
  },
  be: {
    word: 'be',
    pos: 'Verb',
    meaning: 'To exist or have a certain state or quality.',
    spanish: 'ser / estar',
    exampleEn: 'Remember to be kind to everyone.',
  },
  freezing: {
    word: 'freezing',
    pos: 'Adjective / Verb',
    meaning: 'Extremely cold (at or below 0°C).',
    spanish: 'helado / congelándose',
    exampleEn: 'Take a scarf! It is freezing outside.',
  },
  yeah: {
    word: 'yeah',
    pos: 'Interjection',
    meaning: 'An informal way of saying "yes".',
    spanish: 'sí',
    exampleEn: 'Yeah! We finished the science project.',
  },
  are: {
    word: 'are',
    pos: 'Verb (to be)',
    meaning: 'Present form of "be" used with you, we, and they.',
    spanish: 'eres / estás / son',
    exampleEn: 'You are doing wonderfully in class.',
  },
  my: {
    word: 'my',
    pos: 'Possessive',
    meaning: 'Belonging to the speaker.',
    spanish: 'mi / mis',
    exampleEn: 'My favourite subject is Science.',
  },
  home: {
    word: 'home',
    pos: 'Noun',
    meaning: 'The place where you live and feel safe.',
    spanish: 'hogar / casa',
    exampleEn: 'I practice Spelling Bee at home with my family.',
  },
  for: {
    word: 'for',
    pos: 'Preposition',
    meaning: 'Intended to be given to, or lasting a period of time.',
    spanish: 'para / por',
    exampleEn: 'This worksheet is for 7th Grade.',
  },
  all: {
    word: 'all',
    pos: 'Determiner',
    meaning: 'Every single one; the whole amount.',
    spanish: 'todo / todos',
    exampleEn: 'All students brought their books today.',
  },
  seasons: {
    word: 'seasons',
    pos: 'Noun (plural)',
    meaning: 'The four periods of the year: spring, summer, autumn, and winter.',
    spanish: 'estaciones del año',
    exampleEn: 'There are four seasons in the year.',
  },
  so: {
    word: 'so',
    pos: 'Conjunction / Adverb',
    meaning: 'Therefore, or to a great degree.',
    spanish: 'así que / tan',
    exampleEn: 'It was cold, so I wore my jumper.',
  },
  come: {
    word: 'come',
    pos: 'Verb',
    meaning: 'To move towards someone ("come on" = let’s go / hurry up).',
    spanish: 'venir',
    exampleEn: 'Come on, let’s practice one more time!',
  },
  on: {
    word: 'on',
    pos: 'Preposition',
    meaning: 'Resting upon a surface ("come on" = let’s go!).',
    spanish: 'sobre / en',
    exampleEn: 'Put the textbook on your desk.',
  },
  "let's": {
    word: "let's",
    pos: 'Contraction (let + us)',
    meaning: 'Used to make a friendly suggestion for a group.',
    spanish: 'vamos a...',
    exampleEn: "Let's read the story together.",
  },
  go: {
    word: 'go',
    pos: 'Verb',
    meaning: 'To move or travel to another place.',
    spanish: 'ir',
    exampleEn: 'We go to the library every Tuesday.',
  },
  below: {
    word: 'below',
    pos: 'Preposition',
    meaning: 'Lower than a level or temperature ("below zero" = under 0°C).',
    spanish: 'debajo de / bajo',
    exampleEn: 'In winter, the temperature drops below zero.',
  },
  zero: {
    word: 'zero',
    pos: 'Number',
    meaning: 'The number 0 (water freezes at zero degrees Celsius).',
    spanish: 'cero',
    exampleEn: 'Water freezes at zero degrees Celsius.',
  },
  and: {
    word: 'and',
    pos: 'Conjunction',
    meaning: 'Joins words or ideas together.',
    spanish: 'y',
    exampleEn: 'I study English and Science.',
  },
  hide: {
    word: 'hide',
    pos: 'Verb',
    meaning: 'To go or put something where it cannot be seen.',
    spanish: 'esconder',
    exampleEn: 'The squirrel likes to hide acorns under the tree.',
  },
  from: {
    word: 'from',
    pos: 'Preposition',
    meaning: 'Shows the starting point or origin.',
    spanish: 'de / desde',
    exampleEn: 'Hide from the bright afternoon sun.',
  },
  the: {
    word: 'the',
    pos: 'Definite Article',
    meaning: 'Points to a specific person, place, or thing.',
    spanish: 'el / la / los / las',
    exampleEn: 'The sun shines brightly in the morning.',
  },
  sun: {
    word: 'sun',
    pos: 'Noun',
    meaning: 'The star that gives light and warmth to Earth.',
    spanish: 'sol',
    exampleEn: 'The sun rises in the east every morning.',
  },
  love: {
    word: 'love',
    pos: 'Verb / Noun',
    meaning: 'To care deeply for someone or enjoy something very much.',
    spanish: 'amar / encantar',
    exampleEn: 'I love spending time with my family.',
  },
  forever: {
    word: 'forever',
    pos: 'Adverb',
    meaning: 'For all future time; always.',
    spanish: 'para siempre',
    exampleEn: 'Good memories last forever.',
  },
  where: {
    word: 'where',
    pos: 'Adverb / Conjunction',
    meaning: 'In or to a particular place.',
    spanish: 'donde',
    exampleEn: 'This is the classroom where we learn English.',
  },
  have: {
    word: 'have',
    pos: 'Verb',
    meaning: 'To own, hold, or experience ("have fun" = enjoy yourself).',
    spanish: 'tener / pasarla bien',
    exampleEn: 'We always have fun during Spelling Bee.',
  },
  some: {
    word: 'some',
    pos: 'Determiner',
    meaning: 'An unspecified amount or number.',
    spanish: 'algo de / algunos',
    exampleEn: 'Let’s play some music while we draw.',
  },
  fun: {
    word: 'fun',
    pos: 'Noun',
    meaning: 'Enjoyment, amusement, or playful happiness.',
    spanish: 'diversión',
    exampleEn: 'Learning English with songs is great fun!',
  },

  // Tongue twister words
  she: {
    word: 'she',
    pos: 'Pronoun',
    meaning: 'Refers to a female person or animal.',
    spanish: 'ella',
    exampleEn: 'She practices pronunciation every afternoon.',
  },
  sells: {
    word: 'sells',
    pos: 'Verb (3rd person)',
    meaning: 'Gives something to someone in exchange for money.',
    spanish: 'vende',
    exampleEn: 'That little shop sells fresh fruit.',
  },
  seashells: {
    word: 'seashells',
    pos: 'Noun (plural)',
    meaning: 'Empty hard shells of sea creatures found on a beach.',
    spanish: 'conchas marinas',
    exampleEn: 'We collected colourful seashells on the beach.',
  },
  by: {
    word: 'by',
    pos: 'Preposition',
    meaning: 'Next to or very close to.',
    spanish: 'junto a / cerca de',
    exampleEn: 'They live in a cottage by the sea.',
  },
  seashore: {
    word: 'seashore',
    pos: 'Noun',
    meaning: 'The land along the edge of the sea; the coast.',
    spanish: 'orilla del mar',
    exampleEn: 'The waves softly hit the seashore.',
  },
  shells: {
    word: 'shells',
    pos: 'Noun (plural)',
    meaning: 'Hard protective outer coverings of animals such as turtles or snails.',
    spanish: 'conchas / caparazones',
    exampleEn: 'Turtles carry hard shells on their backs.',
  },
  surely: {
    word: 'surely',
    pos: 'Adverb',
    meaning: 'Certainly; without any doubt.',
    spanish: 'seguramente',
    exampleEn: 'If you study calmly, you will surely succeed.',
  },
  christmas: {
    word: 'Christmas',
    pos: 'Noun',
    meaning: 'The holiday celebrated on December 25th with gifts, lights, and family.',
    spanish: 'Navidad',
    exampleEn: 'Our school prepares a special Christmas programme every December.',
  },
  calendar: {
    word: 'calendar',
    pos: 'Noun',
    meaning: 'A chart or box showing the days, weeks, and months of the year.',
    spanish: 'calendario',
    exampleEn: 'I open one small door on my Advent calendar each morning.',
  },
  is: {
    word: 'is',
    pos: 'Verb (to be)',
    meaning: 'Third-person singular present form of the verb "be".',
    spanish: 'es / está',
    exampleEn: 'This holiday poem is fun to read aloud.',
  },
  sweet: {
    word: 'sweet',
    pos: 'Adjective / Noun',
    meaning: 'Having a sugary taste, or a small piece of candy.',
    spanish: 'dulce / caramelo',
    exampleEn: 'Not a single sweet stays in the jar for long.',
  },
  behind: {
    word: 'behind',
    pos: 'Preposition',
    meaning: 'At the back of or hidden on the far side of something.',
    spanish: 'detrás de',
    exampleEn: 'There is a chocolate hidden behind each little door.',
  },
  each: {
    word: 'each',
    pos: 'Determiner',
    meaning: 'Every single one in a group, considered separately.',
    spanish: 'cada',
    exampleEn: 'Each student gets one turn to spell the word.',
  },
  door: {
    word: 'door',
    pos: 'Noun',
    meaning: 'A hinged panel or small flap that opens into a room or space.',
    spanish: 'puerta',
    exampleEn: 'Open door number twelve on the Christmas calendar!',
  },
  tasty: {
    word: 'tasty',
    pos: 'Adjective',
    meaning: 'Having a very pleasant and delicious flavour.',
    spanish: 'sabroso / delicioso',
    exampleEn: 'These homemade gingerbread biscuits are really tasty.',
  },
  treat: {
    word: 'treat',
    pos: 'Noun',
    meaning: 'A special snack, sweet, or enjoyable surprise.',
    spanish: 'golosina / gusto especial',
    exampleEn: 'Hot chocolate is a wonderful winter treat.',
  },
  when: {
    word: 'when',
    pos: 'Conjunction / Adverb',
    meaning: 'At the time that something happens.',
    spanish: 'cuando',
    exampleEn: 'When December arrives, we decorate the classroom.',
  },
  arrives: {
    word: 'arrives',
    pos: 'Verb',
    meaning: 'Reaches a place or begins to happen.',
    spanish: 'llega',
    exampleEn: 'Everyone smiles when the school bus arrives on time.',
  },
  single: {
    word: 'single',
    pos: 'Adjective',
    meaning: 'Only one; not even one when used with "not a".',
    spanish: 'solo / único',
    exampleEn: 'She did not make a single spelling mistake today.',
  },
  survives: {
    word: 'survives',
    pos: 'Verb',
    meaning: 'Continues to exist or remains untouched.',
    spanish: 'sobrevive / queda',
    exampleEn: 'Not a single cookie survives after recess!',
  },
  eat: {
    word: 'eat',
    pos: 'Verb',
    meaning: 'To put food in your mouth, chew it, and swallow it.',
    spanish: 'comer',
    exampleEn: 'Try not to eat all your sweets at once.',
  },
  at: {
    word: 'at',
    pos: 'Preposition',
    meaning: 'Used to express time, place, or a fixed phrase like "at once".',
    spanish: 'en / a',
    exampleEn: 'Our English class starts at half past seven.',
  },
  once: {
    word: 'once',
    pos: 'Adverb',
    meaning: 'One single time; "at once" means all together at the same time.',
    spanish: 'una vez / de una sola vez',
    exampleEn: 'Eating all the chocolates at once is very tempting!',
  },
  favourite: {
    word: 'favourite',
    pos: 'Adjective / Noun',
    meaning: 'Liked more than all the others (British spelling of "favorite").',
    spanish: 'favorito',
    exampleEn: 'Snowman is our favourite song of the month.',
  },
  cheat: {
    word: 'cheat',
    pos: 'Noun / Verb',
    meaning: 'A playful trick or breaking a rule to get something early.',
    spanish: 'trampa / picardía',
    exampleEn: 'Opening two calendar doors early is a cheeky holiday cheat!',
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
          pos: firstMeaning?.partOfSpeech || 'Word',
          meaning: firstDef.definition,
          exampleEn:
            firstDef.example || `Try using "${first.word || display}" in a short sentence today.`,
          phonetic:
            first.phonetic || first.phonetics?.find((p: { text?: string }) => p.text)?.text,
        };
      }
    }
  } catch {
    // Graceful offline fallback
  }

  return {
    word: display,
    pos: 'Vocabulary',
    meaning: `Vocabulary word "${display}". Listen to the pronunciation and repeat it aloud.`,
    exampleEn: `Listen carefully and repeat the word "${display}" aloud.`,
  };
}

export type SpeechAccent = 'UK' | 'US';

const ACCENT_STORAGE_KEY = 'maslow_spelling_accent_v1';

export function loadSpeechAccent(): SpeechAccent {
  if (typeof window === 'undefined') return 'UK';
  try {
    return localStorage.getItem(ACCENT_STORAGE_KEY) === 'US' ? 'US' : 'UK';
  } catch {
    return 'UK';
  }
}

export function saveSpeechAccent(accent: SpeechAccent): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(ACCENT_STORAGE_KEY, accent);
  } catch {
    // ignore storage errors
  }
}

function pickStrictUKVoice(voices: SpeechSynthesisVoice[]): SpeechSynthesisVoice | null {
  if (!voices || voices.length === 0) return null;

  const preferredNames = [
    'google uk english female',
    'google uk english male',
    'microsoft libby',
    'microsoft sonia',
    'microsoft ryan',
    'microsoft hazel',
    'microsoft george',
    'microsoft susan',
    'serena',
    'daniel',
    'martha',
    'kate',
    'arthur',
  ];

  for (const target of preferredNames) {
    const match = voices.find((v) => v.name.toLowerCase().includes(target));
    if (match) return match;
  }

  const exactEnGB = voices.find((v) => v.lang.toLowerCase().replace('_', '-') === 'en-gb');
  if (exactEnGB) return exactEnGB;

  const anyUK = voices.find(
    (v) =>
      v.lang.toLowerCase().includes('gb') ||
      v.name.toLowerCase().includes('uk') ||
      v.name.toLowerCase().includes('british') ||
      v.name.toLowerCase().includes('united kingdom')
  );
  return anyUK || null;
}

function pickStrictUSVoice(voices: SpeechSynthesisVoice[]): SpeechSynthesisVoice | null {
  if (!voices || voices.length === 0) return null;

  const preferredNames = [
    'google us english',
    'microsoft aria',
    'microsoft jenny',
    'microsoft guy',
    'microsoft zira',
    'microsoft david',
    'samantha',
    'alex',
  ];

  for (const target of preferredNames) {
    const match = voices.find((v) => v.name.toLowerCase().includes(target));
    if (match) return match;
  }

  const exactEnUS = voices.find((v) => v.lang.toLowerCase().replace('_', '-') === 'en-us');
  if (exactEnUS) return exactEnUS;

  const anyUS = voices.find(
    (v) =>
      v.lang.toLowerCase().includes('us') ||
      v.name.toLowerCase().includes('united states') ||
      v.name.toLowerCase().includes('american')
  );
  return anyUS || null;
}

let cachedUKVoice: SpeechSynthesisVoice | null = null;
let cachedUSVoice: SpeechSynthesisVoice | null = null;

function refreshUKVoiceCache(): SpeechSynthesisVoice | null {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return null;
  const voices = window.speechSynthesis.getVoices();
  if (voices.length > 0) {
    cachedUKVoice = pickStrictUKVoice(voices);
  }
  return cachedUKVoice;
}

function refreshUSVoiceCache(): SpeechSynthesisVoice | null {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return null;
  const voices = window.speechSynthesis.getVoices();
  if (voices.length > 0) {
    cachedUSVoice = pickStrictUSVoice(voices);
  }
  return cachedUSVoice;
}

function refreshVoiceCaches(): void {
  refreshUKVoiceCache();
  refreshUSVoiceCache();
}

if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
  refreshVoiceCaches();
  window.speechSynthesis.addEventListener?.('voiceschanged', refreshVoiceCaches);
}

let activeUtteranceRef: SpeechSynthesisUtterance | null = null;

/**
 * Pronounces text in the selected English accent ('UK' or 'US').
 * Primary: ResponsiveVoice ("UK English Female" or "US English Female").
 * Fallback: Web Speech API locked to en-GB or en-US voice.
 * Optional onEnd callback fires once when speech ends (with safety timeout so UI never freezes).
 */
export function speakWithAccent(
  text: string,
  accent: SpeechAccent = 'UK',
  rate = 0.92,
  onEnd?: () => void
): void {
  if (typeof window === 'undefined' || !text.trim()) {
    onEnd?.();
    return;
  }

  let settled = false;
  let safetyTimer: number | null = null;
  const finish = () => {
    if (settled) return;
    settled = true;
    if (safetyTimer !== null) {
      window.clearTimeout(safetyTimer);
      safetyTimer = null;
    }
    onEnd?.();
  };

  if (onEnd) {
    const estimatedMs = Math.max(2400, Math.min(8000, text.length * 140 + 1200));
    safetyTimer = window.setTimeout(finish, estimatedMs);
  }

  const rvVoice = accent === 'US' ? 'US English Female' : 'UK English Female';
  const targetLang = accent === 'US' ? 'en-US' : 'en-GB';

  // 1. Primary via ResponsiveVoice
  if (
    window.responsiveVoice &&
    typeof window.responsiveVoice.speak === 'function' &&
    (!window.responsiveVoice.voiceSupport || window.responsiveVoice.voiceSupport())
  ) {
    try {
      window.responsiveVoice.cancel();
      window.responsiveVoice.speak(text, rvVoice, {
        rate,
        pitch: 1,
        volume: 1,
        ...(onEnd ? { onend: finish } : {}),
      });
      return;
    } catch {
      // Fall through to Web Speech API
    }
  }

  // 2. Strict Web Speech API fallback
  if ('speechSynthesis' in window) {
    const speakNow = () => {
      try {
        window.speechSynthesis.cancel();
        const utterance = new SpeechSynthesisUtterance(text);
        activeUtteranceRef = utterance;
        utterance.lang = targetLang;
        utterance.rate = rate;
        const selectedVoice = accent === 'US' ? refreshUSVoiceCache() : refreshUKVoiceCache();
        if (selectedVoice) {
          utterance.voice = selectedVoice;
          utterance.lang = selectedVoice.lang || targetLang;
        }
        if (onEnd) {
          utterance.onend = () => {
            if (activeUtteranceRef === utterance) activeUtteranceRef = null;
            finish();
          };
          utterance.onerror = () => {
            if (activeUtteranceRef === utterance) activeUtteranceRef = null;
            finish();
          };
        }
        window.speechSynthesis.speak(utterance);
      } catch {
        finish();
      }
    };

    if (window.speechSynthesis.getVoices().length === 0) {
      let spoken = false;
      const runOnce = () => {
        if (spoken) return;
        spoken = true;
        speakNow();
      };
      window.speechSynthesis.addEventListener?.('voiceschanged', runOnce, { once: true });
      window.setTimeout(runOnce, 250);
    } else {
      speakNow();
    }
    return;
  }

  finish();
}

export function speakUK(text: string, rate = 0.92, onEnd?: () => void): void {
  speakWithAccent(text, 'UK', rate, onEnd);
}

export function speakUS(text: string, rate = 0.92, onEnd?: () => void): void {
  speakWithAccent(text, 'US', rate, onEnd);
}

export function stopSpeakingUK(): void {
  if (typeof window === 'undefined') return;
  try {
    window.responsiveVoice?.cancel();
  } catch {
    // ignore
  }
  try {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  } catch {
    // ignore
  }
}

export const stopSpeaking = stopSpeakingUK;
export const speakEnglish = speakUK;
