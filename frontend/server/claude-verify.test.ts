// @vitest-environment node
import { describe, expect, it, vi } from 'vitest';
import { EventEmitter } from 'node:events';
import { MODEL, region, sanitize, verifyMiddleware } from './claude-verify.mjs';

function call(mw: ReturnType<typeof verifyMiddleware>, { method = 'POST', url = '/api/verify', body = '', headers = {} as Record<string, string> } = {}) {
  const req = Object.assign(new EventEmitter(), { method, url, headers: { host: 'pc:4173', ...headers }, destroy() {} });
  return new Promise<{ status: number; json: any; next: boolean }>(resolve => {
    const res = { statusCode: 0, setHeader() {}, end(s: string) { resolve({ status: this.statusCode, json: JSON.parse(s), next: false }); } };
    void mw(req as never, res as never, () => resolve({ status: 0, json: null, next: true }));
    queueMicrotask(() => { if (body) req.emit('data', Buffer.from(body)); req.emit('end'); });
  });
}
const answer = (obj: unknown, stop = 'end_turn') => ({ stop_reason: stop, content: [{ type: 'text', text: JSON.stringify(obj) }] });
const photo = JSON.stringify({ image: 'AAAA', mediaType: 'image/jpeg' });

describe('Claude second reader (laptop server)', () => {
  it('is off unless switched on, and says so', async () => {
    const mw = verifyMiddleware({ enabled: false, makeClient: () => { throw new Error('no client'); } });
    expect((await call(mw, { method: 'GET', url: '/api/verify/status' })).json).toEqual({ enabled: false, model: null });
    expect((await call(mw, { body: photo })).status).toBe(404);
    expect((await call(mw, { url: '/index.html' })).next).toBe(true);
  });

  it('sends the photo with the transcription instructions and returns only sanitised fields', async () => {
    const create = vi.fn(async () => answer({ birth_date: '2007-05-02', entries: [
      { date: '2008-01-31', product: 'Infanrix hexa', text: '31.01.08 Infanrix hexa', legible: true },
      { date: '31.01.2008', product: 'X', text: 'bad date', legible: true },
      { date: null, product: null, text: 'nothing', legible: false },
    ] }));
    const mw = verifyMiddleware({ enabled: true, makeClient: () => ({ beta: { messages: { create } } }) });
    const r = await call(mw, { body: photo });
    expect(r.status).toBe(200);
    expect(r.json).toEqual({ ok: true, model: MODEL, birthDate: '2007-05-02', entries: [
      { date: '2008-01-31', product: 'Infanrix hexa', text: '31.01.08 Infanrix hexa', legible: true, confirmation: null, region: null },
      { date: null, product: 'X', text: 'bad date', legible: true, confirmation: null, region: null },
    ] });
    const req = (create.mock.calls[0] as unknown as [any])[0];
    expect(req.model).toBe('claude-opus-5-5');
    expect(req.messages[0].content[0]).toEqual({ type: 'image', source: { type: 'base64', media_type: 'image/jpeg', data: 'AAAA' } });
    expect(req.output_config.format.type).toBe('json_schema');
    expect(req.fallbacks).toBe('default');
    expect(req.speed).toBe('fast');
    expect(req.output_config.effort).toBe('low');
  });

  it('turns a refusal or a cross-site call into an error, never into rows', async () => {
    const mw = verifyMiddleware({ enabled: true, makeClient: () => ({ beta: { messages: { create: async () => answer({}, 'refusal') } } }) });
    expect(await call(mw, { body: photo })).toMatchObject({ status: 502, json: { ok: false, error: 'refused' } });
    expect(await call(mw, { body: photo, headers: { origin: 'http://evil.example' } })).toMatchObject({ status: 403 });
    expect(await call(mw, { body: JSON.stringify({ image: 'A', mediaType: 'text/html' }) })).toMatchObject({ status: 400 });
  });

  it('sanitize drops malformed input', () => {
    expect(sanitize(null)).toEqual({ birthDate: null, entries: [] });
    // a region is kept only as a box inside the photo
    expect(region('0.1,0.2,0.3,0.05')).toEqual({ x: 0.1, y: 0.2, width: 0.3, height: 0.05 });
    expect(region('0.9,0.2,0.3,0.05')).toBeNull();
    expect(region('a,b,c,d')).toBeNull();
    expect(region(5)).toBeNull();
    expect(sanitize({ entries: [{ date: '2019', product: 'Menveo', text: 5, legible: 'yes', confirmation: 'approved' }] }).entries).toEqual([{ date: '2019', product: 'Menveo', text: '', legible: false, confirmation: null, region: null }]);
    expect(sanitize({ entries: [{ date: '2019-01-02', product: 'Menveo', text: 'x', legible: true, confirmation: 'stamp' }] }).entries[0].confirmation).toBe('stamp');
  });

  it('a faster model chosen on the laptop is used without the Opus-only options', async () => {
    const create = vi.fn(async () => answer({ birth_date: null, entries: [] }));
    const mw = verifyMiddleware({ enabled: true, model: 'claude-haiku-5-5', makeClient: () => ({ beta: { messages: { create } } }) });
    expect((await call(mw, { method: 'GET', url: '/api/verify/status' })).json.model).toBe('claude-haiku-5-5');
    const r = await call(mw, { body: photo });
    expect(r.json).toMatchObject({ ok: true, model: 'claude-haiku-5-5' });
    const req = (create.mock.calls[0] as unknown as [any])[0];
    expect(req.model).toBe('claude-haiku-5-5');
    expect(req.speed).toBeUndefined();
    expect(req.fallbacks).toBeUndefined();
    expect(req.output_config.effort).toBe('low');
  });

  it('tells the operator on the laptop why a reading failed, without the photo', async () => {
    const lines: string[] = [];
    const create = vi.fn(async () => answer({}, 'refusal'));
    const mw = verifyMiddleware({ enabled: true, log: m => lines.push(m), makeClient: () => ({ beta: { messages: { create } } }) });
    await call(mw, { body: photo });
    expect(lines).toEqual(['Booklet cross-check failed: refused']);
    expect(lines.join()).not.toContain('AAAA');
  });

  it('asks for the stamp as a plain choice and maps "unknown" to nothing', () => {
    expect(sanitize({ entries: [{ date: '2019-01-02', product: 'Menveo', text: 'x', legible: true, confirmation: 'unknown' }] }).entries[0].confirmation).toBeNull();
  });
});
