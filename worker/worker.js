/**
 * AI Chat Template — Cloudflare Worker proxy for Anthropic Claude.
 *
 * Browser calls this Worker instead of api.anthropic.com directly, so the
 * Anthropic key lives only in the Worker's secret store and never hits the
 * client. Protections layered in, in order of cheapness:
 *
 *   1. Origin allowlist   — blocks drive-by curl (trivially spoofable, but
 *                           filters ~99% of opportunistic abuse).
 *   2. Per-IP rate limit  — caps a single visitor at N messages/hour.
 *   3. Daily token cap    — hard stop on total tokens/day so a motivated
 *                           attacker cannot drain the bill.
 *
 * Secrets/config (set via `wrangler secret put ...` or the CF dashboard):
 *   - ANTHROPIC_API_KEY   — your sk-ant-... key (set this LAST, only when
 *                           you are ready to take the project live)
 *
 * KV binding (create in dashboard, reference in wrangler.toml):
 *   - CHAT_KV             — holds `rl:<ip>:<hour>` and `daily:<YYYY-MM-DD>`
 */

// ── EDIT BEFORE DEPLOYING ─────────────────────────────────────────────────
const ALLOWED_ORIGINS = [
  // Add the URL of your Cloudflare Pages deployment here, e.g.
  // 'https://my-project.pages.dev',
  // 'https://my-custom-domain.com',
  'http://localhost:8000',
  'http://127.0.0.1:8000',
  'http://localhost:5500',
  'http://127.0.0.1:5500',
];

const RATE_LIMIT_PER_HOUR = 20;      // messages per IP per hour
const DAILY_TOKEN_CAP     = 500_000; // hard stop on tokens/day
const MODEL               = 'claude-haiku-4-5-20251001';
const MAX_TOKENS          = 800;
// ──────────────────────────────────────────────────────────────────────────

function corsHeaders(origin) {
  const allow = ALLOWED_ORIGINS.includes(origin) ? origin : ALLOWED_ORIGINS[0];
  return {
    'access-control-allow-origin':  allow,
    'access-control-allow-headers': 'content-type',
    'access-control-allow-methods': 'POST, OPTIONS',
    'vary': 'origin',
  };
}

function jsonResponse(body, status, headers) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...headers, 'content-type': 'application/json' },
  });
}

export default {
  async fetch(req, env) {
    const origin  = req.headers.get('origin') || '';
    const headers = corsHeaders(origin);

    if (req.method === 'OPTIONS') {
      return new Response(null, { headers });
    }

    if (!ALLOWED_ORIGINS.includes(origin)) {
      return jsonResponse({ error: 'Origin not allowed' }, 403, headers);
    }

    if (req.method !== 'POST') {
      return new Response('Method not allowed', { status: 405, headers });
    }

    const ip   = req.headers.get('cf-connecting-ip') || 'unknown';
    const hour = Math.floor(Date.now() / 3_600_000);
    const day  = new Date().toISOString().slice(0, 10);

    // ── Per-IP rate limit ────────────────────────────────────────────────
    const rlKey   = `rl:${ip}:${hour}`;
    const current = parseInt((await env.CHAT_KV.get(rlKey)) || '0', 10);
    if (current >= RATE_LIMIT_PER_HOUR) {
      return jsonResponse(
        { error: 'Too many messages in the last hour. Please try again later.' },
        429, headers
      );
    }

    // ── Daily token cap ──────────────────────────────────────────────────
    const dayKey = `daily:${day}`;
    const used   = parseInt((await env.CHAT_KV.get(dayKey)) || '0', 10);
    if (used >= DAILY_TOKEN_CAP) {
      return jsonResponse(
        { error: 'Daily limit reached. Please try again tomorrow.' },
        503, headers
      );
    }

    // ── Parse & validate body ────────────────────────────────────────────
    let body;
    try {
      body = await req.json();
    } catch {
      return jsonResponse({ error: 'Invalid JSON' }, 400, headers);
    }
    const { system, messages } = body;
    if (!Array.isArray(messages) || messages.length === 0) {
      return jsonResponse({ error: 'messages[] required' }, 400, headers);
    }
    if (messages.length > 30) {
      return jsonResponse({ error: 'Conversation too long' }, 400, headers);
    }

    // ── Forward to Anthropic ─────────────────────────────────────────────
    const apiKey = (env.ANTHROPIC_API_KEY || '').replace(/\s/g, '');
    if (!apiKey) {
      return jsonResponse(
        { error: 'Server misconfigured: ANTHROPIC_API_KEY secret not bound to worker' },
        500, headers
      );
    }
    const upstream = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'content-type':     'application/json',
        'x-api-key':        apiKey,
        'anthropic-version':'2023-06-01',
      },
      body: JSON.stringify({
        model:      MODEL,
        max_tokens: MAX_TOKENS,
        system,
        messages,
      }),
    });

    const data = await upstream.json().catch(() => ({}));

    if (upstream.ok) {
      const tokens =
        (data.usage?.input_tokens  || 0) +
        (data.usage?.output_tokens || 0);
      await Promise.all([
        env.CHAT_KV.put(rlKey, String(current + 1),
          { expirationTtl: 3600 }),
        env.CHAT_KV.put(dayKey, String(used + tokens),
          { expirationTtl: 172_800 }),
      ]).catch(() => {});
    }

    if (!upstream.ok) {
      return jsonResponse(
        { error: data.error?.message || upstream.statusText || 'Upstream error' },
        upstream.status, headers
      );
    }
    const reply = data.content?.[0]?.text || '';
    return jsonResponse({ reply }, 200, headers);
  },
};
