/**
 * Cloudflare Worker — Secure Two-Way Notion Bridge for Student Portal (Maslow)
 *
 * WHY A WORKER?
 * GitHub Pages is static HTML/JS and cannot safely store a Notion secret token
 * (and Notion's API blocks direct browser CORS requests). Deploy this single file
 * on Cloudflare Workers (free tier: 100,000 requests/day) with 3 environment secrets:
 *
 *   NOTION_TOKEN               = ntn_... (from https://www.notion.so/profile/integrations)
 *   SPELLING_RESULTS_DB_ID     = 435b8d3c-21c4-815a-9e07-e704ccfac501
 *   CLASS_PROGRESS_DB_ID       = 42bb8d3c-21c4-8066-9a51-c46074dbe16b
 *
 * Then set "notionBridgeUrl": "https://<your-worker>.workers.dev" inside
 * app/public/data/portal-data.json (or NOTION_BRIDGE_URL secret in GitHub Actions).
 */

const NOTION_VERSION = '2022-06-28';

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

export default {
  async fetch(request, env) {
    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: CORS_HEADERS });
    }

    const url = new URL(request.url);

    try {
      // 1. POST /spelling-result -> Save student Spelling Bee run into Notion
      if (request.method === 'POST' && url.pathname === '/spelling-result') {
        const body = await request.json();
        const studentName = String(body.studentName || 'Student').slice(0, 80);
        const course = body.grade === '7th B' ? '7th B' : '7th A';
        const accuracy = Number(body.accuracy) || 0;
        const bestStreak = Number(body.bestStreak) || 0;
        const avgSpeed = Number(body.avgTime) || 0;
        const lifelines = Number(body.lifelinesUsed) || 0;
        const score = `${Number(body.correctCount) || 0} / ${Number(body.totalWords) || 0}`;
        const message = String(body.playerMessage || body.playerEmoji || '').slice(0, 180);
        const details = String(body.wordDetails || '').slice(0, 1800);

        await notionApi(env, '/pages', {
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

        return jsonResponse({ ok: true });
      }

      // 2. GET /spelling-results -> Read live Hall of Fame & Coordinator progress from Notion
      if (request.method === 'GET' && url.pathname === '/spelling-results') {
        const data = await notionApi(
          env,
          `/databases/${env.SPELLING_RESULTS_DB_ID}/query`,
          {
            method: 'POST',
            body: JSON.stringify({
              page_size: 100,
              sorts: [{ property: 'BestStreak', direction: 'descending' }],
            }),
          }
        );

        const entries = [];
        const messages = [];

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

        return jsonResponse({ entries, messages: messages.slice(0, 12) });
      }

      // 3. POST /class-progress -> Update a unit status in Notion's Class Planning database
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
