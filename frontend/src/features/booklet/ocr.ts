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

const TARGET_HEIGHT = 2800; // px per page after enlarging; Tesseract reads handwriting-sized text best around here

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

/** One canvas per booklet page: two for a landscape spread, one otherwise. */
export async function preparePages(image: Blob): Promise<HTMLCanvasElement[]> {
  const bitmap = await createImageBitmap(image);
  const spread = bitmap.width > bitmap.height * 1.2;
  const pageWidth = spread ? Math.floor(bitmap.width / 2) : bitmap.width;
  const scale = Math.min(3, Math.max(1, TARGET_HEIGHT / bitmap.height));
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
export interface OcrLine { text: string; page: number; y: number }

export async function readBookletPhoto(image: Blob, onProgress?: (fraction: number) => void): Promise<OcrLine[]> {
  const pages = await preparePages(image);
  const base = new URL('./ocr/', document.baseURI).href;
  let done = 0;
  const worker = await createWorker(['deu', 'fra'], 1, {
    workerPath: `${base}worker.min.js`,
    corePath: `${base}core`,
    langPath: `${base}lang`,
    gzip: true,
    workerBlobURL: false,
    cacheMethod: 'none',
    logger: m => { if (m.status === 'recognizing text') onProgress?.((done + m.progress) / pages.length); },
  });
  try {
    const lines: OcrLine[] = [];
    for (const [index, page] of pages.entries()) {
      const { data } = await worker.recognize(page);
      for (const l of data.lines ?? []) {
        const text = l.text.trim();
        if (text) lines.push({ text, page: index, y: (l.bbox.y0 + l.bbox.y1) / 2 / page.height });
      }
      done++;
      page.width = page.height = 0; // release the pixels right away
    }
    return lines;
  } finally {
    await worker.terminate();
  }
}
