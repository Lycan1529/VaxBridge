// Copies the local OCR engine and German/French language data into public/ocr so the app reads
// booklet photos on the device (no CDN, no service). Run automatically before dev and build.
import { cpSync, mkdirSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const nm = join(root, 'node_modules');
const out = join(root, 'public', 'ocr');
mkdirSync(join(out, 'core'), { recursive: true });
mkdirSync(join(out, 'lang'), { recursive: true });
const copies = [
  ['tesseract.js/dist/worker.min.js', 'worker.min.js'],
  ...['tesseract-core-lstm.wasm.js', 'tesseract-core-simd-lstm.wasm.js']
    .map(f => [`tesseract.js-core/${f}`, `core/${f}`]),
  ['@tesseract.js-data/deu/4.0.0_best_int/deu.traineddata.gz', 'lang/deu.traineddata.gz'],
  ['@tesseract.js-data/fra/4.0.0_best_int/fra.traineddata.gz', 'lang/fra.traineddata.gz'],
];
for (const [from, to] of copies) {
  const src = join(nm, from);
  if (!existsSync(src)) throw new Error(`Missing OCR asset ${from} – run npm ci`);
  cpSync(src, join(out, to));
}
console.log(`OCR assets copied to public/ocr (${copies.length} files)`);
