/**
 * Sincronización segura Notion -> JSON estático + caché local de archivos imprimibles.
 *
 * PRIVACIDAD: Este script consulta ÚNICAMENTE las bases públicas definidas aquí
 * (Avisos para Padres, Recursos y Material Didáctico, Spelling Bee — Maslow,
 * Rutina del Mes, Información y Contacto, y Planificación general).
 * Nunca accede a bases privadas de estudiantes ni calificaciones.
 */

import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, '..');
const OUTPUT_JSON = path.join(ROOT_DIR, 'app', 'public', 'data', 'portal-data.json');
const DOWNLOADS_DIR = path.join(ROOT_DIR, 'app', 'public', 'recursos');

const NOTION_TOKEN = (process.env.NOTION_API_KEY || process.env.NOTION_TOKEN || '').trim();
const NOTION_VERSION = '2022-06-28';

const CONFIG = {
  avisosDbId: process.env.NOTION_AVISOS_DB_ID || '432b8d3c-21c4-8136-a2c7-cd1577a93b8b',
  recursosDbId: process.env.NOTION_RECURSOS_DB_ID || '432b8d3c-21c4-81a4-86ff-f98d47b86ee8',
  contactoDbId: process.env.NOTION_CONTACTO_DB_ID || '432b8d3c-21c4-8102-b2fc-c9570269a2be',
  maslowBeeDbId: process.env.NOTION_MASLOW_BEE_DB_ID || '432b8d3c-21c4-8134-b50c-f99f9af7150c',
  rutinaDbId: process.env.NOTION_RUTINA_DB_ID || '445b8d3c-21c4-81c1-a61a-fb61b5b12f00',
  planificacionDbId: process.env.NOTION_PLANIFICACION_DB_ID || '42bb8d3c-21c4-8066-9a51-c46074dbe16b',
  studentsDbId: process.env.NOTION_STUDENTS_DB_ID || '435b8d3c-21c4-8111-b78d-cc637c9dcf33',
  spellingBeeUrl: process.env.SPELLING_BEE_URL || 'https://jhonchavez99.github.io/',
};

function normalizeKey(str) {
  return String(str || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

function findProp(properties, ...candidates) {
  if (!properties) return null;
  const wanted = candidates.map(normalizeKey);
  for (const [key, value] of Object.entries(properties)) {
    if (wanted.includes(normalizeKey(key))) {
      return value;
    }
  }
  return null;
}

function readTitle(prop) {
  if (!prop || prop.type !== 'title') return '';
  return (prop.title || []).map((t) => t.plain_text || '').join('').trim();
}

function readRichText(prop) {
  if (!prop) return '';
  if (prop.type === 'rich_text') {
    return (prop.rich_text || []).map((t) => t.plain_text || '').join('').trim();
  }
  if (prop.type === 'title') return readTitle(prop);
  return '';
}

function readSelect(prop) {
  if (!prop || prop.type !== 'select') return '';
  return prop.select?.name || '';
}

function readMultiSelect(prop) {
  if (!prop || prop.type !== 'multi_select') return [];
  return (prop.multi_select || []).map((o) => o.name).filter(Boolean);
}

function readCheckbox(prop) {
  if (!prop || prop.type !== 'checkbox') return false;
  return Boolean(prop.checkbox);
}

function readDate(prop) {
  if (!prop || prop.type !== 'date') return null;
  return prop.date?.start || null;
}

function readUrl(prop) {
  if (!prop || prop.type !== 'url') return null;
  return prop.url || null;
}

function readNumber(prop, fallback = 999) {
  if (!prop || prop.type !== 'number' || typeof prop.number !== 'number') return fallback;
  return prop.number;
}

function readFiles(prop) {
  if (!prop || prop.type !== 'files') return [];
  return prop.files || [];
}

function sanitizeFilename(name) {
  return String(name || 'recurso.pdf')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-zA-Z0-9._-]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 80);
}

