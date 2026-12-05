/*
 * Cross-check reader. Claude, called through the laptop's own server at ./api/verify (the API key never
 * reaches this page), reads the same photo independently. Where its reading and the on-device reading
 * differ, Claude's reading is used for the rows (it read the test booklets far more reliably); once that has
 * happened for a booklet, later pages are read by Claude alone. Nothing is confirmed by either reader:
 * every row stays pending until the pharmacist confirms, corrects or rejects it.
 * This is the only module that makes a network request, and only to this app's own server.
 */
import type { BookletEntry } from '../../integration/types';
import type { ReviewEntry } from '../../state';
import { engine } from '../../integration/engine';
import type { Box } from './ocr';
import type { PhotoEntry } from './extract';

export interface AiEntry { date: string | null; product: string | null; text: string; legible: boolean; confirmation?: 'stamp' | 'signature' | 'none' | 'unknown' | null;
  /** where Claude says it read the line, as fractions of the WHOLE photo (an estimate: the pharmacist checks or redraws it) */
  region?: Box | null }
export interface SecondReading { model: string; birthDate: string | null; entries: AiEntry[] }
/** agree: same date and same vaccine; differs: Claude read this line differently; missing: Claude found no such line */
export type SecondCheck = { status: 'agree'; ai: AiEntry } | { status: 'differs'; ai: AiEntry } | { status: 'missing' };

const api = (path: string) => new URL(path, document.baseURI).href;

export async function secondReaderAvailable(): Promise<boolean> {
  try {
    const r = await fetch(api('api/verify/status'), { cache: 'no-store' });
    return r.ok && (await r.json())?.enabled === true;
  } catch {
    return false; // file://, no server, or offline: the app works as before
  }
}

/** A smaller JPEG of the photo (long edge ≤ 1568 px, the size the API reads images at), made in memory: quicker to send over a hotspot. */
async function shrink(photo: Blob): Promise<{ data: string; mediaType: 'image/jpeg' }> {
  const bitmap = await createImageBitmap(photo);
  const scale = Math.min(1, 1568 / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext('2d')!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  const url = canvas.toDataURL('image/jpeg', 0.85);
  return { data: url.slice(url.indexOf(',') + 1), mediaType: 'image/jpeg' };
}

export class SecondReaderError extends Error {}

/** Hard limit for one page: past it the cross-check is abandoned and the device reading stands (team-lead target: 30 s, maximum 60 s). */
export const READ_DEADLINE_MS = 60_000;

export async function secondRead(photo: Blob, deadlineMs = READ_DEADLINE_MS): Promise<SecondReading> {
  const { data, mediaType } = await shrink(photo);
  const body = JSON.stringify({ image: data, mediaType }); // the shape claude-verify.mjs reads
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), deadlineMs);
  let r: Response;
  try { r = await fetch(api('api/verify'), { method: 'POST', headers: { 'content-type': 'application/json' }, body, signal: ctrl.signal }); }
  catch (e) { throw ctrl.signal.aborted ? new SecondReaderError('timeout_60s') : e; }
  finally { clearTimeout(timer); }
  const json = await r.json().catch(() => null);
  if (!r.ok || !json?.ok || !Array.isArray(json.entries)) throw new SecondReaderError(json?.error ?? `http_${r.status}`);
  return { model: String(json.model), birthDate: json.birthDate ?? null, entries: json.entries };
}

const norm = (s: string | null | undefined) => (s ?? '').toLowerCase().replace(/[®™]/g, '').replace(/[^a-z0-9]+/g, '');
/** Same vaccine: same name, one name containing the other, or the engine resolves both to the same product / antigens. */
export function sameProduct(a: string | null | undefined, b: string | null | undefined): boolean {
  const x = norm(a), y = norm(b);
  if (!x || !y) return false;
  if (x === y || (Math.min(x.length, y.length) >= 4 && (x.includes(y) || y.includes(x)))) return true;
  const p = engine.resolveProduct(a ?? ''), q = engine.resolveProduct(b ?? '');
  if (!p || !q) return false;
  if (p.key === q.key) return true;
  const ag = (h: typeof p) => [...h.product.antigens].sort().join('+');
  return ag(p) === ag(q);
}

/**
 * Compares the rows read on the device from ONE photo with Claude's reading of the same photo.
 * Each of Claude's entries is used at most once. Entries left over are lines only Claude found.
 */
