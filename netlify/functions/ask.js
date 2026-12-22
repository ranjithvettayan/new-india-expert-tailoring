/* ============================================================
   Netlify Function — /.netlify/functions/ask
   ------------------------------------------------------------
   Keeps the OpenRouter key on the SERVER. The browser never
   sees it, so the key cannot be copied from page source.

   Setup (once):
     1. Netlify dashboard → Site configuration → Environment
        variables → add
            OPENROUTER_KEY   = sk-or-v1-...
            OPENROUTER_MODEL = meta-llama/llama-3.3-70b-instruct:free   (optional)
     2. In assets/js/chatbot.js set:  useProxy: true
     3. Redeploy.

   Local dev: `netlify dev` (reads the same env vars).
   No npm packages needed — uses the built-in fetch (Node 18+).
   ============================================================ */

const ENDPOINT = 'https://openrouter.ai/api/v1/chat/completions';
const DEFAULT_MODEL = 'meta-llama/llama-3.3-70b-instruct:free';
const MAX_MESSAGES = 12;
const MAX_CHARS = 4000;

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'Content-Type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Content-Type': 'application/json'
};

const json = (statusCode, body) => ({
  statusCode,
  headers: CORS,
  body: JSON.stringify(body)
});

exports.handler = async (event) => {
  if (event.httpMethod === 'OPTIONS') {
    return { statusCode: 204, headers: CORS, body: '' };
  }
  if (event.httpMethod !== 'POST') {
    return json(405, { error: 'Use POST' });
  }

  const key = process.env.OPENROUTER_KEY;
  if (!key) {
    return json(500, { error: 'OPENROUTER_KEY is not set in Netlify environment variables' });
  }

  let payload;
  try {
    payload = JSON.parse(event.body || '{}');
  } catch (e) {
    return json(400, { error: 'Invalid JSON body' });
  }

  const messages = Array.isArray(payload.messages)
    ? payload.messages
        .filter((m) => m && typeof m.content === 'string')
        .slice(-MAX_MESSAGES)
        .map((m) => ({ role: m.role === 'assistant' ? 'assistant' : m.role === 'system' ? 'system' : 'user',
                       content: String(m.content).slice(0, MAX_CHARS) }))
    : [];

  if (!messages.length) {
    return json(400, { error: 'messages[] is required' });
  }

  try {
    const res = await fetch(ENDPOINT, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${key}`,
        'Content-Type': 'application/json',
        'HTTP-Referer': process.env.URL || 'https://newindiaexperttailoring.netlify.app',
        'X-Title': 'New India Expert Tailoring'
      },
      body: JSON.stringify({
        model: process.env.OPENROUTER_MODEL || DEFAULT_MODEL,
        messages,
        temperature: 0.4,
        max_tokens: 260
      })
    });

    if (!res.ok) {
      const detail = await res.text();
      return json(502, { error: 'OpenRouter error', status: res.status, detail: detail.slice(0, 300) });
    }

    const data = await res.json();
    const reply = data?.choices?.[0]?.message?.content?.trim();
    if (!reply) return json(502, { error: 'Empty reply from model' });

    return json(200, { reply });
  } catch (err) {
    return json(500, { error: 'Request failed', detail: String(err).slice(0, 200) });
  }
};
