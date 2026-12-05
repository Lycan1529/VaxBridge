/*
 * Reads a booklet photo ON THIS DEVICE with the bundled Tesseract engine (public/ocr, copied from npm).
 * No service, no CDN. Language data is not cached (cacheMethod 'none'), so nothing is stored.
 * Returns plain text lines; extract.ts turns them into candidates that the pharmacist must confirm.
 *
 * Measured on the five fictional booklets B1–B5: reading a two-page spread in one go mixes the lines
 * of both pages. So a landscape photo is split into its left and right page, and each page is turned
 * grey, contrast-stretched and enlarged before it is read. All of this happens on in-memory canvases.
 */
import { createWorker } from 'tesseract.js';
import type Tesseract from 'tesseract.js';

// px per page height. Measured on the 12 photos of B1–B5 (05.12.2026): 1600 reads as well as 2800
// (date + product right on one row: 24 % both) with fewer junk rows, and is 28 % faster.
// Camera photos (about 4000 × 3000) are shrunk to it, small photos enlarged (at most 3×).
const TARGET_HEIGHT = 1600;

/** Grey + contrast stretch (1st–99th percentile) in place. */
function stretchContrast(ctx: CanvasRenderingContext2D, width: number, height: number) {
  const img = ctx.getImageData(0, 0, width, height);
  const px = img.data;
  const hist = new Uint32Array(256);
  for (let i = 0; i < px.length; i += 4) {
    const y = (px[i] * 299 + px[i + 1] * 587 + px[i + 2] * 114) / 1000 | 0;
    px[i] = y; hist[y]++;
  }
  const total = px.length / 4;
  let lo = 0, hi = 255, acc = 0;
  while (lo < 255 && (acc += hist[lo]) < total * 0.01) lo++;
  acc = 0;
  while (hi > 0 && (acc += hist[hi]) < total * 0.01) hi--;
  const range = Math.max(1, hi - lo);
  for (let i = 0; i < px.length; i += 4) {
    const v = Math.max(0, Math.min(255, ((px[i] - lo) * 255) / range));
    px[i] = px[i + 1] = px[i + 2] = v;
  }
  ctx.putImageData(img, 0, 0);
}

/** A landscape photo is a two-page spread: read (and shown) as a left and a right page. */
export const isSpread = (width: number, height: number) => width > height * 1.2;

/** One canvas per booklet page: two for a landscape spread, one otherwise. */
export async function preparePages(image: Blob): Promise<HTMLCanvasElement[]> {
  const bitmap = await createImageBitmap(image);
  const spread = isSpread(bitmap.width, bitmap.height);
  const pageWidth = spread ? Math.floor(bitmap.width / 2) : bitmap.width;
  const scale = Math.min(3, TARGET_HEIGHT / bitmap.height);
  const pages = (spread ? [0, pageWidth] : [0]).map(left => {
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(pageWidth * scale);
    canvas.height = Math.round(bitmap.height * scale);
    const ctx = canvas.getContext('2d', { willReadFrequently: true })!;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(bitmap, left, 0, pageWidth, bitmap.height, 0, 0, canvas.width, canvas.height);
    stretchContrast(ctx, canvas.width, canvas.height);
    return canvas;
  });
  bitmap.close();
  return pages;
}

/** One OCR text line with where it sits: booklet page index within the photo and vertical centre (0 top … 1 bottom). */
export interface OcrLine { text: string; page: number; y: number; box?: Box; confidence?: number | null }
/** A region on one booklet page, as fractions of that page (0 … 1, top left origin). */
export interface Box { x: number; y: number; width: number; height: number }

/*
 * Readers are loaded once and kept for the session (memory only, nothing cached on disk): loading the engine
 * and language data takes a few seconds, so the second page and the next booklet start at once.
 * Two readers, so both pages of a spread are read at the same time.
 */
let readers: Promise<Tesseract.Worker>[] = [];
function reader(i: number): Promise<Tesseract.Worker> {
  const base = new URL('./ocr/', document.baseURI).href;
  readers[i] ??= createWorker(['deu', 'fra'], 1, {
    workerPath: `${base}worker.min.js`,
    corePath: `${base}core`,
    langPath: `${base}lang`,
    gzip: true,
    workerBlobURL: false,
    cacheMethod: 'none',
    logger: m => { if (m.status === 'recognizing text') progress[i]?.(m.progress); },
  }).catch(e => { readers[i] = undefined as never; throw e; });
  return readers[i];
}
const progress: ((p: number) => void)[] = [];

/**
 * Load the readers in the background (called when the app opens and again when the booklet tab opens; loading runs once).
 * One after the other: the first reader, enough for a single page, is ready in about half the time on a slow network.
 * Failures surface on first use.
 */
export function warmUpOcr() { reader(0).then(() => reader(1)).catch(() => {}); }

export async function readBookletPhoto(image: Blob, onProgress?: (fraction: number) => void): Promise<OcrLine[]> {
  const pages = await preparePages(image);
  const parts = pages.map(() => 0);
  const report = () => onProgress?.(parts.reduce((a, b) => a + b, 0) / pages.length);
  const perPage = await Promise.all(pages.map(async (page, index) => {
    const worker = await reader(index);
    progress[index] = p => { parts[index] = p; report(); };
    try {
      const { data } = await worker.recognize(page);
      const lines: OcrLine[] = [];
      for (const l of data.lines ?? []) {
        const text = l.text.trim();
        if (!text) continue;
        // where the line sits on this page (the region shown to the pharmacist) and the reader's own score for it
        const box = { x: l.bbox.x0 / page.width, y: l.bbox.y0 / page.height, width: (l.bbox.x1 - l.bbox.x0) / page.width, height: (l.bbox.y1 - l.bbox.y0) / page.height };
        lines.push({ text, page: index, y: (l.bbox.y0 + l.bbox.y1) / 2 / page.height, box, confidence: typeof l.confidence === 'number' ? l.confidence / 100 : null });
      }
      return lines;
    } finally {
      parts[index] = 1; report();
      page.width = page.height = 0; // release the pixels right away
    }
  }));
  return perPage.flat();
}
