/**
 * Cloudflare Worker — Secure Two-Way Notion Bridge for Student Portal (Maslow)
 *
 * Deployed at: https://maslow-notion-bridge.jhonchavez99.workers.dev
 *
 * Environment Variables / Secrets:
 *   NOTION_TOKEN             = ntn_... (Secret — stored in Cloudflare Workers)
 *   STUDENTS_DB_ID           = 435b8d3c-21c4-8111-b78d-cc637c9dcf33
 *   SPELLING_RESULTS_DB_ID   = 435b8d3c-21c4-810d-9cf3-d79d6da457c8
 *   SPELLING_WORDS_DB_ID     = 42bb8d3c-21c4-8142-b085-c794b1db2e38
 *   CLASS_PROGRESS_DB_ID     = 42bb8d3c-21c4-8066-9a51-c46074dbe16b
 *   MONTHLY_ROUTINES_DB_ID   = 445b8d3c-21c4-81c1-a61a-fb61b5b12f00
 *   DAILY_LOG_DB_ID          = 445b8d3c-21c4-81ab-9616-fd88d1250c9d
 */

const NOTION_VERSION = '2022-06-28';
const DEFAULT_MONTHLY_ROUTINES_DB_ID = '445b8d3c-21c4-81c1-a61a-fb61b5b12f00';
const DEFAULT_DAILY_LOG_DB_ID = '445b8d3c-21c4-81ab-9616-fd88d1250c9d';

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
};

function jsonResponse(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json', ...CORS_HEADERS },
  });
}

