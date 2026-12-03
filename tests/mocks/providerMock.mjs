// Local mock of Supabase (PostgREST tables, RPC, Storage), Resend and
// Cloudflare Turnstile for integration tests (Sprint 36). TEST-ONLY: started
// by Playwright, accepts only fake keys, never used in production.
// Control endpoints: GET /__health, POST /__reset, POST /__control, GET /__state.
import { createHash } from 'node:crypto';
import { createServer } from 'node:http';

const PORT = Number(process.env.PROVIDER_MOCK_PORT ?? 3199);
const SUPABASE_KEY = 'sb_secret_integration_test';
const RESEND_KEY = 're_integration_test';
const TURNSTILE_SECRET = 'turnstile-integration-test';
const TABLES = ['leads', 'applications', 'email_outbox'];
const RESERVED_PARAMS = new Set(['select', 'order', 'limit', 'on_conflict']);

function freshState() {
  return {
    tables: Object.fromEntries(TABLES.map((name) => [name, new Map()])),
    objects: new Map(),
    rateLimits: new Map(),
    deliveries: new Map(),
    log: [],
    seq: 0,
    control: { resendFailNext: 0 },
  };
}

let state = freshState();

function send(res, status, body) {
  res.writeHead(status, { 'Content-Type': 'application/json' });
  res.end(body === undefined ? '' : JSON.stringify(body));
}

async function readBody(req) {
  const chunks = [];
  for await (const chunk of req) chunks.push(chunk);
  return Buffer.concat(chunks);
}

function parseJson(buffer) {
  const text = buffer.toString();
  return text ? JSON.parse(text) : {};
}

// Minimal PostgREST filters: eq.<v>, gt.<v>, lt.<v>, in.(a,b)
function matches(row, params) {
  for (const [key, raw] of params) {
    if (RESERVED_PARAMS.has(key)) continue;
    const [op, ...rest] = raw.split('.');
    const operand = rest.join('.');
    const value = row[key];
    if (op === 'eq' && String(value) !== operand) return false;
    if (op === 'gt' && !(String(value) > operand)) return false;
    if (op === 'lt') {
      const less = typeof value === 'number' ? value < Number(operand) : String(value) < operand;
      if (!less) return false;
    }
    if (op === 'in') {
      const list = operand.replace(/^\(|\)$/g, '').split(',');
      if (!list.includes(String(value))) return false;
    }
  }
  return true;
}

function snapshot() {
  return {
    tables: Object.fromEntries(TABLES.map((name) => [name, [...state.tables[name].values()]])),
    objects: [...state.objects.entries()].map(([path, { body, ...info }]) => ({
      path,
      ...info,
      sha256: createHash('sha256').update(body).digest('hex'),
    })),
    rateLimitKeys: [...state.rateLimits.keys()],
    deliveries: [...state.deliveries.values()],
    log: state.log,
  };
}

