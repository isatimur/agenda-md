// Every piece of user text must reach the page escaped. Two layers:
//   1. known attack strings in every field, theme, paper and mode;
//   2. a seeded property test with random hostile text (replay with the seed).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { renderDoc, renderPreview } from '../skills/agenda-md/scripts/lib/render.mjs';
import { toIcs } from '../skills/agenda-md/scripts/lib/ics.mjs';
import { THEME_IDS } from '../skills/agenda-md/scripts/themes/index.mjs';
import { PAPER_IDS } from '../skills/agenda-md/scripts/lib/papers.mjs';

const ATTACKS = [
  '<script>alert(1)</script>',
  '<img src=x onerror=alert(1)>',
  '"><svg onload=alert(1)>',
  "'><iframe src=javascript:alert(1)>",
  '</title><script>alert(1)</script>',
  '</style><script>alert(1)</script>',
  '- <b onmouseover=alert(1)>list item</b>',
  '&lt;script&gt; already escaped &amp; stays text',
];

/** A document where `put` fills one text slot with the attack. */
function docWith(attack, slot) {
  const d = {
    title: 'T', org: 'O', purpose: 'P', location: 'L', date: '2027-03-18', start: '14:00', end: '16:00',
    timezone: 'Europe/London', minutesBy: 'M', nextMeeting: 'N', resolutions: true,
    attendees: [{ name: 'A', role: 'R', status: 'apologies' }],
    items: [{
      title: 'I', owner: 'W', type: 'decide', duration: 10, notes: 'N', outcome: 'O', decision: 'D', moved: 'a', seconded: 'b', vote: 'v',
      reads: [{ title: 'R', url: 'https://example.com/x' }], actions: [{ task: 'T', owner: 'O', due: '2027-04-01' }],
    }],
    actions: [{ task: 'G', owner: 'O' }],
    labels: { agenda: 'Agenda' },
  };
  slot(d, attack);
  return d;
}

const SLOTS = {
  title: (d, a) => { d.title = a; },
  org: (d, a) => { d.org = a; },
  purpose: (d, a) => { d.purpose = a; },
  location: (d, a) => { d.location = a; },
  minutesBy: (d, a) => { d.minutesBy = a; },
  nextMeeting: (d, a) => { d.nextMeeting = a; },
  link: (d, a) => { d.link = a; },
  attendeeName: (d, a) => { d.attendees[0].name = a; },
  attendeeRole: (d, a) => { d.attendees[0].role = a; },
  itemTitle: (d, a) => { d.items[0].title = a; },
  itemOwner: (d, a) => { d.items[0].owner = a; },
  itemNotes: (d, a) => { d.items[0].notes = a; },
  outcome: (d, a) => { d.items[0].outcome = a; },
  decision: (d, a) => { d.items[0].decision = a; },
  moved: (d, a) => { d.items[0].moved = a; },
  seconded: (d, a) => { d.items[0].seconded = a; },
  vote: (d, a) => { d.items[0].vote = a; },
  readTitle: (d, a) => { d.items[0].reads[0].title = a; },
  readUrl: (d, a) => { d.items[0].reads[0].url = a; },
  actionTask: (d, a) => { d.items[0].actions[0].task = a; },
  actionOwner: (d, a) => { d.items[0].actions[0].owner = a; },
  generalTask: (d, a) => { d.actions[0].task = a; },
  resolutionPrefix: (d, a) => { d.resolutionPrefix = a; },
  label: (d, a) => { d.labels.agenda = a; d.labels.decide = a; d.labels.due = a; },
};

