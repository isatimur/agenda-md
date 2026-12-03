// Render a meeting document to one self-contained HTML file.
// The output is print-ready: @page matches the paper, and a small inline script
// shrinks the text in steps until the page count fits (data-fit="ok" on <html>).

import { esc, langDir, notesToHtml } from './text.mjs';
import { PAPERS, DEFAULT_PAPER, MARGIN } from './papers.mjs';
import { THEMES, THEME_IDS, DEFAULT_THEME } from '../themes/index.mjs';
import { buildModel, shortUrl, dueText } from './model.mjs';
import { safeUrl } from './validate.mjs';

const BASE_CSS = `
*{box-sizing:border-box;margin:0;padding:0}
html{-webkit-print-color-adjust:exact;print-color-adjust:exact;-webkit-text-size-adjust:100%}
body{background:#dcdcd8;min-height:100vh;display:flex;flex-wrap:wrap;gap:40px;justify-content:center;align-items:flex-start;padding:40px 16px}
.doc{position:relative;flex:none;width:var(--pw);min-height:var(--ph);padding:var(--mt) var(--mr) var(--mb) var(--ml);
  font-size:10pt;line-height:1.45;overflow-wrap:anywhere;background:var(--paper,#fff);
  box-shadow:0 1px 2px rgba(0,0,0,.08),0 14px 36px rgba(0,0,0,.16)}
.doc-in{display:block;zoom:var(--scale,1);width:calc(var(--cw) / var(--scale,1))}
.doc ul,.doc ol{list-style:none}
.doc a{color:inherit}
.doc .z{display:none}
.hd{break-inside:avoid}
.meta>div{break-inside:avoid}
.meta dd .block{display:block}
.people,.grp ul{display:flex;flex-wrap:wrap}
.items{counter-reset:none}
.item{display:grid;grid-template-columns:var(--when-w,4.6em) minmax(0,1fr);column-gap:var(--gap,1.1em);break-inside:avoid}
.item .line{display:flex;align-items:baseline;gap:.55em}
.item .tags{display:flex;flex-wrap:wrap;align-items:center}
.item .notes p+p,.item .notes p+ul,.item .notes ul+p{margin-top:.4em}
.item .notes li{position:relative;padding-inline-start:1em}
.item .notes li::before{content:"–";position:absolute;inset-inline-start:0}
.reads li{break-inside:avoid}
.reads .url{overflow-wrap:anywhere}
.out p+p{margin-top:.35em}
.acts{width:100%;border-collapse:collapse}
.acts th{text-align:start}
.acts tr{break-inside:avoid}
.acts td,.acts th{vertical-align:top}
.sec{break-after:avoid}
.runtime{display:flex;flex-wrap:wrap}
.preview{display:flex;flex-direction:column;align-items:center;gap:12px}
.preview figcaption{font:500 14px/1.3 system-ui,-apple-system,"Segoe UI",sans-serif;color:#26282c}
.preview figcaption span{color:#5f6368;font-weight:400}
@media print{
  html{background:var(--page-bg,#fff)}
  html,body{width:auto;height:auto}
  body{background:none;padding:0;display:block;min-height:0}
  .doc{box-shadow:none;width:auto;min-height:0;padding:0;background:none}
}`;

// Shrink the text in small steps until the content fits the page budget
// (data-pages pages, with a small safety margin). Runs again after web fonts
// load and before printing. Sets data-fit on <html> for the checks.
const FIT_SCRIPT = `(function(){function fit(){var root=document.documentElement,bad=0;var p=document.createElement('div');p.style.cssText='position:absolute;visibility:hidden;width:1px;height:100mm';document.body.appendChild(p);var mm=p.offsetHeight/100;document.body.removeChild(p);
var cs=getComputedStyle(root);var ph=parseFloat(cs.getPropertyValue('--ph')),mt=parseFloat(cs.getPropertyValue('--mt')),mb=parseFloat(cs.getPropertyValue('--mb'));var pages=Number(root.getAttribute('data-pages'))||1;var room=(ph-mt-mb)*mm*pages*0.955;
document.querySelectorAll('.doc').forEach(function(d){var inner=d.querySelector('.doc-in');var s=1;d.style.setProperty('--scale','1');var h=function(){return inner.getBoundingClientRect().height;};while(h()>room&&s>0.72){s=Math.round((s-0.02)*100)/100;d.style.setProperty('--scale',String(s));}d.setAttribute('data-scale',String(s));if(h()>room)bad++;});
root.setAttribute('data-fit',bad?'overflow':'ok');}
fit();if(document.fonts&&document.fonts.ready)document.fonts.ready.then(fit);addEventListener('load',fit);addEventListener('beforeprint',fit);})();`;

