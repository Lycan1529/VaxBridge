/*
 * Turns OCR text lines from a booklet photo into CANDIDATE entries for pharmacist review.
 * Only two things are picked out: a date and a known vaccine name (the engine's product list).
 * Every candidate is marked uncertain and unconfirmed (no stamp): nothing read from a photo is
 * used until the pharmacist confirms or corrects it. Nothing is guessed: a line with a date but no
 * known product stays an unrecognised candidate; a line with neither is ignored.
 */
import { KNOWN_PRODUCT_NAMES } from '../../integration/engine';
import type { BookletEntry } from '../../integration/types';

const norm = (s: string) => s.toLowerCase().replace(/[®™]/g, '').replace(/[^a-z0-9äöüéèàç]+/g, ' ').trim();

function levenshtein(a: string, b: string) {
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) {
    d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  }
  return d[a.length][b.length];
}

const NAMES = [...new Set(KNOWN_PRODUCT_NAMES)].map(name => ({ name, key: norm(name) }))
  .filter(n => n.key.length >= 2).sort((a, b) => b.key.length - a.key.length);

/** Longest known product name found in the line (exact word match, or 1–2 OCR typos for long names). */
export function findProduct(line: string): { name: string; exact: boolean } | null {
  const text = ` ${norm(line)} `;
  for (const n of NAMES) if (text.includes(` ${n.key} `)) return { name: n.name, exact: true };
  const words = norm(line).split(' ');
  for (const n of NAMES) {
    if (n.key.length < 6) continue; // short names (dT, MMR…) only on exact match
    const size = n.key.split(' ').length;
    const allowed = n.key.length >= 9 ? 2 : 1;
    for (let i = 0; i + size <= words.length; i++) {
      if (levenshtein(words.slice(i, i + size).join(' '), n.key) <= allowed) return { name: n.name, exact: false };
    }
  }
  return null;
}

/** Date as YYYY-MM-DD, or YYYY when only the year is readable. Two-digit years pivot on the reference year. */
export function findDate(line: string, referenceYear: number): string | null {
  const full = /(?<![\d])(\d{1,2})\s?[./-]\s?(\d{1,2})\s?[./-]\s?(\d{4}|\d{2})(?![\d])/.exec(line);
  if (full) {
    const day = +full[1], month = +full[2];
    let year = +full[3];
    if (full[3].length === 2) year += year <= referenceYear % 100 ? 2000 : 1900;
    if (day >= 1 && day <= 31 && month >= 1 && month <= 12 && year >= 1900 && year <= referenceYear) {
      return `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    }
  }
  const year = /(?<![\d])(19\d{2}|20\d{2})(?![\d])/.exec(line);
  if (year && +year[1] <= referenceYear) return year[1];
  return null;
}

export function extractCandidates(lines: string[], referenceYear: number): BookletEntry[] {
  return lines.flatMap(raw => {
    const line = raw.trim();
    if (!line) return [];
    const date = findDate(line, referenceYear);
    const product = findProduct(line);
    if (!date && !product) return [];
    return [{ date: date ?? '', product: product?.name ?? '', raw: line, legible: 'uncertain' as const, verified: 'none' as const }];
  });
}
