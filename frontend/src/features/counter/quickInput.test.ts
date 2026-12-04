import { describe, expect, it } from 'vitest';
import { parseQuick } from './quickInput';

describe('quick entry parser', () => {
  it.each([
    ['55, Grippe + Zoster, NE', 55, 'NE', ['influenza', 'zoster']],
    ['55 ans, grippe et zona, VD', 55, 'VD', ['influenza', 'zoster']],
    ['70 flu shingles ZH', 70, 'ZH', ['influenza', 'zoster']],
    ['Frau 78 J., RSV, Kanton Bern', 78, 'BE', ['rsv']],
    ['40 Tetanus Glarus', 40, 'GL', ['dtp']],
    ['66 ans pneumocoques Neuchâtel', 66, 'NE', ['pneumo']],
    ['72, Zecken + Covid, St. Gallen', 72, 'SG', ['tbe', 'covid19']],
    ['68 ans, grippe, covid, Genève', 68, 'GE', ['influenza', 'covid19']],
    ['68 Grippe Genf', 68, 'GE', ['influenza']],
    ['80 zona Wallis', 80, 'VS', ['zoster']],
    ['45 rappel tétanos Fribourg', 45, 'FR', ['dtp']],
  ])('%s', (text, age, canton, vaccines) => {
    const r = parseQuick(text);
    expect([r.age, r.canton, r.vaccines, r.unknownWords]).toEqual([age, canton, vaccines, []]);
  });
  it('reports words it does not understand instead of guessing', () => {
    expect(parseQuick('55 Grippe Hepatitis').unknownWords).toEqual(['Hepatitis']);
  });
  it('recognises pregnancy in DE and FR', () => {
    expect(parseQuick('30 schwanger Grippe ZH').pregnant).toBe(true);
    expect(parseQuick('30 enceinte grippe GE').pregnant).toBe(true);
  });
  it('does not read lowercase words as canton codes', () => {
    expect(parseQuick('55 grippe be').canton).toBeNull();
  });
});
