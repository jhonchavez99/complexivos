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
 */

const NOTION_VERSION = '2022-06-28';
const DEFAULT_MONTHLY_ROUTINES_DB_ID = '445b8d3c-21c4-81c1-a61a-fb61b5b12f00';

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
      return jsonResponse({ ok: false, notionConfigured: false, error: 'NOTION_TOKEN not configured yet' }, 503);
    }

    try {
      // 1. GET /students -> Read active Maslow students roster from Notion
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
            if (name) {
              students.push({ id: page.id, name, course });
            }
          }
          startCursor = data.has_more ? data.next_cursor : undefined;
        } while (startCursor);

        students.sort((a, b) => a.name.localeCompare(b.name));
        return jsonResponse({ ok: true, notionConfigured: true, students });
      }

      // 2. GET /spelling-words -> Read ALL 7th Grade Spelling Bee words (with Meaning, Example, In Practice) from Notion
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

      // 3. POST /spelling-word-update -> Toggle In Practice checkbox or update word fields in Notion
      if (request.method === 'POST' && url.pathname === '/spelling-word-update') {
        const body = await request.json();
        const pageId = String(body.pageId || '').trim();
        if (!pageId) return jsonResponse({ ok: false, error: 'Missing pageId' }, 400);

        const properties = {};
        if (typeof body.active === 'boolean') {
          properties['In Practice'] = { checkbox: body.active };
        }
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

      // 4. POST /spelling-result -> Save or update student Spelling Bee run into Notion (prevents duplicate rows)
      if (request.method === 'POST' && url.pathname === '/spelling-result') {
        const body = await request.json();
        const message = String(body.playerMessage || body.playerEmoji || '').slice(0, 180);
        const existingPageId = String(body.pageId || '').trim();

        if (existingPageId) {
          await notionApi(env, `/pages/${existingPageId}`, {
            method: 'PATCH',
            body: JSON.stringify({
              properties: {
                Message: { rich_text: [{ text: { content: message } }] },
              },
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

      // 5. GET /spelling-results -> Read paginated live Hall of Fame & Coordinator analytics from Notion
      if (request.method === 'GET' && url.pathname === '/spelling-results') {
        const entries = [];
        const messages = [];
        let startCursor = undefined;
        let pagesFetched = 0;

        do {
          const data = await notionApi(
            env,
            `/databases/${env.SPELLING_RESULTS_DB_ID}/query`,
            {
              method: 'POST',
              body: JSON.stringify({
                page_size: 100,
                sorts: [{ property: 'BestStreak', direction: 'descending' }],
                ...(startCursor ? { start_cursor: startCursor } : {}),
              }),
            }
          );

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

      // 5A. GET /monthly-routines -> Read monthly Song & Tongue Twister archive (December–July) from Notion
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

      // 5B. GET /class-planning -> Read live Class Planning & Gantt units from Notion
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

      // 6. POST /class-progress -> Update a unit status in Notion's Class Planning database
      if (request.method === 'POST' && url.pathname === '/class-progress') {
        const body = await request.json();
        const pageId = String(body.pageId || '').trim();
        const status = String(body.status || 'En progreso').trim();
        if (!pageId) return jsonResponse({ error: 'Missing pageId' }, 400);

        await notionApi(env, `/pages/${pageId}`, {
          method: 'PATCH',
          body: JSON.stringify({
            properties: {
              Estado: { select: { name: status } },
            },
          }),
        });

        return jsonResponse({ ok: true });
      }

      return jsonResponse({ ok: true, service: 'maslow-notion-bridge' });
    } catch (err) {
      return jsonResponse({ ok: false, error: err.message }, 500);
    }
  },
};
