import { describe, expect, it } from 'vitest';
import { extractCandidates, findDate, findProduct } from './extract';

describe('booklet text extraction', () => {
  it.each([
    ['14.09.2006 Boostrix Polio', '2006-09-14'],
    ['3.4.15 FSME-Immun 0,5 ml', '2015-04-03'],
    ['19/1.16 FSME Immun', '2016-01-19'],
    ['22-06-2005 Mencevax ACWY', '2005-06-22'],
    ['?.06.2013 Dukor.. 2x', '2013'],
    ['1977 rappel Tétanos', '1977'],
    ['31.13.2020 nonsense', '2020'],
  ])('date in "%s"', (line, date) => { expect(findDate(line, 2026)).toBe(date); });

  it('never returns a future date', () => { expect(findDate('01.01.2031 Boostrix', 2026)).toBeNull(); });

  it.each([
    ['Boostrix Polio dTpa-IPV', 'Boostrix Polio', true],
    ['Encepur N (sticker)', 'Encepur N', true],
    ['Pneumovax 23 PPV23', 'Pneumovax 23', true],
    ['Bo0strix', 'Boostrix', false],
    ['Shingrlx', 'Shingrix', false],
  ])('product in "%s"', (line, name, exact) => { expect(findProduct(line)).toEqual({ name, exact }); });

  it('does not invent a product from noise', () => {
    expect(findProduct('Stempel Dr. med. Muster Praxis')).toBeNull();
    expect(findProduct('Dukor.. 2x')).toBeNull();
  });

  it('marks every candidate uncertain and unconfirmed, keeps raw text, skips empty lines', () => {
    const c = extractCandidates(['Impfausweis', '14.09.2006 Boostrix Polio', '?.06.2013 Dukor.. 2x', ''], 2026);
    expect(c).toEqual([
      { date: '2006-09-14', product: 'Boostrix Polio', raw: '14.09.2006 Boostrix Polio', legible: 'uncertain', verified: 'none' },
      { date: '2013', product: '', raw: '?.06.2013 Dukor.. 2x', legible: 'uncertain', verified: 'none' },
    ]);
  });
});
