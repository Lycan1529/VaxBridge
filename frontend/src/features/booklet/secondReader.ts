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

export interface AiEntry { date: string | null; product: string | null; text: string; legible: boolean }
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

/** A smaller JPEG of the photo (long edge ≤ 2000 px), made in memory: quicker to send over a hotspot. */
async function shrink(photo: Blob): Promise<{ data: string; mediaType: 'image/jpeg' }> {
  const bitmap = await createImageBitmap(photo);
  const scale = Math.min(1, 2000 / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext('2d')!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  const url = canvas.toDataURL('image/jpeg', 0.9);
  return { data: url.slice(url.indexOf(',') + 1), mediaType: 'image/jpeg' };
}

export class SecondReaderError extends Error {}

export async function secondRead(photo: Blob): Promise<SecondReading> {
  const { data, mediaType } = await shrink(photo);
  const body = JSON.stringify({ image: data, mediaType }); // the shape claude-verify.mjs reads
  const r = await fetch(api('api/verify'), { method: 'POST', headers: { 'content-type': 'application/json' }, body });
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

/**
 * Claude's lines as booklet rows. A date read only to the month (YYYY-MM) is kept as the year, which the rules
 * treat as "year only"; the full line stays in the original text. Anything Claude was unsure of is "uncertain".
 */
export function aiRows(ai: AiEntry[]): BookletEntry[] {
  return ai.map(a => {
    const month = !!a.date && /^\d{4}-\d{2}$/.test(a.date);
    return { date: month ? a.date!.slice(0, 4) : a.date ?? '', product: a.product ?? '', raw: a.text, legible: a.legible && !month ? true : 'uncertain' };
  });
}

/** True when the two readings of one photo match line for line (nothing differs, nothing missing, nothing extra). */
export function readingsMatch(c: { checks: Record<number, SecondCheck>; extra: AiEntry[] }): boolean {
  return c.extra.length === 0 && Object.values(c.checks).every(x => x.status === 'agree');
}
