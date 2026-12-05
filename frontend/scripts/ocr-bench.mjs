#!/usr/bin/env node
/*
 * Measures the booklet photo reader against the hand transcription in engine/tests/fixtures/booklets.json.
 * Runs the REAL app (vite preview) in the bundled Chromium, uploads each photo, presses "read" and scrapes
 * the candidate rows. Photos are never copied or committed: pass their paths on the command line.
 *
 *   npm run build && node scripts/ocr-bench.mjs B1=/path/p1.jpg,/path/p2.jpg B2=/path/p3.jpg ...
 *
 * Score per booklet entry: date found, product found, both found on the same candidate row.
 */
import { spawn } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');

const truth = JSON.parse(readFileSync(new URL('../../engine/tests/fixtures/booklets.json', import.meta.url)));
const verbose = process.argv.includes('--verbose');
const reportAt = process.argv.indexOf('--report');
const reportFile = reportAt > 0 ? process.argv[reportAt + 1] : null; // markdown: expected vs read, per entry
const report = [];
const jobs = process.argv.slice(2).filter((a, i, all) => a !== '--verbose' && a !== '--report' && all[i - 1] !== '--report').map(a => { const [id, files] = a.split('='); return { id, files: files.split(',') }; });
if (!jobs.length) { console.error('usage: node scripts/ocr-bench.mjs B1=a.jpg,b.jpg B2=...'); process.exit(2); }

const port = 4199;
const server = spawn('npx', ['vite', 'preview', '--port', String(port), '--strictPort'], { stdio: 'ignore' });
await new Promise(r => setTimeout(r, 2500));
const key = s => (s || '').toLowerCase().replace(/[®™]/g, '').replace(/[^a-z0-9]/g, '');
const sameProduct = (a, b) => { const x = key(a), y = key(b); return !!x && !!y && (x === y || x.includes(y) || y.includes(x)); };
const swissToIso = s => { const m = /^(\d{2})\.(\d{2})\.(\d{4})$/.exec(s); return m ? `${m[3]}-${m[2]}-${m[1]}` : /^\d{4}$/.test(s) ? s : ''; };

let totals = { n: 0, date: 0, product: 0, both: 0, cands: 0, junk: 0, ms: 0, photos: 0 };
const browser = await chromium.launch();
try {
  for (const job of jobs) {
    const page = await browser.newPage();
    const external = [];
    page.on('request', r => { if (!r.url().startsWith(`http://localhost:${port}`) && !r.url().startsWith('blob:') && !r.url().startsWith('data:')) external.push(r.url()); });
    await page.goto(`http://localhost:${port}/`);
    await page.getByRole('tab', { name: /Impfausweis|Libretto|Carnet|booklet/i }).click();
    for (const file of job.files) {
      await page.locator('input[type=file]:not([capture])').setInputFiles(file);
      const t0 = Date.now();
      await page.locator('.photo-actions button.primary').click();
      await page.locator('.photo .gate').waitFor({ timeout: 120000 });
      totals.ms += Date.now() - t0; totals.photos++;
    }
    const rows = await page.locator('table.entries tbody tr').evaluateAll(trs => trs.map(tr => {
      const td = tr.querySelectorAll('td');
      return { date: td[0].innerText.trim(), product: (td[1].childNodes[0]?.textContent || '').trim(), raw: (td[2].childNodes[0]?.textContent || '').trim() };
    }));
    const cands = rows.map(r => ({ ...r, iso: swissToIso(r.date) }));
    const want = truth[job.id].entries;
    if (verbose) for (const c of cands) console.log(`  > ${c.date} | ${c.product} | ${c.raw}`);
    console.log(`\n=== ${job.id} · ${truth[job.id].patient} · ${cands.length} candidates for ${want.length} entries${external.length ? ' · EXTERNAL REQUESTS: ' + external.join(' ') : ''}`);
    const used = new Set();
    for (const w of want) {
      const d = cands.some(c => c.iso === w.date), p = cands.some(c => sameProduct(c.product, w.product));
      const bi = cands.findIndex(c => c.iso === w.date && sameProduct(c.product, w.product));
      if (bi >= 0) used.add(bi);
      totals.n++; totals.date += d; totals.product += p; totals.both += bi >= 0;
      const near = bi >= 0 ? cands[bi] : cands.find(c => sameProduct(c.product, w.product)) ?? cands.find(c => c.iso === w.date);
      report.push({ id: job.id, mark: bi >= 0 ? '✔' : d || p ? '½' : '✘', want: w, near });
      console.log(`${bi >= 0 ? '✔' : d || p ? '½' : '✘'} ${w.date.padEnd(10)} ${w.product.padEnd(24)} ${bi >= 0 ? '' : `date:${d ? 'y' : 'n'} product:${p ? 'y' : 'n'}`}`);
    }
    const junk = cands.filter((c, i) => !used.has(i) && !want.some(w => w.date === c.iso || sameProduct(c.product, w.product)));
    totals.cands += cands.length; totals.junk += junk.length;
    for (const j of junk) { console.log(`  · extra: ${j.date} | ${j.product} | ${j.raw}`); report.push({ id: job.id, mark: '+', want: null, near: j }); }
    await page.close();
  }
} finally { await browser.close(); server.kill(); }
const pct = x => `${Math.round((100 * x) / totals.n)} %`;
console.log(`\nTOTAL ${totals.n} entries · date ${pct(totals.date)} · product ${pct(totals.product)} · both on one row ${pct(totals.both)} · ${totals.cands} candidates, ${totals.junk} matching nothing · ${Math.round(totals.ms / totals.photos)} ms per photo`);
if (reportFile) {
  const { writeFileSync } = await import('node:fs');
  const cell = x => String(x ?? '').replace(/\|/g, '/').replace(/\s+/g, ' ').slice(0, 80) || '—';
  const lines = ['| Booklet | Result | Correct date | Correct product | App read: date | App read: product | Raw OCR text |', '|---|---|---|---|---|---|---|'];
  for (const r of report) lines.push(`| ${r.id} | ${r.mark} | ${cell(r.want?.date)} | ${cell(r.want?.product)} | ${cell(r.near?.date)} | ${cell(r.near?.product)} | ${cell(r.near?.raw)} |`);
  lines.push('', `TOTAL ${totals.n} entries · date ${pct(totals.date)} · product ${pct(totals.product)} · both on one row ${pct(totals.both)} · ${totals.cands} candidates, ${totals.junk} matching nothing`);
  writeFileSync(reportFile, lines.join('\n') + '\n');
}