export function compareReadings(rows: Pick<ReviewEntry, 'id' | 'date' | 'product'>[], ai: AiEntry[]): { checks: Record<number, SecondCheck>; extra: AiEntry[] } {
  const free = ai.map((_, i) => i);
  const take = (i: number) => { free.splice(free.indexOf(i), 1); return ai[i]; };
  const checks: Record<number, SecondCheck> = {};
  // 1st pass: exact agreement (same date, same vaccine)
  for (const r of rows) {
    const i = free.find(k => ai[k].date && ai[k].date === r.date && sameProduct(ai[k].product, r.product));
    if (i !== undefined) checks[r.id] = { status: 'agree', ai: take(i) };
  }
  // 2nd pass: the same line read differently (same date, or same vaccine with another date)
  for (const r of rows) {
    if (checks[r.id]) continue;
    const i = free.find(k => ai[k].date && ai[k].date === r.date)
      ?? free.find(k => sameProduct(ai[k].product, r.product) && !rows.some(o => o.id !== r.id && !checks[o.id] && o.date && o.date === ai[k].date));
    checks[r.id] = i !== undefined ? { status: 'differs', ai: take(i) } : { status: 'missing' };
  }
  return { checks, extra: free.map(k => ai[k]) };
}

/** The first day-first date written in a line (d.m.yy or dd.mm.yyyy) as YYYY-MM-DD, or '' if there is none. */
export function dateInLine(text: string, thisYear: number): string {
  const m = /(?:^|[^\d.])(\d{1,2})\.(\d{1,2})\.(\d{4}|\d{2})(?![\d.])/.exec(text);
  if (!m) return '';
  const day = +m[1], month = +m[2];
  let year = +m[3];
  if (m[3].length === 2) year += 2000 + year > thisYear ? 1900 : 2000;
  if (month < 1 || month > 12 || day < 1 || day > new Date(Date.UTC(year, month, 0)).getUTCDate()) return '';
  return `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

/**
 * Claude's lines as booklet rows. If Claude left the date empty but the line it copied has a date written in it
 * (e.g. "3.4.15 FSME-Immun"), that date is used. A date read only to the month (YYYY-MM) is kept as the year,
 * which the rules treat as "year only"; no day is ever filled in. Anything Claude was unsure of is "uncertain".
 * The stamp or signature Claude saw fills the Confirmation column; when it could not tell, the column stays empty.
 */
export function aiRows(ai: AiEntry[], thisYear: number, spread = false): (BookletEntry & Partial<PhotoEntry>)[] {
  return ai.map(a => {
    const month = !!a.date && /^\d{4}-\d{2}$/.test(a.date);
    const date = month ? a.date!.slice(0, 4) : a.date || dateInLine(a.text, thisYear);
    const row: BookletEntry = { date, product: a.product ?? '', raw: a.text, legible: a.legible && !month ? true : 'uncertain' };
    // stamp / signature as Claude saw it; shown in the Confirmation column and checked by the pharmacist with the row
    if (a.confirmation === 'stamp' || a.confirmation === 'signature' || a.confirmation === 'none') row.verified = a.confirmation;
    return { ...row, ...onPage(a.region, spread), confidence: null };
  });
}

/** Claude's region on the whole photo → the booklet page it is on (left/right of a spread) and the box on that page. */
export function onPage(r: Box | null | undefined, spread: boolean): Pick<PhotoEntry, 'photoPage' | 'photoY' | 'box'> {
  if (!r) return { photoPage: null, photoY: null, box: null };
  if (!spread) return { photoPage: 0, photoY: r.y + r.height / 2, box: r };
  const page = r.x + r.width / 2 < 0.5 ? 0 : 1;
  const left = Math.max(0, r.x * 2 - page), right = Math.min(1, (r.x + r.width) * 2 - page);
  if (right <= left) return { photoPage: page, photoY: r.y + r.height / 2, box: null };
  return { photoPage: page, photoY: r.y + r.height / 2, box: { x: left, y: r.y, width: right - left, height: r.height } };
}

/** True when the two readings of one photo match line for line (nothing differs, nothing missing, nothing extra). */
export function readingsMatch(c: { checks: Record<number, SecondCheck>; extra: AiEntry[] }): boolean {
  return c.extra.length === 0 && Object.values(c.checks).every(x => x.status === 'agree');
}