function pickTheme(id) {
  const theme = THEMES[id];
  if (!theme) throw new Error(`unknown theme "${id}"; use one of: ${THEME_IDS.join(', ')}`);
  return theme;
}

function pickPaper(id) {
  const paper = PAPERS[id];
  if (!paper) throw new Error(`unknown paper "${id}"; use one of: ${Object.keys(PAPERS).join(', ')}`);
  return paper;
}

function fontLink(themes) {
  const families = [...new Set(themes.flatMap((t) => t.fonts || []))];
  if (!families.length) return '';
  return `<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?${families.map((f) => `family=${f}`).join('&amp;')}&amp;display=swap">`;
}

const notes = (text) => notesToHtml(text);
/** A link only when the address is plain http or https; otherwise the text alone. */
const anchor = (url, text, attrs = '') => (safeUrl(url) ? `<a href="${esc(url)}"${attrs}>${esc(text)}</a>` : esc(text));
const num = (n) => (n < 10 ? `<span class="z">0</span>${n}` : String(n));

function header(doc, m) {
  const L = m.L;
  const meta = [];
  meta.push(`<div class="m-when"><dt>${esc(L.when)}</dt><dd><span class="date">${esc(m.dateText)}</span> <span class="time">${esc(m.whenText)}</span> <span class="tz">${esc(m.tzShort)} · ${esc(doc.timezone)}</span></dd></div>`);
  if (doc.location) meta.push(`<div class="m-where"><dt>${esc(L.where)}</dt><dd dir="auto">${esc(doc.location)}</dd></div>`);
  if (doc.link) meta.push(`<div class="m-join"><dt>${esc(L.join)}</dt><dd>${anchor(doc.link, shortUrl(doc.link))}</dd></div>`);
  return `<header class="hd">
${doc.org ? `<p class="org" dir="auto">${esc(doc.org)}</p>` : ''}<p class="kind">${esc(m.isMinutes ? L.minutes : L.agenda)}</p>
<h1 class="ttl" dir="auto">${esc(doc.title)}</h1>
${doc.purpose ? `<p class="purpose" dir="auto">${esc(doc.purpose)}</p>` : ''}<dl class="meta">${meta.join('')}</dl>
</header>`;
}

function people(m) {
  const one = (a) => `<li><b class="pn" dir="auto">${esc(a.name)}</b>${a.role ? ` <span class="pr" dir="auto">${esc(a.role)}</span>` : ''}</li>`;
  const groups = m.isMinutes ? ['present', 'apologies', 'absent'] : ['present'];
  const parts = groups
    .filter((g) => m.people[g].length)
    .map((g) => `<div class="grp grp-${g}"><h3 class="gh">${esc(g === 'present' && !m.isMinutes ? m.L.attendees : m.L[g])}</h3><ul class="people">${m.people[g].map(one).join('')}</ul></div>`);
  if (!parts.length) return '';
  return `<section class="people-s">${m.isMinutes ? `<h2 class="sec">${esc(m.L.attendees)}</h2>` : ''}${parts.join('')}</section>`;
}

