// Build the website assets from the real engine. Never hand-draw a sample.
//   site/examples/<example>.html          the agenda, in the example's own theme
//   site/examples/<example>-minutes.html  the minutes, same theme
//   site/examples/<example>.txt / .ics    the plain-text version and the calendar file
//   site/shots/<theme>.jpg                 the agenda of the example that uses that theme
//   site/shots/minutes.jpg                 page one of the board minutes
//   site/sitemap.xml                       the home page plus every example page
// Run: npm run site            (shots need Playwright; skip them with --no-shots)
import { readdirSync, readFileSync, writeFileSync, mkdirSync, rmSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { renderDoc } from '../skills/agenda-md/scripts/lib/render.mjs';
import { toPlain } from '../skills/agenda-md/scripts/lib/plain.mjs';
import { toIcs } from '../skills/agenda-md/scripts/lib/ics.mjs';
import { validate } from '../skills/agenda-md/scripts/lib/validate.mjs';

const SITE_URL = 'https://isatimur.github.io/agenda-md/';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const site = path.join(root, 'site');
const exDir = path.join(site, 'examples');
const shotDir = path.join(site, 'shots');
rmSync(exDir, { recursive: true, force: true });
for (const d of [exDir, shotDir]) mkdirSync(d, { recursive: true });

const examples = readdirSync(path.join(root, 'examples')).filter((f) => f.endsWith('.json')).sort();
const pages = [];
const docs = [];
for (const file of examples) {
  const name = path.basename(file, '.json');
  const doc = JSON.parse(readFileSync(path.join(root, 'examples', file), 'utf8'));
  for (const mode of ['agenda', 'minutes']) {
    const { errors } = validate(doc, { mode });
    if (errors.length) throw new Error(`${file}: ${errors.join('; ')}`);
  }
  const stem = path.join(exDir, name);
  writeFileSync(`${stem}.html`, renderDoc(doc, { mode: 'agenda' }));
  writeFileSync(`${stem}-minutes.html`, renderDoc(doc, { mode: 'minutes' }));
  writeFileSync(`${stem}.txt`, toPlain(doc, { mode: 'agenda' }));
  writeFileSync(`${stem}-minutes.txt`, toPlain(doc, { mode: 'minutes' }));
  writeFileSync(`${stem}.ics`, toIcs(doc, { now: Date.UTC(2026, 11, 3, 12) }));
  pages.push(`${name}.html`, `${name}-minutes.html`);
  docs.push({ name, theme: doc.theme });
}
console.log(`rendered ${pages.length} pages, ${examples.length * 3} text and calendar files into site/examples/`);

const today = new Date().toISOString().slice(0, 10);
const urls = [`  <url><loc>${SITE_URL}</loc><lastmod>${today}</lastmod></url>`].concat(pages.map((p) => `  <url><loc>${SITE_URL}examples/${p}</loc></url>`));
writeFileSync(
  path.join(site, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`,
);
console.log(`wrote site/sitemap.xml: ${urls.length} URLs`);

if (!process.argv.includes('--no-shots')) {
  const { loadPlaywright, openCard } = await import('./load-playwright.mjs');
  const { chromium } = loadPlaywright();
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1000, height: 1300 }, deviceScaleFactor: 1.6 });
  for (const d of docs) {
    await openCard(page, path.join(exDir, `${d.name}.html`));
    const fit = await page.evaluate(() => document.documentElement.dataset.fit);
    if (fit !== 'ok') throw new Error(`${d.name}: the text does not fit the page`);
    const target = path.join(shotDir, `${d.theme}.jpg`);
    await (await page.$('.doc')).screenshot({ path: target, type: 'jpeg', quality: 88 });
    console.log(`shot site/shots/${d.theme}.jpg`);
  }
  // Page one of the board minutes (the first A4 page of the sheet).
  await openCard(page, path.join(exDir, 'board-meeting-minutes.html'));
  const box = await (await page.$('.doc')).boundingBox();
  await page.screenshot({ path: path.join(shotDir, 'minutes.jpg'), type: 'jpeg', quality: 88, clip: { x: box.x, y: box.y, width: box.width, height: Math.round((box.width * 297) / 210) } });
  console.log('shot site/shots/minutes.jpg');
  await browser.close();
}
