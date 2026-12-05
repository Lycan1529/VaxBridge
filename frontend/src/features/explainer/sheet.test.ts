import { describe, expect, it } from 'vitest';
import { buildSheet, qrText, sheetText } from './sheet';

const item = (vaccine: string, verdict: string, due: string | null = null) => ({ vaccine, verdict, history: due ? { due } : null }) as never;
const outcome = (results: unknown[], together: unknown = { value: 'yes', code: 'TOGETHER_OK', cite: ['coadmin'] }) =>
  ({ ok: true, results, questions: [], authorisation: null, together }) as never;

describe('patient sheet', () => {
  it('highlights only possible vaccines, says two can be given on one day (with source) and lists the others briefly', () => {
    const s = buildSheet(outcome([item('influenza', 'GIVE_COVERED'), item('tbe', 'GIVE_SELFPAY', '2026-01-19'), item('zoster', 'NOT_RECOMMENDED')]), 'en', '2026-07-01', 'ZH');
    expect(s.possible.map(i => i.vaccine)).toEqual(['influenza', 'tbe']);
    expect(s.others.map(i => i.vaccine)).toEqual(['zoster']);
    expect(s.possible[0].timing[0].text).toMatch(/next season starts in autumn/);
    expect(s.possible[1].timing.map(t => t.text).join(' ')).toMatch(/3 doses.*Overdue since 19\.01\.2026/);
    expect(s.together?.text).toMatch(/not live vaccines/);
    expect(s.together?.cite).toBeTruthy();
    const text = sheetText(s);
    expect(text).toMatch(/does not recommend any particular vaccine/);
    expect(text).toMatch(/Source: /);
  });

  it('keeps the QR summary short and leaves out questions that do not fit', () => {
    const s = buildSheet(outcome([item('influenza', 'GIVE_SELFPAY')], null), 'de', '2027-01-15', 'ZH');
    const short = qrText(s, [{ q: 'Was kostet es?', a: 'Selbst bezahlen.', answered: true }, { q: 'Welche?', a: '', answered: false }]);
    expect(short.complete).toBe(true);
    expect(short.text).toMatch(/Frage: Welche\?\nAntwort: Diese Frage kann nicht beantwortet werden/);
    const long = qrText(s, Array.from({ length: 20 }, () => ({ q: 'x'.repeat(100), a: 'y'.repeat(200), answered: true })));
    expect(long.complete).toBe(false);
    expect(long.text.length).toBeLessThanOrEqual(1100);
  });
});
