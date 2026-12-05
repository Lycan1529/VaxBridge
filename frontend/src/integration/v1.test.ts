import { describe, expect, it } from 'vitest';
import { ageFromBirthDate, assess, buildContext, toEvents, type ContextInput } from './v1';
import type { ReviewEntry } from '../state';

const base: ContextInput = {
  contextId: 'test', date: '2026-12-05', canton: 'ZH', age: null, birthDate: null,
  pregnant: undefined, immunodeficient: undefined, riskFactors: null, hasBooklet: undefined, history: null,
};
let id = 1;
const entry = (e: Partial<ReviewEntry>): ReviewEntry => ({
  id: id++, date: '2020-05-01', product: 'Boostrix', origin: 'reader', review: 'pending', state: 'needs_review', actions: [],
  original: { date: '2020-05-01', product: 'Boostrix', raw: '' }, corrections: [], ...e,
});

describe('patient information mapping to v1 PatientContext', () => {
  it('leaves everything unanswered unknown, never "no"', () => {
    const c = buildContext(base);
    expect(c.age_years.state).toBe('unknown');
    expect(c.pregnancy.state).toBe('unknown');
    expect(c.risk_factors.state).toBe('unknown');
    expect(c.vaccination_history_status).toBe('unknown');
  });

  it('computes age only from a full birth date; a partial one stays unknown and is not completed', () => {
    expect(ageFromBirthDate('1959-08-02', '2026-12-05')).toBe(67);
    expect(ageFromBirthDate('1959-12-06', '2026-12-05')).toBe(66);
    expect(ageFromBirthDate('1959', '2026-12-05')).toBeNull();
    expect(ageFromBirthDate('1959-02-30', '2026-12-05')).toBeNull();
    expect(buildContext({ ...base, birthDate: '1959', age: 66 }).age_years).toEqual({ state: 'unknown', reason: 'BIRTH_DATE_INCOMPLETE_OR_AFTER_ASSESSMENT' });
    expect(buildContext({ ...base, age: 55 }).age_years).toEqual({ state: 'known', value: 55 });
  });

  it('a typed age that disagrees with the birth date makes the age unknown; neither value wins (RT04)', () => {
    expect(buildContext({ ...base, age: 70, birthDate: '1990-01-01' }).age_years).toEqual({ state: 'unknown', reason: 'AGE_CONFLICTS_WITH_BIRTH_DATE' });
    expect(buildContext({ ...base, age: 36, birthDate: '1990-01-01' }).age_years).toEqual({ state: 'known', value: 36 });
    expect(buildContext({ ...base, age: 200 }).age_years).toEqual({ state: 'unknown', reason: 'AGE_INVALID' });
  });

  it('records risk factors only when immunodeficiency is answered and the list was taken', () => {
    expect(buildContext({ ...base, riskFactors: [] }).risk_factors.state).toBe('unknown');
    expect(buildContext({ ...base, riskFactors: [], immunodeficient: false }).risk_factors).toEqual({ state: 'known', value: [] });
    expect(buildContext({ ...base, riskFactors: ['risk_flu'], immunodeficient: true }).risk_factors).toEqual({ state: 'known', value: ['immunodeficiency', 'risk_flu'] });
  });

  it('a stamp is not a confirmation; only the pharmacist\'s Confirm is', () => {
    expect(toEvents(entry({ verified: 'stamp' }))[0].confirmation_status).toBe('unconfirmed');
    expect(toEvents(entry({ review: 'confirmed' }))[0].confirmation_status).toBe('pharmacist_confirmed');
  });

  it('keeps partial and missing dates unknown, and unreadable entries without a guessed vaccine', () => {
    expect(toEvents(entry({ date: '1977' }))[0].administered_on).toEqual({ state: 'unknown', reason: 'PARTIAL_DATE_YEAR_ONLY' });
    expect(toEvents(entry({ date: '' }))[0].administered_on.state).toBe('unknown');
    const unreadable = toEvents(entry({ legible: false, product: '' }))[0];
    expect([unreadable.vaccine_category.state, unreadable.product_name.state]).toEqual(['unknown', 'unknown']);
    expect(toEvents(entry({ product: 'Xyz unknown' }))[0].vaccine_category).toEqual({ state: 'unknown', reason: 'PRODUCT_NOT_RECOGNISED' });
  });

  it('entries marked "does not count" are not history; corrections are marked as such', () => {
    expect(toEvents(entry({ review: 'rejected' }))).toEqual([]);
    const fixed = entry({ review: 'confirmed', corrections: [{ at: 't', by: 'AB', before: { date: '2020', product: 'Boostrix' }, after: { date: '2020-05-01', product: 'Boostrix' } }] });
    expect(toEvents(fixed)[0].origin).toBe('pharmacist_correction');
  });

  it('history is known only when every entry is reviewed; "no booklet" is missing', () => {
    expect(buildContext({ ...base, history: [entry({ review: 'confirmed' }), entry({})] }).vaccination_history_status).toBe('unknown');
    expect(buildContext({ ...base, history: [entry({ review: 'confirmed' }), entry({ review: 'rejected' })] }).vaccination_history_status).toBe('known');
    expect(buildContext({ ...base, hasBooklet: false }).vaccination_history_status).toBe('missing');
  });

  it('the adapter accepts every context the UI can build and answers with separate unknown outputs', () => {
    const r = assess({ ...base, age: 70, pregnant: false, immunodeficient: false, riskFactors: [], hasBooklet: false }, ['influenza', 'zoster'], 'it');
    for (const x of r) {
      expect(x.ok).toBe(true);
      if (x.ok) for (const k of ['clinical', 'cantonal_permission', 'medical_order', 'doctor_required', 'insurance'] as const) expect(x.assessment[k].status).toBe('unknown');
    }
  });
});