const server = createServer(async (req, res) => {
  const url = new URL(req.url ?? '/', `http://127.0.0.1:${PORT}`);
  const path = url.pathname;
  const method = req.method ?? 'GET';
  const body = await readBody(req);

  if (!path.startsWith('/__')) {
    state.seq += 1;
    state.log.push({ seq: state.seq, method, path });
  }

  // Control endpoints
  if (path === '/__health') return send(res, 200, { ok: true });
  if (path === '/__reset' && method === 'POST') {
    state = freshState();
    return send(res, 200, { ok: true });
  }
  if (path === '/__control' && method === 'POST') {
    Object.assign(state.control, parseJson(body));
    return send(res, 200, { ok: true });
  }
  if (path === '/__state') return send(res, 200, snapshot());

  // Cloudflare Turnstile: tokens "pass-<action>", "fail", "down"
  if (path === '/turnstile/siteverify' && method === 'POST') {
    const form = new URLSearchParams(body.toString());
    if (form.get('secret') !== TURNSTILE_SECRET) {
      return send(res, 200, { success: false, 'error-codes': ['invalid-input-secret'] });
    }
    const token = form.get('response') ?? '';
    if (token === 'down') return send(res, 503, {});
    if (token.startsWith('pass-')) return send(res, 200, { success: true, action: token.slice(5) });
    return send(res, 200, { success: false, 'error-codes': ['invalid-input-response'] });
  }

  // Resend: dedupes by Idempotency-Key like the real API
  if (path === '/emails' && method === 'POST') {
    if (req.headers.authorization !== `Bearer ${RESEND_KEY}`) {
      return send(res, 401, { name: 'validation_error' });
    }
    if (state.control.resendFailNext > 0) {
      state.control.resendFailNext -= 1;
      return send(res, 500, { name: 'internal_server_error' });
    }
    const key = String(req.headers['idempotency-key'] ?? '');
    const existing = state.deliveries.get(key);
    if (existing) return send(res, 200, { id: existing.id });
    const message = parseJson(body);
    const delivery = {
      id: `email_${state.deliveries.size + 1}`,
      idempotencyKey: key,
      to: Array.isArray(message.to) ? message.to[0] : message.to,
      replyTo: message.reply_to,
      subject: message.subject,
      text: message.text,
    };
    state.deliveries.set(key, delivery);
    return send(res, 200, { id: delivery.id });
  }

  // Supabase requires the (fake) secret key
  if (path.startsWith('/rest/v1/') || path.startsWith('/storage/v1/')) {
    if (req.headers.apikey !== SUPABASE_KEY) return send(res, 401, { message: 'Invalid API key' });
  }

  // RPC: shared rate limit (fixed window)
  if (path === '/rest/v1/rpc/hit_rate_limit' && method === 'POST') {
    const { p_key: key, p_window_seconds: windowSeconds, p_max: max } = parseJson(body);
    const now = Date.now();
    const entry = state.rateLimits.get(key);
    if (!entry || now - entry.start > windowSeconds * 1000) {
      state.rateLimits.set(key, { start: now, hits: 1 });
    } else {
      entry.hits += 1;
    }
    return send(res, 200, state.rateLimits.get(key).hits > max);
  }

  // Storage
  const storage = path.match(/^\/storage\/v1\/object\/([^/]+)(?:\/(.+))?$/);
  if (storage) {
    const [, bucket, objectPath] = storage;
    if (method === 'POST' && objectPath) {
      const full = `${bucket}/${objectPath}`;
      if (state.objects.has(full)) return send(res, 409, { error: 'Duplicate' });
      state.objects.set(full, {
        body,
        size: body.length,
        contentType: String(req.headers['content-type'] ?? ''),
      });
      return send(res, 200, { Key: full });
    }
    if (method === 'GET' && objectPath) {
      const stored = state.objects.get([bucket, objectPath].join('/'));
      // Like the real service: HTTP 400 with the real code in the body.
      if (!stored) return send(res, 400, { statusCode: '404', error: 'not_found' });
      res.writeHead(200, { 'Content-Type': stored.contentType });
      return res.end(stored.body);
    }
    if (method === 'DELETE' && !objectPath) {
      const { prefixes = [] } = parseJson(body);
      for (const prefix of prefixes) state.objects.delete(`${bucket}/${prefix}`);
      return send(res, 200, []);
    }
  }

  // PostgREST tables
  const tableMatch = path.match(/^\/rest\/v1\/([a-z_]+)$/);
  const table = tableMatch ? state.tables[tableMatch[1]] : undefined;
  if (table) {
    const params = [...url.searchParams.entries()];
    if (method === 'POST') {
      const row = parseJson(body);
      const ignore = String(req.headers.prefer ?? '').includes('ignore-duplicates');
      if (table.has(row.id)) {
        return ignore
          ? send(res, 201)
          : send(res, 409, { code: '23505', message: 'duplicate key' });
      }
      table.set(row.id, { ...row });
      return send(res, 201);
    }
    if (method === 'GET') {
      const limit = Number(url.searchParams.get('limit') ?? 1000);
      const [column] = (url.searchParams.get('order') ?? '').split('.');
      const rows = [...table.values()].filter((row) => matches(row, params));
      if (column) rows.sort((a, b) => String(a[column]).localeCompare(String(b[column])));
      return send(res, 200, rows.slice(0, limit));
    }
    if (method === 'PATCH') {
      const patch = parseJson(body);
      for (const row of table.values()) if (matches(row, params)) Object.assign(row, patch);
      return send(res, 204);
    }
    if (method === 'DELETE') {
      for (const [id, row] of [...table.entries()]) if (matches(row, params)) table.delete(id);
      return send(res, 204);
    }
  }

  return send(res, 404, { message: 'not mocked' });
});

server.listen(PORT, '127.0.0.1', () => {
  console.log(`Provider mock listening on http://127.0.0.1:${PORT}`);
});