/** The only <script> in a page is the fit script; no tag carries an on* handler. */
function assertSafe(html, label) {
  assert.equal((html.match(/<script\b/gi) || []).length, 1, `${label}: one script only`);
  assert.equal((html.match(/<style\b/gi) || []).length, 1, `${label}: one style only`);
  for (const [tag] of html.matchAll(/<[a-z][^>]*>/gi)) {
    assert.doesNotMatch(tag.replace(/"[^"]*"/g, '""'), /\son[a-z]+\s*=/i, `${label}: event handler attribute in ${tag.slice(0, 80)}`);
  }
  assert.doesNotMatch(html, /<(img|svg|iframe)\b/i, `${label}: injected tag`);
  assert.doesNotMatch(html, /<b[^>]*onmouse/i, `${label}: injected handler`);
  assert.doesNotMatch(html, /<[^>]*javascript:/i, `${label}: javascript: URL in a tag`);
}

test('attack strings in every field, theme, paper and mode are escaped', () => {
  for (const attack of ATTACKS) {
    for (const [slot, put] of Object.entries(SLOTS)) {
      const doc = docWith(attack, put);
      for (const mode of ['agenda', 'minutes']) {
        for (const theme of THEME_IDS) {
          assertSafe(renderDoc(doc, { theme, paper: PAPER_IDS[0], mode }), `${slot}/${theme}/${mode}: ${attack}`);
        }
      }
      assertSafe(renderDoc(doc, { theme: THEME_IDS[0], paper: PAPER_IDS[1], mode: 'minutes' }), `${slot}/letter: ${attack}`);
    }
  }
});

test('a javascript: link is never turned into an anchor', () => {
  const doc = docWith('javascript:alert(1)', SLOTS.link);
  const html = renderDoc(doc);
  assert.doesNotMatch(html, /href="javascript:/i);
  assertSafe(html, 'link');
  const doc2 = docWith('data:text/html,<script>alert(1)</script>', SLOTS.readUrl);
  assert.doesNotMatch(renderDoc(doc2), /href="data:/i);
});

test('the lang attribute cannot break out of its quotes', () => {
  const html = renderDoc({ ...docWith('x', SLOTS.title), lang: 'en" onload="alert(1)' });
  assert.match(html, /lang="en&quot; onload=&quot;alert\(1\)"/);
  assertSafe(html, 'lang');
});

test('preview escapes too', () => {
  assertSafe(renderPreview(docWith(ATTACKS[0], SLOTS.title)), 'preview');
  assertSafe(renderPreview(docWith(ATTACKS[1], SLOTS.itemTitle), { mode: 'minutes' }), 'preview minutes');
});

test('calendar text cannot inject extra lines', () => {
  const ics = toIcs(docWith('Team\r\nBEGIN:VEVENT\r\nATTENDEE:mailto:x@example.com', SLOTS.title));
  const lines = ics.replace(/\r\n /g, '').split('\r\n');
  assert.equal(lines.filter((l) => l === 'BEGIN:VEVENT').length, 1);
  assert.equal(lines.filter((l) => l.startsWith('ATTENDEE')).length, 0);
  assert.equal(ics.includes('\n') && !ics.includes('\r\n'), false);
});

// mulberry32: small, fast, deterministic.
function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const PIECES = ['<', '>', '"', "'", '&', '/', '=', 'script', 'onerror', ' ', '\n', '\n\n', '- ', 'مرحبا', 'שלום', '種', '🌱', 'é', 'x', String.fromCharCode(0x202e), String.fromCharCode(0)];

test('property: random hostile text never injects markup', () => {
  const SEED = 20261203;
  const CASES = 200;
  const r = rng(SEED);
  const text = (max) => Array.from({ length: 1 + Math.floor(r() * max) }, () => PIECES[Math.floor(r() * PIECES.length)]).join('');
  const slots = Object.values(SLOTS);
  for (let i = 0; i < CASES; i++) {
    const doc = docWith('x', () => {});
    for (let k = 0; k < 6; k++) slots[Math.floor(r() * slots.length)](doc, text(20));
    const theme = THEME_IDS[i % THEME_IDS.length];
    const mode = i % 2 ? 'minutes' : 'agenda';
    try {
      assertSafe(renderDoc(doc, { theme, mode }), `case ${i}`);
    } catch (e) {
      e.message += `\n(seed ${SEED}, case ${i}, doc ${JSON.stringify(doc)})`;
      throw e;
    }
  }
});