function item(doc, m, it) {
  const L = m.L;
  const reads = (it.reads || [])
    .map((r) => `<li><span class="rl">${esc(L.preRead)}</span> ${anchor(r.url, r.title, ' dir="auto"')} <span class="url">${esc(shortUrl(r.url))}</span></li>`)
    .join('');
  const tags = [
    `<span class="type">${esc(L[it.type])}</span>`,
    it.owner ? `<span class="owner">${esc(L.lead)}: <b dir="auto">${esc(it.owner)}</b></span>` : '',
    it.resolution ? `<span class="res">${esc(L.resolution)} ${esc(it.resolution)}</span>` : '',
  ].join('');
  let out = '';
  if (m.isMinutes) {
    const who = [it.moved && `${L.moved}: ${it.moved}`, it.seconded && `${L.seconded}: ${it.seconded}`, it.vote && `${L.vote}: ${it.vote}`].filter(Boolean);
    const acts = m.actions.filter((a) => a.item === it.n);
    const has = it.outcome || it.decision || who.length || acts.length;
    if (has) out = `<div class="out">${it.outcome ? `<div class="outcome" dir="auto">${notes(it.outcome)}</div>` : ''}${
      it.decision ? `<p class="decision" dir="auto"><b class="dl">${esc(L.decision)}${it.resolution ? ` ${esc(it.resolution)}` : ''}</b> ${esc(it.decision)}</p>` : ''}${
      who.length ? `<p class="vote" dir="auto">${who.map(esc).join(' · ')}</p>` : ''}${
      acts.length ? `<ul class="inline-acts">${acts.map((a) => `<li><span class="al">${esc(L.action)} ${a.no}</span> <span dir="auto">${esc(a.task)}</span> <span class="ao" dir="auto">${esc(a.owner)}${a.due ? `, ${esc(dueText(a.due, m.lang))}` : ''}</span></li>`).join('')}</ul>` : ''}</div>`;
  }
  return `<li class="item type-${it.type}${it.resolution ? ' has-res' : ''}">
<div class="when"><span class="t">${esc(it.time.startText)}</span><span class="d">${it.duration} ${esc(L.min)}</span></div>
<div class="main"><div class="line"><span class="no">${num(it.n)}</span><h3 class="it" dir="auto">${esc(it.title)}</h3></div>
<p class="tags">${tags}</p>${it.notes ? `<div class="notes" dir="auto">${notes(it.notes)}</div>` : ''}${reads ? `<ul class="reads">${reads}</ul>` : ''}${out}</div>
</li>`;
}

function runtime(m) {
  const p = m.plan;
  return `<p class="runtime${p.over ? ' over' : ''}"><span>${esc(m.L.planned)}</span> <span class="rt-n">${m.items.length} ${esc(m.L.items)}</span> <span class="rt-m">${p.total} ${esc(m.L.min)}</span> <span class="rt-t">${esc(p.startText)} to ${esc(p.endText)}</span>${
    p.over ? ` <span class="rt-over">${p.over} ${esc(m.L.min)} ${esc(m.L.over)}</span>` : ''}</p>`;
}

function actionTable(m) {
  const L = m.L;
  if (!m.actions.length) return `<section class="acts-s"><h2 class="sec">${esc(L.actions)}</h2><p class="none">${esc(L.noActions)}</p></section>`;
  const rows = m.actions
    .map((a) => `<tr><td class="c-no">${a.no}</td><td class="c-task" dir="auto">${esc(a.task)}${a.item ? ` <span class="ref">${esc(L.item)} ${a.item}</span>` : ''}</td><td class="c-own" dir="auto">${esc(a.owner)}</td><td class="c-due">${a.due ? esc(dueText(a.due, m.lang)) : ''}</td></tr>`)
    .join('');
  return `<section class="acts-s"><h2 class="sec">${esc(L.actions)}</h2><table class="acts"><thead><tr><th class="c-no">#</th><th class="c-task">${esc(L.action)}</th><th class="c-own">${esc(L.owner)}</th><th class="c-due">${esc(L.due)}</th></tr></thead><tbody>${rows}</tbody></table></section>`;
}

