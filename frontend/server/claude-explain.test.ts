// @vitest-environment node
import { describe, expect, it, vi } from 'vitest';
import { EventEmitter } from 'node:events';
import { explainMiddleware } from './claude-explain.mjs';

function call(mw: ReturnType<typeof explainMiddleware>, { method = 'POST', url = '/api/explain', body = '', headers = {} as Record<string, string> } = {}) {
  const req = Object.assign(new EventEmitter(), { method, url, headers: { host: 'pc:4173', ...headers }, destroy() {} });
  return new Promise<{ status: number; json: any; next: boolean }>(resolve => {
    const res = { statusCode: 0, setHeader() {}, end(s: string) { resolve({ status: this.statusCode, json: JSON.parse(s), next: false }); } };
    void mw(req as never, res as never, () => resolve({ status: 0, json: null, next: true }));
    queueMicrotask(() => { if (body) req.emit('data', Buffer.from(body)); req.emit('end'); });
  });
}
const reply = (obj: unknown, stop = 'end_turn') => ({ stop_reason: stop, content: [{ type: 'text', text: JSON.stringify(obj) }] });
const q = (extra = {}) => JSON.stringify({ lang: 'de', question: 'Tut die Impfung weh?', context: 'SHEET: Nebenwirkung: schmerzender Arm.', history: [], ...extra });
const mwWith = (create: (...a: any[]) => any, log = vi.fn()) =>
  explainMiddleware({ enabled: true, model: 'claude-opus-5-5', log, makeClient: () => ({ beta: { messages: { create } } }) });

describe('patient questions (laptop server)', () => {
  it('is off unless switched on, and says so', async () => {
    const mw = explainMiddleware({ enabled: false, model: 'm', makeClient: () => { throw new Error('no client'); } });
    expect((await call(mw, { method: 'GET', url: '/api/explain/status' })).json).toEqual({ enabled: false });
    expect((await call(mw, { body: q() })).status).toBe(404);
    expect((await call(mw, { url: '/api/verify' })).next).toBe(true);
  });

  it('answers from the sheet only: the sheet, earlier questions and the question go in; the rules forbid advice', async () => {
    const create = vi.fn(async () => reply({ answerable: true, answer: 'Der Arm kann schmerzen.' }));
    const r = await call(mwWith(create), { body: q({ history: [{ q: 'Was kostet es?', a: 'Sie bezahlen selbst.' }] }) });
    expect(r).toMatchObject({ status: 200, json: { ok: true, answerable: true, answer: 'Der Arm kann schmerzen.' } });
    const req = (create.mock.calls[0] as unknown as [any])[0];
    expect(req.model).toBe('claude-opus-5-5');
    expect(req.output_config.format.type).toBe('json_schema');
    expect(req.system).toMatch(/ONLY facts written in the SHEET/);
    expect(req.system).toMatch(/Never recommend/);
    expect(req.system).toMatch(/Write in German/);
    const text = req.messages[0].content as string;
    expect(text).toContain('<sheet>\nSHEET: Nebenwirkung: schmerzender Arm.\n</sheet>');
    expect(text).toContain('Q: Was kostet es?\nA: Sie bezahlen selbst.');
    expect(text).toContain('<question>\nTut die Impfung weh?\n</question>');
  });

  it('"not answerable", an empty answer and a model refusal all become not answerable (the tablet shows the fixed sentence)', async () => {
    for (const r of [reply({ answerable: false, answer: 'Nehmen Sie lieber X' }), reply({ answerable: true, answer: '  ' }), reply({}, 'refusal')]) {
      const res = await call(mwWith(async () => r), { body: q() });
      expect(res.json).toEqual({ ok: true, answerable: false, answer: '' });
    }
  });

  it('rejects bad requests and foreign origins, and logs failures by code only (never the question)', async () => {
    const log = vi.fn();
    const mw = mwWith(async () => { throw new Error('boom'); }, log);
    expect((await call(mw, { body: q({ lang: 'xx' }) })).status).toBe(400);
    expect((await call(mw, { body: q({ question: '' }) })).status).toBe(400);
    expect((await call(mw, { body: q(), headers: { origin: 'https://evil.example' } })).status).toBe(403);
    expect((await call(mw, { body: q() })).json).toEqual({ ok: false, error: 'failed' });
    expect(log.mock.calls.flat().join(' ')).not.toMatch(/Impfung|Arm/);
  });
});