async function notionApi(env, path, options = {}) {
  const res = await fetch(`https://api.notion.com/v1${path}`, {
    ...options,
    headers: {
      Authorization: `Bearer ${env.NOTION_TOKEN}`,
      'Notion-Version': NOTION_VERSION,
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
  });
  if (!res.ok) {
    const errText = await res.text().catch(() => '');
    throw new Error(`Notion API ${res.status}: ${errText.slice(0, 200)}`);
  }
  return res.json();
}

function cleanWordTitle(raw) {
  return String(raw || '').replace(/^\d+\.\s*/, '').trim();
}

function normalizeStudentKey(raw) {
  return String(raw || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function toIsoDate(raw) {
  const s = String(raw || '').trim();
  if (!s) return null;
  if (/^\d{4}-\d{2}-\d{2}/.test(s)) return s.slice(0, 10);
  const m = s.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
  if (m) {
    const dd = m[1].padStart(2, '0');
    const mm = m[2].padStart(2, '0');
    return `${m[3]}-${mm}-${dd}`;
  }
  return null;
}

function isoToDmy(raw) {
  const s = String(raw || '').trim();
  if (!s) return '';
  if (/^\d{1,2}\/\d{1,2}\/\d{4}$/.test(s)) return s;
  const m = s.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (m) return `${m[3]}/${m[2]}/${m[1]}`;
  return s;
}

export default {
  async fetch(request, env) {
    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: CORS_HEADERS });
    }

    const url = new URL(request.url);
    const notionConfigured = Boolean(env.NOTION_TOKEN && env.NOTION_TOKEN.trim());

    if (request.method === 'GET' && (url.pathname === '/' || url.pathname === '/health')) {
      return jsonResponse({
        ok: true,
        service: 'maslow-notion-bridge',
        notionConfigured,
      });
    }

    if (!notionConfigured) {
      if (request.method === 'GET' && url.pathname === '/students') {
        return jsonResponse({ ok: false, notionConfigured: false, students: [] });
      }
      if (request.method === 'GET' && url.pathname === '/spelling-results') {
        return jsonResponse({ ok: false, notionConfigured: false, entries: [], messages: [] });
      }
      if (request.method === 'GET' && url.pathname === '/spelling-words') {
        return jsonResponse({ ok: false, notionConfigured: false, words: [] });
      }
      if (request.method === 'GET' && url.pathname === '/class-planning') {
        return jsonResponse({ ok: false, notionConfigured: false, plans: [] });
      }
      if (request.method === 'GET' && url.pathname === '/monthly-routines') {
        return jsonResponse({ ok: false, notionConfigured: false, routines: [] });
      }
      if (url.pathname === '/daily-logs') {
        return jsonResponse({ ok: false, notionConfigured: false, activities: [], rows: [] });
      }
      if (url.pathname === '/daily-logs-delete') {
        return jsonResponse({ ok: false, notionConfigured: false, error: 'NOTION_TOKEN not configured' }, 503);
      }
      return jsonResponse({ ok: false, notionConfigured: false, error: 'NOTION_TOKEN not configured yet' }, 503);
    }

    try {
      // 1. GET /students
      if (request.method === 'GET' && url.pathname === '/students') {
        const students = [];
        let startCursor = undefined;
        do {
          const body = {
            page_size: 100,
            filter: { property: 'Active', checkbox: { equals: true } },
            sorts: [{ property: 'Student', direction: 'ascending' }],
            ...(startCursor ? { start_cursor: startCursor } : {}),
          };
          const data = await notionApi(env, `/databases/${env.STUDENTS_DB_ID}/query`, {
            method: 'POST',
            body: JSON.stringify(body),
          });
          for (const page of data.results || []) {
            const p = page.properties || {};
            const name = (p.Student?.title || []).map((t) => t.plain_text).join('').trim();
            const course = p.Course?.select?.name || '7th A';
            if (name) students.push({ id: page.id, name, course });
          }
          startCursor = data.has_more ? data.next_cursor : undefined;
        } while (startCursor);
        students.sort((a, b) => a.name.localeCompare(b.name));
        return jsonResponse({ ok: true, notionConfigured: true, students });
      }

      // 2. GET /spelling-words
      if (request.method === 'GET' && url.pathname === '/spelling-words') {
        const words = [];
        let startCursor = undefined;
        do {
          const body = {
            page_size: 100,
            sorts: [{ property: 'Order', direction: 'ascending' }],
            ...(startCursor ? { start_cursor: startCursor } : {}),
          };
          const data = await notionApi(env, `/databases/${env.SPELLING_WORDS_DB_ID}/query`, {
            method: 'POST',
            body: JSON.stringify(body),
          });
          for (const page of data.results || []) {
            const p = page.properties || {};
            const rawTitle = (p.Palabra?.title || []).map((t) => t.plain_text).join('').trim();
            const palabra = cleanWordTitle(rawTitle);
            if (!palabra) continue;
            const num =
              typeof p.Order?.number === 'number'
                ? p.Order.number
                : typeof p['N.º']?.number === 'number'
                ? p['N.º'].number
                : words.length + 1;
            const categoria = p.Category?.select?.name || 'Technology';
            const emoji = (p.Emoji?.rich_text || []).map((t) => t.plain_text).join('').trim() || '✨';
            const significado = (p.Meaning?.rich_text || []).map((t) => t.plain_text).join('').trim();
            const ejemplo = (p.Example?.rich_text || []).map((t) => t.plain_text).join('').trim();
            const ejemploOculto = (p['Hidden Example']?.rich_text || []).map((t) => t.plain_text).join('').trim();
            const active = typeof p['In Practice']?.checkbox === 'boolean' ? p['In Practice'].checkbox : true;
            words.push({
              id: page.id,
              num,
              palabra,
              cursos: ['7mo A', '7mo B'],
              nivel: 'Intermedio',
              categoria,
              emoji,
              significado,
              ejemplo,
              ejemploOculto: ejemploOculto || undefined,
              active,
            });
          }
          startCursor = data.has_more ? data.next_cursor : undefined;
        } while (startCursor);
        return jsonResponse({ ok: true, notionConfigured: true, words });
      }

      // 3. POST /spelling-word-update
      if (request.method === 'POST' && url.pathname === '/spelling-word-update') {
        const body = await request.json();
        const pageId = String(body.pageId || '').trim();
        if (!pageId) return jsonResponse({ ok: false, error: 'Missing pageId' }, 400);
        const properties = {};
        if (typeof body.active === 'boolean') properties['In Practice'] = { checkbox: body.active };
        if (typeof body.title === 'string' && body.title.trim()) {
          properties.Palabra = { title: [{ text: { content: body.title.trim() } }] };
        }
        if (typeof body.category === 'string' && body.category.trim()) {
          properties.Category = { select: { name: body.category.trim() } };
        }
        if (typeof body.emoji === 'string') {
          properties.Emoji = { rich_text: [{ text: { content: body.emoji.slice(0, 16) } }] };
        }
        if (typeof body.meaning === 'string') {
          properties.Meaning = { rich_text: [{ text: { content: body.meaning.slice(0, 500) } }] };
        }
        if (typeof body.example === 'string') {
          properties.Example = { rich_text: [{ text: { content: body.example.slice(0, 500) } }] };
        }
        if (typeof body.hiddenExample === 'string') {
          properties['Hidden Example'] = { rich_text: [{ text: { content: body.hiddenExample.slice(0, 500) } }] };
        }
        await notionApi(env, `/pages/${pageId}`, {
          method: 'PATCH',
          body: JSON.stringify({ properties }),
        });
        return jsonResponse({ ok: true, pageId, active: body.active });
      }

      // 4. POST /spelling-result
      if (request.method === 'POST' && url.pathname === '/spelling-result') {
        const body = await request.json();
        const message = String(body.playerMessage || body.playerEmoji || '').slice(0, 180);
        const existingPageId = String(body.pageId || '').trim();
        if (existingPageId) {
          await notionApi(env, `/pages/${existingPageId}`, {
            method: 'PATCH',
            body: JSON.stringify({
              properties: { Message: { rich_text: [{ text: { content: message } }] } },
            }),
          });
          return jsonResponse({ ok: true, pageId: existingPageId, updated: true });
        }
        const studentName = String(body.studentName || 'Student').slice(0, 80);
        const course = body.grade === '7th B' ? '7th B' : '7th A';
        const accuracy = Number(body.accuracy) || 0;
        const bestStreak = Number(body.bestStreak) || 0;
        const avgSpeed = Number(body.avgTime) || 0;
        const lifelines = Number(body.lifelinesUsed) || 0;
        const score = `${Number(body.correctCount) || 0} / ${Number(body.totalWords) || 0}`;
        const details = String(body.wordDetails || '').slice(0, 1800);
        const created = await notionApi(env, '/pages', {
          method: 'POST',
          body: JSON.stringify({
            parent: { database_id: env.SPELLING_RESULTS_DB_ID },
            properties: {
              Student: { title: [{ text: { content: studentName } }] },
              Course: { select: { name: course } },
              Accuracy: { number: accuracy },
              Score: { rich_text: [{ text: { content: score } }] },
              BestStreak: { number: bestStreak },
              AvgSpeed: { number: avgSpeed },
              Lifelines: { number: lifelines },
              Message: { rich_text: [{ text: { content: message } }] },
              Details: { rich_text: [{ text: { content: details } }] },
              Date: { date: { start: new Date().toISOString() } },
            },
          }),
        });
        return jsonResponse({ ok: true, pageId: created.id });
      }

      // 5. GET /spelling-results
      if (request.method === 'GET' && url.pathname === '/spelling-results') {
        const entries = [];
        const messages = [];
        let startCursor = undefined;
        let pagesFetched = 0;
        do {
          const data = await notionApi(env, `/databases/${env.SPELLING_RESULTS_DB_ID}/query`, {
            method: 'POST',
            body: JSON.stringify({
              page_size: 100,
              sorts: [{ property: 'BestStreak', direction: 'descending' }],
              ...(startCursor ? { start_cursor: startCursor } : {}),
            }),
          });
          for (const page of data.results || []) {
            const p = page.properties || {};
            const name = (p.Student?.title || []).map((t) => t.plain_text).join('').trim();
            const course = p.Course?.select?.name || '7th A';
            const accuracy = p.Accuracy?.number ?? 0;
            const streak = p.BestStreak?.number ?? 0;
            const avgTime = p.AvgSpeed?.number ?? 0;
            const lifelinesUsed = p.Lifelines?.number ?? 0;
            const scoreStr = (p.Score?.rich_text || []).map((t) => t.plain_text).join('');
            const [correctStr, totalStr] = scoreStr.split('/').map((s) => parseInt(s, 10) || 0);
            const msg = (p.Message?.rich_text || []).map((t) => t.plain_text).join('').trim();
            const wordDetails = (p.Details?.rich_text || []).map((t) => t.plain_text).join('').trim();
            const timestamp = p.Date?.date?.start || page.created_time;
            if (!name) continue;
            entries.push({
              id: page.id,
              name,
              course,
              streak,
              accuracy,
              avgTime,
              correctCount: correctStr || 0,
              totalWords: totalStr || 0,
              lifelinesUsed,
              wordDetails,
              timestamp,
            });
            if (msg) {
              messages.push({
                id: `m-${page.id}`,
                name,
                course,
                accuracy,
                content: msg,
                kind: msg.length <= 4 ? 'emoji' : 'message',
                timestamp,
              });
            }
          }
          pagesFetched += 1;
          startCursor = data.has_more && pagesFetched < 10 ? data.next_cursor : undefined;
        } while (startCursor);
        return jsonResponse({ ok: true, notionConfigured: true, entries, messages: messages.slice(0, 200) });
      }

      // 5A. GET /monthly-routines
      if (request.method === 'GET' && url.pathname === '/monthly-routines') {
        const dbId = env.MONTHLY_ROUTINES_DB_ID || DEFAULT_MONTHLY_ROUTINES_DB_ID;
        const routines = [];
        let startCursor = undefined;
        do {
          const data = await notionApi(env, `/databases/${dbId}/query`, {
            method: 'POST',
            body: JSON.stringify({
              page_size: 100,
              filter: { property: 'Published', checkbox: { equals: true } },
              sorts: [{ property: 'Order', direction: 'ascending' }],
              ...(startCursor ? { start_cursor: startCursor } : {}),
            }),
          });
          for (const page of data.results || []) {
            const p = page.properties || {};
            routines.push({
              id: page.id,
              order: typeof p.Order?.number === 'number' ? p.Order.number : routines.length + 1,
              mes: (p.Month?.title || []).map((t) => t.plain_text).join('').trim() || 'Month',
              isCurrent: Boolean(p.Current?.checkbox),
              published: typeof p.Published?.checkbox === 'boolean' ? p.Published.checkbox : true,
              cancion: (p.Song?.rich_text || []).map((t) => t.plain_text).join('').trim(),
              artista: (p.Artist?.rich_text || []).map((t) => t.plain_text).join('').trim(),
              youtubeUrl: p.YouTubeURL?.url || null,
              letra: (p.Lyrics?.rich_text || []).map((t) => t.plain_text).join('').trim(),
              tongueTwister: (p.TongueTwister?.rich_text || []).map((t) => t.plain_text).join('').trim(),
              focus: (p.Focus?.rich_text || []).map((t) => t.plain_text).join('').trim() || undefined,
              notionUrl: page.url,
            });
          }
          startCursor = data.has_more ? data.next_cursor : undefined;
        } while (startCursor);
        return jsonResponse({ ok: true, notionConfigured: true, routines });
      }

      // 5B. GET /class-planning
      if (request.method === 'GET' && url.pathname === '/class-planning') {
        const plans = [];
        let startCursor = undefined;
        do {
          const body = {
            page_size: 100,
            sorts: [
              { property: 'Curso', direction: 'ascending' },
              { property: 'StartWeek', direction: 'ascending' },
            ],
            ...(startCursor ? { start_cursor: startCursor } : {}),
          };
          const data = await notionApi(env, `/databases/${env.CLASS_PROGRESS_DB_ID}/query`, {
            method: 'POST',
            body: JSON.stringify(body),
          });
          for (const page of data.results || []) {
            const p = page.properties || {};
            const tema = (p['Tema / Unidad']?.title || []).map((t) => t.plain_text).join('').trim();
            if (!tema) continue;
            const curso = p.Curso?.select?.name || '7mo A';
            const materia = p.Materia?.select?.name || 'English';
            const libro = (p['Libro de Referencia']?.rich_text || []).map((t) => t.plain_text).join('').trim();
            const estado = p.Estado?.select?.name || 'En progreso';
            const termStr = p.Term?.select?.name || '';
            const termNum = termStr.includes('1') ? 1 : termStr.includes('3') ? 3 : termStr.includes('2') ? 2 : undefined;
            const startWeek =
              typeof (p.StartWeek?.number ?? p['Start Week']?.number) === 'number'
                ? p.StartWeek?.number ?? p['Start Week'].number
                : undefined;
            const endWeek =
              typeof (p.EndWeek?.number ?? p['End Week']?.number) === 'number'
                ? p.EndWeek?.number ?? p['End Week'].number
                : undefined;
            const focus = (p.Focus?.rich_text || []).map((t) => t.plain_text).join('').trim() || undefined;
            const evidence = (p.Evidence?.rich_text || []).map((t) => t.plain_text).join('').trim() || undefined;
            plans.push({
              id: page.id,
              tema,
              curso,
              materia,
              libro,
              estado,
              term: termNum,
              startWeek,
              endWeek,
              focus,
              evidence,
              notionUrl: page.url,
            });
          }
          startCursor = data.has_more ? data.next_cursor : undefined;
        } while (startCursor);
        return jsonResponse({ ok: true, notionConfigured: true, plans });
      }

      // 6. POST /class-progress
      if (request.method === 'POST' && url.pathname === '/class-progress') {
        const body = await request.json();
        const pageId = String(body.pageId || '').trim();
        const status = String(body.status || 'En progreso').trim();
        if (!pageId) return jsonResponse({ error: 'Missing pageId' }, 400);
        await notionApi(env, `/pages/${pageId}`, {
          method: 'PATCH',
          body: JSON.stringify({ properties: { Estado: { select: { name: status } } } }),
        });
        return jsonResponse({ ok: true });
      }

      // 7. GET /daily-logs -> Query saved Daily Log records & activities from Notion
      if (request.method === 'GET' && url.pathname === '/daily-logs') {
        const dbId = env.DAILY_LOG_DB_ID || DEFAULT_DAILY_LOG_DB_ID;
        const courseParam = String(url.searchParams.get('course') || '').trim();
        const activityParam = String(url.searchParams.get('activity') || '').trim();

        let filter = undefined;
        if (courseParam && activityParam) {
          filter = {
            and: [
              { property: 'Curso', select: { equals: courseParam } },
              { property: 'Actividad', rich_text: { equals: activityParam } },
            ],
          };
        } else if (courseParam) {
          filter = { property: 'Curso', select: { equals: courseParam } };
        }

        const rows = [];
        const activityMap = new Map();
        let startCursor = undefined;
        let pagesFetched = 0;

        do {
          const body = {
            page_size: 100,
            ...(filter ? { filter } : {}),
            ...(startCursor ? { start_cursor: startCursor } : {}),
          };
          const data = await notionApi(env, `/databases/${dbId}/query`, {
            method: 'POST',
            body: JSON.stringify(body),
          });
          for (const page of data.results || []) {
            const p = page.properties || {};
            const curso = p.Curso?.select?.name || '';
            const actividad = (p.Actividad?.rich_text || []).map((t) => t.plain_text).join('').trim();
            const estudiante = (p.Estudiante?.rich_text || []).map((t) => t.plain_text).join('').trim();
            const fechaEnvioIso = p.Fecha_Envio?.date?.start || '';
            const fechaCalifIso = p.Fecha_Calificacion?.date?.start || '';
            const fechaEnvio = isoToDmy(fechaEnvioIso);
            const fechaCalificacion = isoToDmy(fechaCalifIso);
            const asistencia = p.Asistencia?.select?.name || 'Presente';
            const comentarioAsistencia = (p.Comentario_Asistencia?.rich_text || []).map((t) => t.plain_text).join('').trim();
            const conducta = p.Conducta?.select?.name || 'Normal';
            const reporteConducta = (p.Reporte_Conducta?.rich_text || []).map((t) => t.plain_text).join('').trim();
            const calificacion = typeof p.Calificacion?.number === 'number' ? p.Calificacion.number : null;
            const comentarioCalificacion = (p.Comentario_Calificacion?.rich_text || []).map((t) => t.plain_text).join('').trim();
            const descripcionActividad = (p.Descripcion_Actividad?.rich_text || []).map((t) => t.plain_text).join('').trim();

            if (!curso || !actividad || !estudiante) continue;
            rows.push({
              pageId: page.id,
              curso,
              actividad,
              descripcionActividad,
              fechaEnvio,
              fechaCalificacion,
              estudiante,
              asistencia,
              comentarioAsistencia,
              conducta,
              reporteConducta,
              calificacion,
              comentarioCalificacion,
              updatedAt: page.last_edited_time,
            });

            const actKey = `${curso}__${actividad.toLowerCase()}`;
            const existing = activityMap.get(actKey);
            if (!existing) {
              activityMap.set(actKey, {
                name: actividad,
                curso,
                fechaEnvio,
                fechaCalificacion,
                descripcionActividad,
                sortKey: fechaCalifIso || fechaEnvioIso || '',
                count: 1,
              });
            } else {
              existing.count += 1;
              if (!existing.fechaEnvio && fechaEnvio) existing.fechaEnvio = fechaEnvio;
              if (!existing.descripcionActividad && descripcionActividad) {
                existing.descripcionActividad = descripcionActividad;
              }
              if (!existing.fechaCalificacion && fechaCalificacion) {
                existing.fechaCalificacion = fechaCalificacion;
                existing.sortKey = fechaCalifIso || existing.sortKey;
              }
            }
          }
          pagesFetched += 1;
          startCursor = data.has_more && pagesFetched < 10 ? data.next_cursor : undefined;
        } while (startCursor);

        const activities = Array.from(activityMap.values())
          .sort((a, b) => {
            if (b.sortKey !== a.sortKey) return b.sortKey.localeCompare(a.sortKey);
            return a.name.localeCompare(b.name);
          })
          .map(({ sortKey: _s, ...rest }) => rest);

        return jsonResponse({ ok: true, notionConfigured: true, activities, rows });
      }

      // 8. POST /daily-logs -> Idempotent batch upsert (Curso + Actividad + Estudiante)
      if (request.method === 'POST' && url.pathname === '/daily-logs') {
        const dbId = env.DAILY_LOG_DB_ID || DEFAULT_DAILY_LOG_DB_ID;
        const body = await request.json();
        const curso = String(body.curso || '').trim();
        const actividad = String(body.actividad || '').trim();
        const previousActividad = String(body.previousActividad || actividad).trim();
        const descripcionActividad = String(body.descripcionActividad || '').trim().slice(0, 1800);
        const fechaEnvioIso = toIsoDate(body.fechaEnvio);
        const fechaCalifIso = toIsoDate(body.fechaCalificacion);
        const rows = Array.isArray(body.rows) ? body.rows : [];

        if (!curso || !actividad || rows.length === 0) {
          return jsonResponse({ ok: false, error: 'Missing curso, actividad, or rows' }, 400);
        }

        const existingByStudent = new Map();
        let startCursor = undefined;
        let pagesFetched = 0;
        do {
          const data = await notionApi(env, `/databases/${dbId}/query`, {
            method: 'POST',
            body: JSON.stringify({
              page_size: 100,
              filter: {
                and: [
                  { property: 'Curso', select: { equals: curso } },
                  { property: 'Actividad', rich_text: { equals: previousActividad } },
                ],
              },
              ...(startCursor ? { start_cursor: startCursor } : {}),
            }),
          });
          for (const page of data.results || []) {
            const stu = (page.properties?.Estudiante?.rich_text || [])
              .map((t) => t.plain_text)
              .join('')
              .trim();
            if (stu) existingByStudent.set(normalizeStudentKey(stu), page.id);
          }
          pagesFetched += 1;
          startCursor = data.has_more && pagesFetched < 10 ? data.next_cursor : undefined;
        } while (startCursor);

        let created = 0;
        let updated = 0;

        for (let i = 0; i < rows.length; i += 5) {
          const chunk = rows.slice(i, i + 5);
          await Promise.all(
            chunk.map(async (row) => {
              const estudiante = String(row.estudiante || row.studentName || '').trim();
              if (!estudiante) return;

              const attRaw = String(row.asistencia || row.attendance || 'Presente');
              const asistencia =
                attRaw === 'Falta justificada' || attRaw === 'justified'
                  ? 'Falta justificada'
                  : attRaw === 'Falta injustificada' || attRaw === 'unjustified'
                  ? 'Falta injustificada'
                  : 'Presente';

              const condRaw = String(row.conducta || row.conduct || 'Normal');
              const conducta = condRaw === 'Reporte' || condRaw === 'report' ? 'Reporte' : 'Normal';

              const gradeRaw = row.calificacion ?? row.grade;
              const gradeStr = gradeRaw === null || gradeRaw === undefined ? '' : String(gradeRaw).trim();
              const gradeNum = gradeStr !== '' && !Number.isNaN(Number(gradeStr)) ? Number(gradeStr) : null;

              const absComment =
                asistencia === 'Presente'
                  ? ''
                  : String(row.comentarioAsistencia ?? row.absenceComment ?? '').slice(0, 500);
              const condComment =
                conducta === 'Normal'
                  ? ''
                  : String(row.reporteConducta ?? row.conductComment ?? '').slice(0, 500);
              const gradeCommentRaw = String(row.comentarioCalificacion ?? row.gradeComment ?? '').trim();
              const gradeComment =
                gradeNum !== null && gradeNum < 7
                  ? (gradeCommentRaw || 'No llevó tarea').slice(0, 500)
                  : gradeCommentRaw.slice(0, 500);

              const registroTitle = `${curso} | ${actividad} | ${estudiante}`.slice(0, 200);
              const properties = {
                Registro: { title: [{ text: { content: registroTitle } }] },
                Curso: { select: { name: curso } },
                Actividad: { rich_text: [{ text: { content: actividad.slice(0, 200) } }] },
                Descripcion_Actividad: { rich_text: descripcionActividad ? [{ text: { content: descripcionActividad } }] : [] },
                Estudiante: { rich_text: [{ text: { content: estudiante.slice(0, 150) } }] },
                Asistencia: { select: { name: asistencia } },
                Comentario_Asistencia: { rich_text: absComment ? [{ text: { content: absComment } }] : [] },
                Conducta: { select: { name: conducta } },
                Reporte_Conducta: { rich_text: condComment ? [{ text: { content: condComment } }] : [] },
                Calificacion: { number: gradeNum },
                Comentario_Calificacion: { rich_text: gradeComment ? [{ text: { content: gradeComment } }] : [] },
              };
              if (fechaEnvioIso) properties.Fecha_Envio = { date: { start: fechaEnvioIso } };
              if (fechaCalifIso) properties.Fecha_Calificacion = { date: { start: fechaCalifIso } };

              const existingId = row.pageId || existingByStudent.get(normalizeStudentKey(estudiante));
              if (existingId) {
                await notionApi(env, `/pages/${existingId}`, {
                  method: 'PATCH',
                  body: JSON.stringify({ properties }),
                });
                updated += 1;
              } else {
                await notionApi(env, '/pages', {
                  method: 'POST',
                  body: JSON.stringify({ parent: { database_id: dbId }, properties }),
                });
                created += 1;
              }
            })
          );
        }

        return jsonResponse({ ok: true, created, updated, total: rows.length });
      }

      // 9. POST /daily-logs-delete -> Archive all Notion rows for (Curso, Actividad)
      if (request.method === 'POST' && url.pathname === '/daily-logs-delete') {
        const dbId = env.DAILY_LOG_DB_ID || DEFAULT_DAILY_LOG_DB_ID;
        const body = await request.json();
        const curso = String(body.curso || '').trim();
        const actividad = String(body.actividad || '').trim();

        if (!curso || !actividad) {
          return jsonResponse({ ok: false, error: 'Missing curso or actividad' }, 400);
        }

        const pageIds = [];
        let startCursor = undefined;
        let pagesFetched = 0;
        do {
          const data = await notionApi(env, `/databases/${dbId}/query`, {
            method: 'POST',
            body: JSON.stringify({
              page_size: 100,
              filter: {
                and: [
                  { property: 'Curso', select: { equals: curso } },
                  { property: 'Actividad', rich_text: { equals: actividad } },
                ],
              },
              ...(startCursor ? { start_cursor: startCursor } : {}),
            }),
          });
          for (const page of data.results || []) {
            if (page.id) pageIds.push(page.id);
          }
          pagesFetched += 1;
          startCursor = data.has_more && pagesFetched < 10 ? data.next_cursor : undefined;
        } while (startCursor);

        let archivedCount = 0;
        for (let i = 0; i < pageIds.length; i += 5) {
          const chunk = pageIds.slice(i, i + 5);
          await Promise.all(
            chunk.map(async (pageId) => {
              await notionApi(env, `/pages/${pageId}`, {
                method: 'PATCH',
                body: JSON.stringify({ archived: true }),
              });
              archivedCount += 1;
            })
          );
        }

        return jsonResponse({ ok: true, deleted: archivedCount });
      }

      return jsonResponse({ ok: true, service: 'maslow-notion-bridge' });
    } catch (err) {
      return jsonResponse({ ok: false, error: err.message }, 500);
    }
  },
};