async function notionFetch(endpoint, options = {}) {
  const res = await fetch(`https://api.notion.com/v1${endpoint}`, {
    ...options,
    headers: {
      Authorization: `Bearer ${NOTION_TOKEN}`,
      'Notion-Version': NOTION_VERSION,
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
  });

  if (!res.ok) {
    const body = await res.text().catch(() => '');
    throw new Error(`Notion API ${res.status} en ${endpoint}: ${body.slice(0, 240)}`);
  }

  return res.json();
}

async function queryDatabaseAll(databaseId, label) {
  const results = [];
  let startCursor = undefined;

  try {
    do {
      const payload = startCursor ? { start_cursor: startCursor, page_size: 100 } : { page_size: 100 };
      const data = await notionFetch(`/databases/${databaseId}/query`, {
        method: 'POST',
        body: JSON.stringify(payload),
      });
      results.push(...(data.results || []));
      startCursor = data.has_more ? data.next_cursor : undefined;
    } while (startCursor);
    console.log(`[sync-notion] ${label}: ${results.length} filas leídas.`);
    return results;
  } catch (err) {
    console.warn(`[sync-notion] Aviso al leer "${label}" (${databaseId}): ${err.message}`);
    return null;
  }
}

async function cacheNotionFile(pageId, fileObj, keptFiles) {
  const shortId = pageId.replace(/-/g, '').slice(0, 10);

  if (fileObj.type === 'external' && fileObj.external?.url) {
    return {
      url: fileObj.external.url,
      name: fileObj.name || 'recurso',
      esLocal: false,
    };
  }

  if (fileObj.type === 'file' && fileObj.file?.url) {
    const safeName = sanitizeFilename(fileObj.name || 'material.pdf');
    const filename = `${shortId}-${safeName}`;
    const destPath = path.join(DOWNLOADS_DIR, filename);

    try {
      const res = await fetch(fileObj.file.url);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const arrayBuffer = await res.arrayBuffer();
      await fs.mkdir(DOWNLOADS_DIR, { recursive: true });
      await fs.writeFile(destPath, Buffer.from(arrayBuffer));
      keptFiles.add(filename);
      console.log(`[sync-notion] Archivo cacheado: app/public/recursos/${filename}`);
      return {
        url: `./recursos/${filename}`,
        name: fileObj.name || safeName,
        esLocal: true,
      };
    } catch (err) {
      console.warn(`[sync-notion] Error al descargar adjunto "${fileObj.name}": ${err.message}`);
      return null;
    }
  }

  return null;
}

async function cleanupUnusedCachedFiles(keptFiles) {
  try {
    const entries = await fs.readdir(DOWNLOADS_DIR);
    for (const file of entries) {
      if (file === '.gitkeep') continue;
      if (!keptFiles.has(file)) {
        await fs.unlink(path.join(DOWNLOADS_DIR, file));
        console.log(`[sync-notion] Archivo obsoleto eliminado: app/public/recursos/${file}`);
      }
    }
  } catch {
    // Directory may not exist yet
  }
}

async function loadExistingSnapshot() {
  try {
    const raw = await fs.readFile(OUTPUT_JSON, 'utf8');
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

async function main() {
  if (!NOTION_TOKEN) {
    console.log(
      '[sync-notion] NOTION_TOKEN no está definido. Se conserva app/public/data/portal-data.json actual sin cambios.'
    );
    return;
  }

  const existing = await loadExistingSnapshot();

  const [avisosRaw, recursosRaw, contactoRaw, maslowRaw, planRaw, studentsRaw] =
    await Promise.all([
      queryDatabaseAll(CONFIG.avisosDbId, 'Avisos para Padres'),
      queryDatabaseAll(CONFIG.recursosDbId, 'Recursos y Material Didáctico'),
      queryDatabaseAll(CONFIG.contactoDbId, 'Información y Contacto'),
      queryDatabaseAll(CONFIG.maslowBeeDbId, 'Spelling Bee — Maslow'),
      queryDatabaseAll(CONFIG.planificacionDbId, 'Planificación y Progreso de Clases'),
      queryDatabaseAll(CONFIG.studentsDbId, 'Estudiantes — Maslow (2026-2027)'),
    ]);

  const avisos =
    avisosRaw === null
      ? existing?.avisos || []
      : avisosRaw
          .filter((page) => readCheckbox(findProp(page.properties, 'Publicado')))
          .map((page) => {
            const cursos = readMultiSelect(findProp(page.properties, 'Curso', 'Cursos'));
            return {
              id: page.id,
              titulo: readTitle(findProp(page.properties, 'Titulo', 'Title', 'Nombre')) || 'Aviso',
              cursos: cursos.length ? cursos : ['Todos'],
              categoria: readSelect(findProp(page.properties, 'Categoria', 'Tipo')) || 'General',
              fecha:
                readDate(findProp(page.properties, 'Fecha')) ||
                page.created_time?.slice(0, 10) ||
                null,
              resumen: readRichText(findProp(page.properties, 'Resumen', 'Descripcion', 'Detalle')),
              enlace: readUrl(findProp(page.properties, 'Enlace', 'URL', 'Link')),
              fijado: readCheckbox(findProp(page.properties, 'Fijado', 'Destacado')),
            };
          });

  const keptFiles = new Set();
  let recursos = existing?.recursos || [];
  if (recursosRaw !== null) {
    recursos = [];
    for (const page of recursosRaw) {
      if (!readCheckbox(findProp(page.properties, 'Publicado'))) continue;
      const files = readFiles(findProp(page.properties, 'Archivo', 'Archivos', 'PDF'));
      const enlaceExterno = readUrl(
        findProp(page.properties, 'Enlace', 'Enlace Externo', 'URL', 'Link')
      );

      let cachedFile = null;
      if (files.length > 0) {
        cachedFile = await cacheNotionFile(page.id, files[0], keptFiles);
      }

      const cursos = readMultiSelect(findProp(page.properties, 'Curso', 'Cursos'));
      recursos.push({
        id: page.id,
        titulo:
          readTitle(findProp(page.properties, 'Titulo', 'Title', 'Nombre')) || 'Material',
        cursos: cursos.length ? cursos : ['Todos'],
        materia: readSelect(findProp(page.properties, 'Materia', 'Area')) || 'English',
        tipo: readSelect(findProp(page.properties, 'Tipo')) || 'Material Didactico',
        archivoUrl: cachedFile?.url || null,
        archivoNombre: cachedFile?.name || null,
        enlaceExterno,
        descripcion: readRichText(findProp(page.properties, 'Descripcion', 'Resumen', 'Notas')),
        fecha:
          readDate(findProp(page.properties, 'Fecha')) || page.created_time?.slice(0, 10) || null,
        esLocal: Boolean(cachedFile?.esLocal),
      });
    }
    await cleanupUnusedCachedFiles(keptFiles);
  }

  const contacto =
    contactoRaw === null
      ? existing?.contacto || []
      : contactoRaw
          .filter((page) => readCheckbox(findProp(page.properties, 'Publicado')))
          .map((page) => ({
            id: page.id,
            elemento:
              readTitle(findProp(page.properties, 'Elemento', 'Titulo', 'Nombre')) || 'Información',
            tipo: readSelect(findProp(page.properties, 'Tipo', 'Categoria')) || 'Contacto',
            detalle: readRichText(findProp(page.properties, 'Detalle', 'Descripcion', 'Resumen')),
            enlace: readUrl(findProp(page.properties, 'Enlace', 'URL', 'Link')),
            orden: readNumber(findProp(page.properties, 'Orden'), 99),
          }))
          .sort((a, b) => a.orden - b.orden);

  const notionMaslowWords =
    maslowRaw === null
      ? []
      : maslowRaw
          .filter((page) => readCheckbox(findProp(page.properties, 'Publicado')))
          .map((page) => {
            const cursos = readMultiSelect(findProp(page.properties, 'Curso', 'Cursos'));
            return {
              id: page.id,
              palabra: readTitle(findProp(page.properties, 'Palabra', 'Word', 'Titulo')),
              cursos: cursos.length ? cursos : ['7mo A', '7mo B'],
              nivel: readSelect(findProp(page.properties, 'Nivel')) || 'Intermedio',
              significado: readRichText(findProp(page.properties, 'Significado', 'Meaning')),
              ejemplo: readRichText(findProp(page.properties, 'Ejemplo', 'Example')),
            };
          })
          .filter((item) => item.palabra.length > 0);

  // Preserve Obsidian-synced Maslow words and merge any additional Notion rows cleanly
  const existingObsidianWords = (existing?.spellingBeeMaslow || []).filter((w) =>
    String(w?.id || '').startsWith('maslow-')
  );
  const existingKeys = new Set(existingObsidianWords.map((w) => w.palabra.toLowerCase()));
  const spellingBeeMaslow =
    maslowRaw === null
      ? existing?.spellingBeeMaslow || []
      : [
          ...existingObsidianWords,
          ...notionMaslowWords.filter((w) => !existingKeys.has(w.palabra.toLowerCase())),
        ];

  let rutinaRaw = await queryDatabaseAll(CONFIG.rutinaDbId, 'Monthly Song & Tongue Twister');
  if (rutinaRaw === null && CONFIG.rutinaDbId !== '445b8d3c-21c4-81c1-a61a-fb61b5b12f00') {
    rutinaRaw = await queryDatabaseAll(
      '445b8d3c-21c4-81c1-a61a-fb61b5b12f00',
      'Monthly Song & Tongue Twister (fallback)'
    );
  }

  let rutinasMensuales = existing?.rutinasMensuales || [];
  let rutinaMensual = existing?.rutinaMensual || null;
  if (rutinaRaw !== null) {
    const parsed = rutinaRaw
      .filter((page) => readCheckbox(findProp(page.properties, 'Published', 'Publicado')))
      .map((page, idx) => ({
        id: page.id,
        order: readNumber(findProp(page.properties, 'Order', 'Orden'), idx + 1),
        mes: readTitle(findProp(page.properties, 'Month', 'Mes', 'Titulo')) || 'Month',
        isCurrent: readCheckbox(findProp(page.properties, 'Current', 'Actual')),
        published: true,
        cancion: readRichText(findProp(page.properties, 'Song', 'Cancion')),
        artista: readRichText(findProp(page.properties, 'Artist', 'Artista')),
        youtubeUrl: readUrl(findProp(page.properties, 'YouTubeURL', 'EnlaceYouTube', 'YouTube', 'Enlace')),
        letra: readRichText(findProp(page.properties, 'Lyrics', 'Letra')),
        tongueTwister: readRichText(findProp(page.properties, 'TongueTwister', 'Trabalenguas')),
        focus: readRichText(findProp(page.properties, 'Focus', 'Enfoque')) || undefined,
        notionUrl: page.url,
      }))
      .sort((a, b) => a.order - b.order);

    if (parsed.length > 0) {
      rutinasMensuales = parsed;
      rutinaMensual =
        parsed.find((r) => r.isCurrent) ||
        parsed.find((r) => Boolean(r.cancion || r.tongueTwister)) ||
        parsed[0];
    }
  }

  const planificacion =
    planRaw === null
      ? existing?.planificacion || []
      : planRaw
          .map((page) => ({
            id: page.id,
            curso: readSelect(findProp(page.properties, 'Curso')),
            materia: readSelect(findProp(page.properties, 'Materia')) || 'English',
            tema: readTitle(findProp(page.properties, 'Tema / Unidad', 'Tema', 'Titulo')),
            estado: readSelect(findProp(page.properties, 'Estado')) || 'En progreso',
            libro: readRichText(findProp(page.properties, 'Libro de Referencia', 'Libro')),
          }))
          .filter((item) => item.curso && item.tema);

  const students =
    studentsRaw === null
      ? existing?.students || []
      : studentsRaw
          .filter((page) => readCheckbox(findProp(page.properties, 'Active', 'Activo')))
          .map((page) => ({
            id: page.id,
            name: readTitle(findProp(page.properties, 'Student', 'Estudiante', 'Nombre')),
            course: readSelect(findProp(page.properties, 'Course', 'Curso')) || '7th A',
          }))
          .filter((item) => item.name.length > 0)
          .sort((a, b) => a.name.localeCompare(b.name));

  const output = {
    meta: {
      siteTitle: existing?.meta?.siteTitle || 'Student Portal',
      siteAccent: existing?.meta?.siteAccent || 'EGB',
      subtitle: existing?.meta?.subtitle || '5th, 6th & 7th Grade',
      spellingBeeUrl: CONFIG.spellingBeeUrl,
      notionBridgeUrl:
        process.env.NOTION_BRIDGE_URL ||
        existing?.meta?.notionBridgeUrl ||
        'https://maslow-notion-bridge.jhonchavez99.workers.dev',
      contestDate: existing?.meta?.contestDate || '2027-07-19T00:00:00',
      lastSyncedAt: new Date().toISOString(),
      source: 'obsidian+notion',
    },
    avisos,
    recursos,
    planificacion,
    contacto,
    rutinaMensual,
    rutinasMensuales,
    spellingBeeMaslow,
    students,
  };

  await fs.mkdir(path.dirname(OUTPUT_JSON), { recursive: true });
  await fs.writeFile(OUTPUT_JSON, `${JSON.stringify(output, null, 2)}\n`, 'utf8');
  console.log(`[sync-notion] Snapshot actualizado correctamente en ${OUTPUT_JSON}`);
}

main().catch((err) => {
  console.error('[sync-notion] Error inesperado:', err);
  process.exit(1);
});
