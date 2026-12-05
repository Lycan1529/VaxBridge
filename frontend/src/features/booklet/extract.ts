/*
 * Turns OCR text lines from a booklet photo into CANDIDATE entries for pharmacist review.
 * Only two things are picked out: a date and a known vaccine name (the engine's product list).
 * Every candidate is marked uncertain and unconfirmed (no stamp): nothing read from a photo is
 * used until the pharmacist confirms or corrects it. Nothing is guessed: a line with a date but no
 * known product stays an unrecognised candidate; a line with neither is ignored.
 */
import { KNOWN_PRODUCT_NAMES, PRODUCT_ANTIGENS } from '../../integration/engine';
import type { BookletEntry } from '../../integration/types';
import type { Box } from './ocr';

// any letter counts as a letter (ô, â, ï …): otherwise "Côte" splits into "c te" and "te" looks like a vaccine
const norm = (s: string) => s.toLowerCase().replace(/[®™]/g, '').replace(/[^\p{L}\p{N}]+/gu, ' ').trim();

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
  // two-letter names (Te, Td, dT) only as written, with their capitals: "te", "td" are ordinary words in French text
  const asWritten = (n: { name: string }) => new RegExp(`(^|[^\\p{L}])${n.name}($|[^\\p{L}])`, 'u').test(line);
  const hit = NAMES.find(n => text.includes(` ${n.key} `) && (n.key.length > 2 || asWritten(n)));
  if (hit) {
    // names that differ only in capitals are different vaccines (DTPa = child dose, dTpa = adult dose): keep the case written
    const twins = NAMES.filter(n => n.key === hit.key);
    const written = twins.find(n => line.includes(n.name)) ?? twins.find(n => line.toLowerCase().includes(n.name.toLowerCase()) && n.name === n.name.toLowerCase()) ?? hit;
    return { name: written.name, exact: true };
  }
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
  // day month year separated by spaces only ("07 09 2004"): accepted with a four-digit year
  const spaced = /(?<![\d])(\d{1,2})\s+(\d{1,2})\s+((?:19|20)\d{2})(?![\d])/.exec(line);
  if (spaced) {
    const day = +spaced[1], month = +spaced[2], year = +spaced[3];
    if (day >= 1 && day <= 31 && month >= 1 && month <= 12 && year <= referenceYear) {
      return `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    }
  }
  const year = /(?<![\d])(19\d{2}|20\d{2})(?![\d])/.exec(line);
  if (year && +year[1] <= referenceYear) return year[1];
  return null;
}

/** Booklet page from a printed page heading (DE/FR/IT), or null if the line is not a heading. */
export function pageHeading(line: string): BookletEntry['page'] | null {
  const t = line.toLowerCase();
  const dtpWords = ['diphth', 'dipht', 'tetanus', 'tétanos', 'tetanos', 'pertuss', 'coqueluche', 'poliomy'].filter(w => t.includes(w)).length;
  if (dtpWords >= 2) return 'dtp';
  if (/(masern|rougeole|morbillo).*(mumps|oreillons|orecchioni)|(mumps|oreillons).*(röteln|rubéole|rosolia)/.test(t)) return 'mmr';
  if (/frühsommer|meningoenzeph|encéphalite à tiques|encefalite da zecche/.test(t)) return 'tbe';
  if (/grippe\s*\(influenza\)|grippe saisonni|influenza stagionale/.test(t)) return 'influenza';
  if (/andere impfungen|autres vaccinations|altre vaccinazioni/.test(t)) return 'other';
  return null;
}

const BIRTH_LABEL = /geburtsdatum|date de naissance|data di nascita/i;
/** The personal-details page (name, address, postcode) holds no vaccinations: only the birth date is read there. */
const PERSONAL_PAGE = /pers[öo]e?nliche angaben|donn[ée]es personnelles|dati personali/i; // OCR often drops the accents
const PERSONAL_LABEL = /^\W*(name|nom|nome|vorname|prénom|cognome|adresse|address|indirizzo|geschlecht|sexe|sesso|allergi|bemerkungen|remarques|osservazioni)\b/i;
const TABLE_HEADER = /\b(datum|date|data)\b.*\b(impfstoff|vaccin|vaccino)\b|stempel und unterschrift|timbre et signature/i;
/** Expiry dates on vaccine stickers ("EXP: 08.2016") and other month.year tokens are not dose dates. */
const stripExpiry = (line: string) => line.replace(/\bexp\b\W*\d{1,2}\s?[./]\s?\d{4}/gi, ' ').replace(/(?<![\d.])\d{1,2}[./]\d{4}(?![\d.])/g, ' ');
/** OCR confuses a few letters with digits inside date-like tokens: l|I→1, O/o→0. Only tokens that are already mostly digits. */
const fixDigits = (line: string) => line.replace(/(?<![A-Za-z])[\dlIoO|]{1,2}[.,][\dlIoO|]{1,2}[.,][\dlIoO|]{2,4}(?![A-Za-z])/g,
  tok => tok.replace(/[lI|]/g, '1').replace(/[oO]/g, '0').replace(/,/g, '.'));
const YEAR_ONLY_ZONE = 12; // a year alone counts only in the date column, at the start of the line

export type PhotoEntry = BookletEntry & { photoPage: number | null; photoY: number | null; box?: Box | null; confidence?: number | null };
export interface PhotoReading { entries: PhotoEntry[]; birthDate: string | null }
/** A text line, optionally with its position (see ocr.ts). Plain strings are joined only when clearly one sticker. */
export type TextLine = string | { text: string; page: number; y: number; box?: Box; confidence?: number | null };

/** Half a table row on a booklet page (rows are ~8 % of the page height). Lines closer than this are on the same row. */
const SAME_ROW = 0.035;

interface Row extends BookletEntry { at?: { page: number; y: number }; box?: Box; conf?: number | null; seq: number; used?: boolean }
/** The smallest region holding both (a sticker and the handwritten date on the same row). */
const union = (a?: Box, b?: Box): Box | undefined => {
  if (!a || !b) return a ?? b;
  const x = Math.min(a.x, b.x), y = Math.min(a.y, b.y);
  return { x, y, width: Math.max(a.x + a.width, b.x + b.width) - x, height: Math.max(a.y + a.height, b.y + b.height) - y };
};
const lower = (a?: number | null, b?: number | null) => (a == null || b == null ? null : Math.min(a, b));

const antigensOf = (r: Row) => PRODUCT_ANTIGENS[r.product] ?? [];
/** Same vaccine family: one has no product, or one product's antigens include the other's (dTpa ⊂ Boostrix, ROR ⊂ Priorix). */
function compatible(a: Row, b: Row) {
  if (!a.product || !b.product) return true;
  const x = antigensOf(a), y = antigensOf(b);
  if (!x.length || !y.length) return a.product === b.product;
  return x.every(g => y.includes(g)) || y.every(g => x.includes(g));
}
/** The dated line may only add a date to the brand line: its product, if any, must be part of the brand (dTpa ⊂ Boostrix). */
function within(dated: Row, brand: Row) {
  if (!dated.product) return true;
  const x = antigensOf(dated), y = antigensOf(brand);
  return x.length ? x.every(g => y.includes(g)) : dated.product === brand.product;
}
const richer = (a: Row, b: Row) => (antigensOf(b).length > antigensOf(a).length || (antigensOf(b).length === antigensOf(a).length && b.product.length > a.product.length)) ? b : a;
function sameRow(a: Row, b: Row): number | null {
  if (a.at && b.at) return a.at.page === b.at.page && Math.abs(a.at.y - b.at.y) <= SAME_ROW ? Math.abs(a.at.y - b.at.y) : null;
  // without positions: only the very next line, and only if it is clearly the same sticker (lot number or a matching generic)
  return b.seq === a.seq + 1 && (/\blot\b/i.test(b.raw ?? '') || (!!b.product && !!a.product)) ? 0 : null;
}

/**
 * Turns the OCR lines of one or more booklet pages into candidates.
 * - Page headings set the page of the following rows and produce no candidate; table headers are skipped.
 * - A sticker prints the brand on one line while the handwritten date sits in the date column of the same row:
 *   a product-only line is joined with the nearest dated line ON THE SAME ROW (by position), if that line names
 *   nothing or only part of the same vaccine. The brand name wins over a generic like "dTpa". Leftover generic lines of that sticker go.
 * - Birth date is read from its label; dose dates before it are not trusted and left empty for the pharmacist.
 */
export function readBookletText(lines: TextLine[], referenceYear: number, knownBirthDate?: string | null): PhotoReading {
  let page: BookletEntry['page'] | undefined;
  let birthDate: string | null = null;
  let personal = false, personalPage = -1;
  const rows: Row[] = [];
  lines.forEach((l, seq) => {
    const line = (typeof l === 'string' ? l : l.text).trim();
    if (!line) return;
    // the personal page ends with its page: the facing page of the same photo is a vaccination page
    if (typeof l !== 'string' && l.page !== personalPage) personal = false;
    const heading = pageHeading(line);
    if (heading) { page = heading; personal = false; return; }
    if (PERSONAL_PAGE.test(line)) { personal = true; personalPage = typeof l === 'string' ? -1 : l.page; return; }
    if (TABLE_HEADER.test(line)) return;
    if (BIRTH_LABEL.test(line)) {
      const d = findDate(fixDigits(line), referenceYear);
      if (d && d.length === 10) birthDate = d;
      return;
    }
    if (personal || PERSONAL_LABEL.test(line)) return;
    const clean = fixDigits(stripExpiry(line));
    let date = findDate(clean, referenceYear);
    if (date && date.length === 4 && clean.indexOf(date) > YEAR_ONLY_ZONE) date = null;
    const product = findProduct(clean);
    if (!date && !product) return;
    rows.push({ date: date ?? '', product: product?.name ?? '', raw: line, ...(page ? { page } : {}), legible: 'uncertain', // OCR cannot tell a stamp or signature: left unknown
      seq, ...(typeof l === 'string' ? {} : { at: { page: l.page, y: l.y }, box: l.box, conf: l.confidence ?? null }) });
  });

  const out: Row[] = [];
  for (const brand of rows) {
    if (brand.used || !brand.product || brand.date) continue;
    let best: Row | null = null, bestGap = Infinity;
    for (const r of rows) {
      if (r === brand || r.used || !r.date || !within(r, brand)) continue;
      const gap = sameRow(brand, r);
      if (gap !== null && gap < bestGap) { best = r; bestGap = gap; }
    }
    if (!best) continue;
    const name = richer(brand, best);
    out.push({ ...best, product: name.product, raw: [brand, best].sort((a, b) => a.seq - b.seq).map(r => r.raw).join(' / '),
      seq: Math.min(brand.seq, best.seq), at: brand.at ?? best.at, box: union(brand.box, best.box), conf: lower(brand.conf, best.conf) });
    brand.used = best.used = true;
  }
  for (const r of rows) {
    if (r.used) continue;
    // a dateless generic line printed on a sticker already joined on this row adds nothing
    if (!r.date && r.product && out.some(o => compatible(o, r) && sameRow(o, r) !== null)) continue;
    out.push(r);
  }
  out.sort((a, b) => a.at && b.at ? (a.at.page - b.at.page) || (a.at.y - b.at.y) : a.seq - b.seq);

  const birth = knownBirthDate || birthDate;
  // the position on the photo is kept so the pharmacist can trace each candidate back to where it was read
  const entries = out.map(({ at, box, conf, seq: _seq, used: _used, ...e }) => {
    const placed = { ...e, photoPage: at?.page ?? null, photoY: at?.y ?? null, box: box ?? null, confidence: conf ?? null };
    return (birth && e.date && e.date.length === 10 && e.date < birth) ? { ...placed, date: '' } : placed;
  });
  return { entries, birthDate };
}

/** Lines → candidates (kept for callers that only need the entries). */
export function extractCandidates(lines: TextLine[], referenceYear: number): PhotoEntry[] {
  return readBookletText(lines, referenceYear).entries;
}
