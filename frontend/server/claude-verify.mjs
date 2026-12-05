/*
 * Second reader for booklet photos, run on the LAPTOP inside the Vite dev/preview server (never in the browser).
 *
 * Scope (GSK authorised the team on 05.12.2026 to use Anthropic's Claude API to verify data read from the
 * booklet, as reported by the user; team-lead confirmation is requested on issue #7):
 * - only for prototype testing with the fictional booklets of the GSK data pack;
 * - Claude reads the photo independently; the tablet compares that reading with its own on-device reading;
 * - nothing is decided here: every row stays pending until the pharmacist confirms it.
 *
 * Off unless the operator starts the server with CLAUDE_VERIFY=on. Credentials come from the usual
 * Anthropic chain (ANTHROPIC_API_KEY in the shell or in frontend/.env.local, which git ignores, or an
 * `ant auth login` profile). The key never reaches the browser. Photos and readings are not logged or stored.
 */
import Anthropic from '@anthropic-ai/sdk';
import { loadEnv } from 'vite';
import { explainMiddleware } from './claude-explain.mjs';

export const MODEL = 'claude-opus-5-5';
/** Faster models the operator may choose with CLAUDE_VERIFY_MODEL in frontend/.env.local (speed vs. reading accuracy). */
export const MODELS = new Set([MODEL, 'claude-sonnet-5-5', 'claude-haiku-5-5']);
const MAX_BODY = 15 * 1024 * 1024;           // base64 photo, already shrunk by the tablet
const WINDOW_MS = 10 * 60 * 1000, MAX_CALLS = 40; // the preview may be reachable on the Wi-Fi: cap use of the key
const MEDIA = new Set(['image/jpeg', 'image/png', 'image/webp']);
const DATE = /^\d{4}(-\d{2}(-\d{2})?)?$/;
const CONFIRM = new Set(['stamp', 'signature', 'none']);

export const SCHEMA = {
  type: 'object',
  additionalProperties: false,
  required: ['birth_date', 'entries'],
  properties: {
    birth_date: { type: ['string', 'null'], description: 'Date of birth if printed or written on these pages: YYYY-MM-DD, else null' },
    entries: {
      type: 'array',
      items: {
        type: 'object',
        additionalProperties: false,
        required: ['date', 'product', 'text', 'legible', 'confirmation', 'region'],
        properties: {
          date: { type: ['string', 'null'], description: 'Vaccination date exactly as far as readable: YYYY-MM-DD, YYYY-MM or YYYY; null if unreadable' },
          product: { type: ['string', 'null'], description: 'Vaccine name exactly as written or printed on the sticker; null if unreadable' },
          text: { type: 'string', description: 'The whole line as written, for the pharmacist' },
          legible: { type: 'boolean', description: 'false only if a character of the date or product had to be guessed' },
          region: { type: ['string', 'null'], description: 'Where this line is on the whole photo: "x,y,width,height" as fractions 0-1 of the photo width/height, top-left origin, tight around the date and vaccine name of this line; null if unsure' },
          confirmation: { type: 'string', enum: ['stamp', 'signature', 'none', 'unknown'], description: 'stamp if a doctor/pharmacy stamp or printed practice name covers this line, signature if only a signature, none if the line clearly has neither, unknown if you cannot tell' },
        },
      },
    },
  },
};

const PROMPT = `This photo shows one or two pages of a Swiss vaccination booklet (fictional test data).
Transcribe every vaccination entry you can see, one entry per dose line, in reading order.
Rules:
- Copy what is there. Never complete, correct or guess a date or a vaccine name.
- Date: booklets write dates as d.m.yy or dd.mm.yyyy (day first). Whenever a line has a date written in it, give it in the date field as YYYY-MM-DD; do not leave the date null when the date is written in the line.
- Two-digit years: write the full year, 20yy if that is not later than today's year, else 19yy (e.g. 3.4.15 is 2015-04-03, 28.5.93 is 1993-05-28). Writing out a two-digit year is not uncertainty.
- Write YYYY-MM or YYYY only when the day or the month itself cannot be read, and null only when no date is written or it cannot be read at all.
- Product: the vaccine name as written or as printed on the sticker (brand or abbreviation), without lot numbers or expiry dates.
- Do not list headings, column titles, lot numbers, expiry dates, stamps or signatures as entries.
- confirmation: whether this line is confirmed by a stamp (doctor, practice or pharmacy stamp), only a signature, clearly neither (none), or you cannot tell (unknown). A stamp that covers several lines counts for each of them.
- region: a tight box around this line on the whole photo (fractions of the photo), so the pharmacist can see where it was read; null if you cannot place it.
- legible: true when every character of the date and the vaccine name can be read; false only when a character had to be guessed (smudged, cut off, overwritten).`;