function footer(doc, m) {
  const L = m.L;
  const bits = [
    doc.minutesBy && `<span><i>${esc(L.minutesBy)}</i> <b dir="auto">${esc(doc.minutesBy)}</b></span>`,
    m.closedText && `<span><i>${esc(L.closed)}</i> <b>${esc(m.closedText)}</b></span>`,
    doc.nextMeeting && `<span><i>${esc(L.next)}</i> <b dir="auto">${esc(doc.nextMeeting)}</b></span>`,
  ].filter(Boolean);
  return bits.length ? `<footer class="ft">${bits.join('')}</footer>` : '';
}

/** One document. Every user string is escaped here or in notesToHtml. */
function document_(doc, theme, mode) {
  const m = buildModel(doc, mode);
  return `<article class="doc theme-${theme.id} mode-${mode}" lang="${esc(m.lang)}" data-mode="${mode}">
<div class="doc-in">
${header(doc, m)}
${people(m)}
<section class="items-s">${m.isMinutes ? '' : `<h2 class="sec">${esc(m.L.agenda)}</h2>`}<ol class="items">
${m.items.map((it) => item(doc, m, it)).join('\n')}
</ol>${m.isMinutes ? '' : runtime(m)}</section>
${m.isMinutes ? actionTable(m) : ''}
${m.isMinutes ? footer(doc, m) : ''}
</div>
</article>`;
}

function page({ doc, themes, paper, body, webfonts, mode, bg }) {
  const lang = doc.lang || 'en';
  const kind = mode === 'minutes' ? 'Minutes' : 'Agenda';
  return `<!doctype html>
<html lang="${esc(lang)}" dir="${langDir(lang)}" data-fit="pending" data-pages="${mode === 'minutes' ? 3 : 1}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(doc.title)} · ${kind}</title>
${webfonts ? fontLink(themes) : ''}
<style>
@page{size:${paper.w}mm ${paper.h}mm;margin:${MARGIN.top}mm ${MARGIN.right}mm ${MARGIN.bottom}mm ${MARGIN.left}mm}
:root{--pw:${paper.w}mm;--ph:${paper.h}mm;--mt:${MARGIN.top}mm;--mr:${MARGIN.right}mm;--mb:${MARGIN.bottom}mm;--ml:${MARGIN.left}mm;--cw:${(paper.w - MARGIN.left - MARGIN.right).toFixed(1)}mm;--page-bg:${bg}}
${BASE_CSS}
${themes.map((t) => t.css).join('\n')}
</style>
</head>
<body>
${body}
<script>${FIT_SCRIPT}</script>
</body>
</html>
`;
}

function pickMode(doc, mode) {
  const chosen = mode || doc.mode || 'agenda';
  if (chosen !== 'agenda' && chosen !== 'minutes') throw new Error(`unknown mode "${chosen}"; use agenda or minutes`);
  return chosen;
}

/** Render one print-ready document. Options override the document's theme, paper and mode. */
export function renderDoc(doc, { theme, paper, mode, webfonts = true } = {}) {
  const t = pickTheme(theme || doc.theme || DEFAULT_THEME);
  const p = pickPaper(paper || doc.paper || DEFAULT_PAPER);
  const md = pickMode(doc, mode);
  return page({ doc, themes: [t], paper: p, body: document_(doc, t, md), webfonts, mode: md, bg: t.paper });
}

/** Render the same document in several themes side by side, for the user to pick one. */
export function renderPreview(doc, { themes = THEME_IDS, paper, mode, webfonts = true } = {}) {
  const list = themes.map(pickTheme);
  const p = pickPaper(paper || doc.paper || DEFAULT_PAPER);
  const md = pickMode(doc, mode);
  const body = list
    .map((t) => `<figure class="preview">${document_(doc, t, md)}<figcaption>${esc(t.id)} <span>· ${esc(t.label)}</span></figcaption></figure>`)
    .join('\n');
  return page({ doc, themes: list, paper: p, body, webfonts, mode: md, bg: '#fff' });
}
