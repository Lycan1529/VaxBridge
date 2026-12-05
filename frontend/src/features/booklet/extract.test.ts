import { describe, expect, it } from 'vitest';
import { extractCandidates, findDate, findProduct, readBookletText } from './extract';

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
      { date: '2006-09-14', product: 'Boostrix Polio', raw: '14.09.2006 Boostrix Polio', legible: 'uncertain', photoPage: null, photoY: null, box: null, confidence: null },
      { date: '2013', product: '', raw: '?.06.2013 Dukor.. 2x', legible: 'uncertain', photoPage: null, photoY: null, box: null, confidence: null },
    ]);
  });
});

describe('reading a photographed booklet page', () => {
  const at = (text: string, y: number, page = 0) => ({ text, page, y });

  it('keeps child DTPa apart from adult dTpa (capitals matter)', () => {
    expect(findProduct('31.01.08 DTPa-IPV-Hib-HBV')?.name).toBe('DTPa-IPV');
    expect(findProduct('dTpa-IPV')?.name).toBe('dTpa-IPV');
  });

  it('joins a sticker brand with the handwritten date on the same row, never with the next row', () => {
    const r = readBookletText([
      at('Andere Impfungen', 0.10),
      at('Pneumovax® 23 Gemeinschaftspraxis', 0.22),   // its own date was not read
      at('04.03.2022 Dres. med. Kunz', 0.31),          // next row: must NOT become the Pneumovax date
      at('Shingrix® Herpes zoster', 0.30),
      at('Boostrix®', 0.50), at('22.05.2017 dTpa', 0.515), at('Lot: AC37B514BA', 0.525), at('EXP: 11.2018 0474861373546', 0.54),
    ], 2026);
    expect(r.entries.map(e => [e.date, e.product, e.page])).toEqual([
      ['', 'Pneumovax 23', 'other'],
      ['2022-03-04', 'Shingrix', 'other'],
      ['2017-05-22', 'Boostrix', 'other'],
    ]);
    expect(r.entries.every(e => e.legible === 'uncertain' && e.verified === undefined)).toBe(true);
  });

  it('skips headings, table headers, footers and sticker expiry dates', () => {
    const r = readBookletText(['Diphtherie · Tetanus · Pertussis · Poliomyelitis', 'Datum Impfstoff / Handelsname / Ch.-B. Stempel und Unterschrift',
      'EXP: 08.2016 9937292028897', 'FICTIONAL - START Hack League Zurich 2026 - not a real document 2', '1996 dT'], 2026);
    expect(r.entries).toEqual([{ date: '1996', product: 'dT', raw: '1996 dT', page: 'dtp', legible: 'uncertain', photoPage: null, photoY: null, box: null, confidence: null }]);
  });

  it('reads the birth date and does not trust dose dates before it', () => {
    const r = readBookletText(['Geburtsdatum 14.03.1992', '20.3.42 DiTePer Potio'], 2026);
    expect(r.birthDate).toBe('1992-03-14');
    expect(r.entries[0]).toMatchObject({ date: '', product: 'DiTePer' });
  });

  it('without positions, joins only the very next line when it is clearly the same sticker', () => {
    expect(readBookletText(['FSME-Immun® 0,5 ml', '08.05.20 Lot: VR2Q41'], 2026).entries.map(e => [e.date, e.product]))
      .toEqual([['2020-05-08', 'FSME-Immun 0,5 ml']]);
    expect(readBookletText(['Pneumovax® 23', '04.03.2022 Dres. med.'], 2026).entries.map(e => [e.date, e.product]))
      .toEqual([['', 'Pneumovax 23'], ['2022-03-04', '']]);
  });
});

describe('fixes from reading booklet B2 (Rochat)', () => {
  it('skips the personal-details page but keeps the birth date', () => {
    const r = readBookletText(['Données personnelles', 'Prénom Pierre-Alain', 'Date de naissance 02.08.1959', 'Adresse Rue de la Côte 52', '2000 Neuchâtel',
      'Diphtérie · Tétanos · Coqueluche · Poliomyélite', '14.5.84 Td'], 2026);
    expect(r.birthDate).toBe('1959-08-02');
    expect(r.entries.map(e => [e.date, e.product])).toEqual([['1984-05-14', 'Td']]);
  });

  it('reads the facing page again when OCR loses the accents of the heading', () => {
    const r = readBookletText([
      { text: 'Donnees personnelles', page: 0, y: 0.2 }, { text: '2000 Neuchâtel', page: 0, y: 0.5 },
      { text: '07 09 2004 Td-pur Lot: 4402312C', page: 1, y: 0.4 }], 2026);
    expect(r.entries.map(e => [e.date, e.product])).toEqual([['2004-09-07', 'Td-pur']]);
  });

  it('does not read a vaccine out of accented words ("Côte" is not "Te")', () => {
    expect(findProduct('Rue de la Côte 52')).toBeNull();
    expect(findProduct('EXP: 05.2009 a - me, te')).toBeNull();
    expect(findProduct('14.5.84 Td')?.name).toBe('Td');
  });

  it('reads a date written with spaces', () => {
    expect(findDate('07 09 2004 Lot: 4402312C', 2026)).toBe('2004-09-07');
  });
});