export class VerifyError extends Error {
  constructor(code) { super(code); this.code = code; }
}

const str = (v, n) => (typeof v === 'string' && v.trim() ? v.trim().slice(0, n) : null);

/** "x,y,width,height" (fractions of the photo) → a box inside the photo, else null. Never trusted beyond that shape. */
export function region(v) {
  if (typeof v !== 'string') return null;
  const n = v.split(',').map(s => Number(s.trim()));
  if (n.length !== 4 || n.some(x => !Number.isFinite(x))) return null;
  const [x, y, width, height] = n;
  if (x < 0 || y < 0 || width <= 0 || height <= 0 || x + width > 1.0001 || y + height > 1.0001) return null;
  return { x, y, width: Math.min(width, 1 - x), height: Math.min(height, 1 - y) };
}

/** Keep only well-formed fields: the browser never receives anything but short strings and booleans. */
export function sanitize(raw) {
  const entries = Array.isArray(raw?.entries) ? raw.entries.slice(0, 80) : [];
  const birth = str(raw?.birth_date, 10);
  return {
    birthDate: birth && /^\d{4}-\d{2}-\d{2}$/.test(birth) ? birth : null,
    entries: entries.map(e => {
      const date = str(e?.date, 10);
      return { date: date && DATE.test(date) ? date : null, product: str(e?.product, 80), text: str(e?.text, 200) ?? '', legible: e?.legible === true, confirmation: CONFIRM.has(e?.confirmation) ? e.confirmation : null, region: region(e?.region) };
    }).filter(e => e.date || e.product),
  };
}

/** One independent transcription of one photo. */
export async function transcribe(client, image, mediaType, model = MODEL) {
  const opus = model === MODEL;
  const params = {
    model,
    max_tokens: 16000,
    // server-side refusal fallback and fast mode are used with Opus 5.5 only (tested with it)
    ...(opus ? { betas: ['server-side-fallback-2026-07-01'], fallbacks: 'default' } : {}),
    thinking: { type: 'adaptive' },
    // transcription needs little reasoning: low effort answers much sooner (speed matters at the counter)
    output_config: { effort: 'low', format: { type: 'json_schema', schema: SCHEMA } },
    messages: [{
      role: 'user',
      content: [
        { type: 'image', source: { type: 'base64', media_type: mediaType, data: image } },
        { type: 'text', text: PROMPT },
      ],
    }],
  };
  let response;
  if (!opus) response = await client.beta.messages.create(params);
  else try {
    // fast mode (up to 2.5× faster output, 2× price: still cents per photo); it has its own rate limit
    response = await client.beta.messages.create({ ...params, speed: 'fast' });
  } catch (e) {
    if (!(e instanceof Anthropic.RateLimitError) && !(e instanceof Anthropic.BadRequestError)) throw e;
    response = await client.beta.messages.create(params);
  }
  if (response.stop_reason === 'refusal') throw new VerifyError('refused');
  if (response.stop_reason === 'max_tokens') throw new VerifyError('incomplete');
  const text = response.content.filter(b => b.type === 'text').map(b => b.text).join('');
  try { return sanitize(JSON.parse(text)); } catch { throw new VerifyError('unreadable_answer'); }
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let size = 0; const chunks = [];
    req.on('data', c => { size += c.length; if (size > MAX_BODY) { reject(new VerifyError('too_large')); req.destroy(); } else chunks.push(c); });
    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')));
    req.on('error', reject);
  });
}

const send = (res, status, body) => { res.statusCode = status; res.setHeader('content-type', 'application/json'); res.setHeader('cache-control', 'no-store'); res.end(JSON.stringify(body)); };

