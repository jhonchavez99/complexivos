/**
 * Obsidian Second Brain -> Portal Spelling Bee Sync
 *
 * PRIVACY: Reads ONLY the public curriculum word list note:
 * "03 - Docencia (Unidad Educativa Maslow)/03 - Currículo, Libros y Exámenes/Lista de Spelling Bee - 7mo EGB (77 Palabras).md"
 * Never reads or exports any student, grade, or parent contact files.
 */

import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, '..');
const PORTAL_JSON_PATH = path.join(ROOT_DIR, 'app', 'public', 'data', 'portal-data.json');
const ENRICHED_TS_PATH = path.join(ROOT_DIR, 'app', 'src', 'data', 'maslowSpellingBee.ts');

const DEFAULT_VAULT = 'C:\\Users\\jhon_\\Desktop\\Segundo Cerebro\\Jhon Jairon';
const OBSIDIAN_VAULT_DIR = process.env.OBSIDIAN_VAULT_DIR?.trim() || DEFAULT_VAULT;
const WORD_LIST_REL = path.join(
  '03 - Docencia (Unidad Educativa Maslow)',
  '03 - Currículo, Libros y Exámenes',
  'Lista de Spelling Bee - 7mo EGB (77 Palabras).md'
);

const BLOCK_MAP = {
  '1': 'Technology',
  '2': 'Myths & Creatures',
  '3': 'Mystery & History',
  '4': 'Space & Transport',
  '5': 'Body & Health',
};

function cleanObsidianWord(raw) {
  let text = raw
    .replace(/\*\([^)]*\)\*/g, '') // strip italicized editorial notes like *(duplicada de #33)* or *(revisar: `tourist`)*
    .trim();

  // Apply official spelling correction noted in Obsidian (#57 turist -> tourist)
  if (text.toLowerCase() === 'turist') {
    return { word: 'tourist', variants: [] };
  }

  // Handle parenthetical plural notation: "harpy (harpies)" -> word "harpy", variants ["harpies", "harpy (harpies)"]
  const parenMatch = text.match(/^(.+?)\s*\(([^)]+)\)$/);
  if (parenMatch) {
    const base = parenMatch[1].trim();
    const alt = parenMatch[2].trim();
    return { word: base, variants: [alt, `${base} (${alt})`] };
  }

  return { word: text, variants: [] };
}

function parseObsidianWordList(markdown) {
  const lines = markdown.split(/\r?\n/);
  let currentCategory = 'Technology';
  const seen = new Set();
  const parsed = [];

  for (const line of lines) {
    const headingMatch = line.match(/^##\s+Bloque\s+(\d+)/i);
    if (headingMatch) {
      currentCategory = BLOCK_MAP[headingMatch[1]] || currentCategory;
      continue;
    }

    const itemMatch = line.match(/^(\d+)\.\s+(.+)$/);
    if (!itemMatch) continue;

    const num = parseInt(itemMatch[1], 10);
    const rawValue = itemMatch[2].trim();
    if (/duplicada/i.test(rawValue)) continue;

    const { word, variants } = cleanObsidianWord(rawValue);
    const key = word.toLowerCase();
    if (!word || seen.has(key)) continue;
    seen.add(key);

    parsed.push({
      num,
      palabra: word,
      categoria: currentCategory,
      variantesAceptadas: variants,
    });
  }

  return parsed;
}

async function extractMetadataLookup() {
  // Read rich definitions/examples/variants from app/src/data/maslowSpellingBee.ts
  const lookup = new Map();
  try {
    const source = await fs.readFile(ENRICHED_TS_PATH, 'utf8');
    const entryRegex =
      /\{\s*id:\s*'([^']+)'[\s\S]*?palabra:\s*'([^']+)'[\s\S]*?nivel:\s*'([^']+)'[\s\S]*?categoria:\s*'([^']+)'[\s\S]*?emoji:\s*'([^']+)'[\s\S]*?significado:\s*'([^']+)'[\s\S]*?ejemplo:\s*'([^']+)'[\s\S]*?ejemploOculto:\s*'([^']+)'([\s\S]*?)\}/g;
    let m;
    while ((m = entryRegex.exec(source)) !== null) {
      const tail = m[9] || '';
      const varMatch = tail.match(/variantesAceptadas:\s*\[([^\]]+)\]/);
      const variants = varMatch
        ? [...varMatch[1].matchAll(/'([^']+)'/g)].map((v) => v[1])
        : [];
      lookup.set(m[2].toLowerCase(), {
        id: m[1],
        palabra: m[2],
        nivel: m[3],
        categoria: m[4],
        emoji: m[5],
        significado: m[6],
        ejemplo: m[7],
        ejemploOculto: m[8],
        variantesAceptadas: variants,
      });
    }
  } catch {
    // Fallback if TS file not present
  }
  return lookup;
}

