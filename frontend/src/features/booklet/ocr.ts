/*
 * Reads a booklet photo ON THIS DEVICE with the bundled Tesseract engine (public/ocr, copied from npm).
 * No service, no CDN. Language data is not cached (cacheMethod 'none'), so nothing is stored.
 * Returns plain text lines; extract.ts turns them into candidates that the pharmacist must confirm.
 */
import { createWorker } from 'tesseract.js';

export async function readBookletPhoto(image: Blob, onProgress?: (fraction: number) => void): Promise<string[]> {
  const base = new URL('./ocr/', document.baseURI).href;
  const worker = await createWorker(['deu', 'fra'], 1, {
    workerPath: `${base}worker.min.js`,
    corePath: `${base}core`,
    langPath: `${base}lang`,
    gzip: true,
    workerBlobURL: false,
    cacheMethod: 'none',
    logger: m => { if (m.status === 'recognizing text') onProgress?.(m.progress); },
  });
  try {
    const { data } = await worker.recognize(image);
    return data.text.split('\n').map(l => l.trim()).filter(Boolean);
  } finally {
    await worker.terminate();
  }
}