/** The middleware: GET …/api/verify/status and POST …/api/verify. Exported for tests. */
export function verifyMiddleware({ enabled, makeClient, model = MODEL, log = () => {} }) {
  let client = null;
  const calls = [];
  return async (req, res, next) => {
    const path = (req.url || '').split('?')[0];
    if (!path.endsWith('/api/verify') && !path.endsWith('/api/verify/status')) return next();
    if (path.endsWith('/status')) return send(res, 200, { enabled, model: enabled ? model : null });
    if (req.method !== 'POST') return send(res, 405, { ok: false, error: 'method' });
    if (!enabled) return send(res, 404, { ok: false, error: 'disabled' });
    // only the app's own pages may call this (a browser sends Origin on cross-site POSTs)
    const origin = req.headers.origin;
    if (origin && new URL(origin).host !== req.headers.host) return send(res, 403, { ok: false, error: 'origin' });
    const now = Date.now();
    while (calls.length && now - calls[0] > WINDOW_MS) calls.shift();
    if (calls.length >= MAX_CALLS) return send(res, 429, { ok: false, error: 'busy' });
    calls.push(now);
    try {
      const body = JSON.parse(await readBody(req));
      if (typeof body?.image !== 'string' || !MEDIA.has(body?.mediaType)) throw new VerifyError('bad_request');
      client ??= makeClient();
      const started = Date.now();
      const reading = await transcribe(client, body.image, body.mediaType, model);
      // timing only (no photo, no reading): shows on the laptop how long the cross-check takes
      log(`Booklet cross-check answered in ${((Date.now() - started) / 1000).toFixed(1)} s`);
      return send(res, 200, { ok: true, model, ...reading });
    } catch (e) {
      // no photo, reading or key in any log: only the kind of failure
      const code = e instanceof VerifyError ? e.code
        : e instanceof Anthropic.AuthenticationError ? 'auth'
        : e instanceof Anthropic.RateLimitError ? 'rate_limited'
        : e instanceof Anthropic.APIConnectionError ? 'offline'
        : e instanceof Anthropic.APIError ? `api_${e.status}`
        : e instanceof SyntaxError ? 'bad_request' : 'failed';
      // the operator sees why on the laptop: the kind of failure and, from the API, its own short message (never the photo)
      log(`Booklet cross-check failed: ${code}${e instanceof Anthropic.APIError && e.message ? ` (${String(e.message).slice(0, 300)})` : ''}`);
      return send(res, code === 'bad_request' || code === 'too_large' ? 400 : 502, { ok: false, error: code });
    }
  };
}

/** Vite plugin: mounts the middleware on the dev and preview servers only when CLAUDE_VERIFY=on. */
export function claudeVerify() {
  let mw = null, ask = null;
  return {
    name: 'claude-verify',
    configResolved(config) {
      const env = loadEnv(config.mode, config.envDir || config.root, '');
      const enabled = env.CLAUDE_VERIFY === 'on';
      const apiKey = env.ANTHROPIC_API_KEY || undefined;
      const chosen = env.CLAUDE_VERIFY_MODEL?.trim();
      const model = chosen && MODELS.has(chosen) ? chosen : MODEL;
      if (chosen && chosen !== model) config.logger.warn(`CLAUDE_VERIFY_MODEL=${chosen} is not one of ${[...MODELS].join(', ')}; using ${MODEL}`);
      if (enabled) config.logger.info(`Booklet cross-check on (${model})`);
      const makeClient = () => (apiKey ? new Anthropic({ apiKey }) : new Anthropic());
      mw = verifyMiddleware({ enabled, model, log: m => config.logger.warn(m), makeClient });
      // patient questions: on with the cross-check unless CLAUDE_EXPLAIN=off
      const explainOn = enabled && env.CLAUDE_EXPLAIN !== 'off';
      if (explainOn) config.logger.info(`Patient questions on (${model})`);
      ask = explainMiddleware({ enabled: explainOn, model, log: m => config.logger.warn(m), makeClient });
    },
    configureServer(server) { server.middlewares.use(mw); server.middlewares.use(ask); },
    configurePreviewServer(server) { server.middlewares.use(mw); server.middlewares.use(ask); },
  };
}