async function main() {
  const notePath = path.join(OBSIDIAN_VAULT_DIR, WORD_LIST_REL);

  let markdown;
  try {
    markdown = await fs.readFile(notePath, 'utf8');
  } catch (err) {
    console.warn(`[sync-obsidian] Obsidian word list not found at "${notePath}". Skipping.`);
    return;
  }

  const parsedWords = parseObsidianWordList(markdown);
  const metadataLookup = await extractMetadataLookup();

  const existingRaw = await fs.readFile(PORTAL_JSON_PATH, 'utf8');
  const portalData = JSON.parse(existingRaw);

  const enrichedWords = parsedWords.map((item) => {
    const meta = metadataLookup.get(item.palabra.toLowerCase());
    const canonicalWord = meta?.palabra || item.palabra;
    const maskedExample =
      meta?.ejemploOculto || `Listen carefully and spell the word *** correctly.`;
    const fullExample =
      meta?.ejemplo || `Listen carefully and spell the word ${canonicalWord} correctly.`;

    const mergedVariants = Array.from(
      new Set([...(meta?.variantesAceptadas || []), ...(item.variantesAceptadas || [])])
    );

    return {
      id: meta?.id || `maslow-${String(item.num).padStart(2, '0')}`,
      num: item.num,
      palabra: canonicalWord,
      cursos: ['7mo A', '7mo B'],
      nivel: meta?.nivel || 'Intermedio',
      categoria: item.categoria || meta?.categoria || 'General',
      emoji: meta?.emoji || '✨',
      significado:
        meta?.significado || `Official 7th Grade Spelling Bee word (${item.categoria}).`,
      ejemplo: fullExample,
      ejemploOculto: maskedExample,
      ...(mergedVariants.length > 0 ? { variantesAceptadas: mergedVariants } : {}),
    };
  });

  // Preserve any custom Notion words not already in Obsidian list
  const obsidianKeys = new Set(enrichedWords.map((w) => w.palabra.toLowerCase()));
  const extraNotionWords = (portalData.spellingBeeMaslow || []).filter(
    (w) =>
      w &&
      w.palabra &&
      !String(w.id || '').startsWith('maslow-') &&
      !obsidianKeys.has(w.palabra.toLowerCase())
  );

  portalData.spellingBeeMaslow = [...enrichedWords, ...extraNotionWords];
  portalData.meta = {
    ...portalData.meta,
    contestDate: portalData.meta?.contestDate || '2027-02-02T00:00:00',
    lastSyncedAt: new Date().toISOString(),
    source: 'obsidian+notion',
  };

  await fs.writeFile(PORTAL_JSON_PATH, `${JSON.stringify(portalData, null, 2)}\n`, 'utf8');
  console.log(
    `[sync-obsidian] Synced ${enrichedWords.length} Maslow 7th Grade words from Obsidian -> ${PORTAL_JSON_PATH}`
  );
}

main().catch((err) => {
  console.error('[sync-obsidian] Error:', err);
  process.exit(1);
});
