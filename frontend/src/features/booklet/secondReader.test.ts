import { describe, expect, it } from 'vitest';
import { compareReadings, sameProduct, type AiEntry } from './secondReader';

const ai = (date: string | null, product: string | null): AiEntry => ({ date, product, text: `${date} ${product}`, legible: true });

describe('second reader comparison', () => {
  it('treats spellings of the same vaccine as the same', () => {
    expect(sameProduct('Infanrix hexa®', 'Infanrix hexa')).toBe(true);
    expect(sameProduct('Boostrix', 'Boostrix Polio')).toBe(true);
    expect(sameProduct('Priorix', 'Gardasil 9')).toBe(false);
    expect(sameProduct(null, 'Priorix')).toBe(false);
  });

  it('marks agreement, a differing reading, a line Claude did not find, and lines only Claude found', () => {
    const rows = [
      { id: 1, date: '2008-01-31', product: 'Infanrix hexa' },
      { id: 2, date: '2019-06-04', product: 'Boostrix' },       // Claude reads another date for this line
      { id: 3, date: '2011-10-12', product: 'Infanrix DTPa-IPV' }, // Claude reads another product on this date
      { id: 4, date: '', product: 'Engerix-B 20' },              // device read no date, Claude has nothing like it
    ];
    const out = compareReadings(rows, [
      ai('2008-01-31', 'Infanrix hexa®'), ai('2019-06-14', 'Boostrix®'), ai('2011-10-12', 'Priorix'), ai('2019-12-10', 'Gardasil 9'),
    ]);
    expect(out.checks[1].status).toBe('agree');
    expect(out.checks[2]).toMatchObject({ status: 'differs', ai: { date: '2019-06-14' } });
    expect(out.checks[3]).toMatchObject({ status: 'differs', ai: { product: 'Priorix' } });
    expect(out.checks[4].status).toBe('missing');
    expect(out.extra.map(x => x.product)).toEqual(['Gardasil 9']);
  });

  it('uses each of Claude\'s lines only once', () => {
    const rows = [{ id: 1, date: '2006-10-03', product: 'dT' }, { id: 2, date: '2006-10-03', product: 'dT' }];
    const out = compareReadings(rows, [ai('2006-10-03', 'dT')]);
    expect([out.checks[1].status, out.checks[2].status]).toEqual(['agree', 'missing']);
  });

  it('a year-only reading never agrees with a full date', () => {
    const out = compareReadings([{ id: 1, date: '1968-05-01', product: 'Tetanus' }], [ai('1968', 'Tetanus')]);
    expect(out.checks[1].status).toBe('differs');
  });
});
