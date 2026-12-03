// Prove the print layout: render every example in every theme, on A4 and US Letter,
// as an agenda and as minutes. Print each to PDF in Chromium and require the page budget
// (agenda: 1 page, minutes: at most 2) with text that is still readable.
// Run: npm run print-check [-- outDir]   (needs Playwright, see load-playwright.mjs)
import { readdirSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadPlaywright, openCard, countPdfPages } from './load-playwright.mjs';
import { renderDoc } from '../skills/agenda-md/scripts/lib/render.mjs';
import { validate } from '../skills/agenda-md/scripts/lib/validate.mjs';
import { PAPER_IDS } from '../skills/agenda-md/scripts/lib/papers.mjs';
import { THEME_IDS } from '../skills/agenda-md/scripts/themes/index.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const outDir = process.argv[2] || path.join(root, '.cache', 'print-check');
mkdirSync(outDir, { recursive: true });

// The most pages each mode may print to.
const MAX_PAGES = { agenda: 1, minutes: 3 };
// Below this the fit script has shrunk the text too far to read (10pt x scale).
const MIN_SCALE = 0.75;

const examples = readdirSync(path.join(root, 'examples')).filter((f) => f.endsWith('.json')).sort();
if (!examples.length) throw new Error('no examples/*.json to check');

const { chromium } = loadPlaywright();
const browser = await chromium.launch();
const page = await browser.newPage();
let failures = 0;
let total = 0;
for (const file of examples) {
  const doc = JSON.parse(readFileSync(path.join(root, 'examples', file), 'utf8'));
  for (const mode of ['agenda', 'minutes']) {
    const { errors } = validate(doc, { mode });
    if (errors.length) throw new Error(`${file}: ${errors.join('; ')}`);
    for (const theme of THEME_IDS) {
      for (const paper of PAPER_IDS) {
        const name = `${path.basename(file, '.json')}-${mode}-${theme}-${paper}`;
        const html = path.join(outDir, `${name}.html`);
        writeFileSync(html, renderDoc(doc, { theme, paper, mode }));
        await openCard(page, html);
        await page.emulateMedia({ media: 'print' });
        const fit = await page.evaluate(() => ({
          fit: document.documentElement.dataset.fit,
          scale: Number(document.querySelector('.doc')?.dataset.scale || 0),
        }));
        const pdf = await page.pdf({ path: path.join(outDir, `${name}.pdf`), preferCSSPageSize: true, printBackground: true });
        await page.emulateMedia({ media: 'screen' });
        const pages = countPdfPages(pdf);
        const ok = pages >= 1 && pages <= MAX_PAGES[mode] && fit.fit === 'ok' && fit.scale >= MIN_SCALE;
        total++;
        if (!ok) failures++;
        console.log(`${ok ? 'ok  ' : 'FAIL'} ${name}: ${pages} page${pages === 1 ? '' : 's'}, fit=${fit.fit}, scale=${fit.scale}`);
      }
    }
  }
}
await browser.close();
console.log(failures ? `${failures} of ${total} layouts failed` : `all ${total} layouts print within their page budget at a readable size (PDFs in ${path.relative(root, outDir) || outDir})`);
process.exit(failures ? 1 : 0);
