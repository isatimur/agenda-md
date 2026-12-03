// Engine tests: validation, schedule, time zones, rendering, plain text, calendar, schema agreement.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { validate, LIMITS, ITEM_LIMITS, COUNTS, REQUIRED, safeUrl } from '../skills/agenda-md/scripts/lib/validate.mjs';
import { renderDoc, renderPreview } from '../skills/agenda-md/scripts/lib/render.mjs';
import { notesToHtml, textDir, langDir, esc } from '../skills/agenda-md/scripts/lib/text.mjs';
import { PAPER_IDS } from '../skills/agenda-md/scripts/lib/papers.mjs';
import { THEMES, THEME_IDS } from '../skills/agenda-md/scripts/themes/index.mjs';
import { schedule, zonedToUtc, fmtTime, parseTime, parseDate, fmtDate, zoneName } from '../skills/agenda-md/scripts/lib/schedule.mjs';
import { toIcs, fold, escapeText } from '../skills/agenda-md/scripts/lib/ics.mjs';
import { toPlain, wrap } from '../skills/agenda-md/scripts/lib/plain.mjs';
import { LABEL_KEYS } from '../skills/agenda-md/scripts/lib/labels.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const examples = fs.readdirSync(path.join(root, 'examples')).filter((f) => f.endsWith('.json'));
const load = (f) => JSON.parse(fs.readFileSync(path.join(root, 'examples', f), 'utf8'));
const base = () => ({
  title: 'Sync', date: '2027-03-18', start: '14:00', end: '15:00', timezone: 'Europe/London',
  items: [{ title: 'One', type: 'inform', duration: 20 }, { title: 'Two', type: 'decide', duration: 25 }],
});

test('there are at least five examples, and every one is valid as agenda and as minutes', () => {
  assert.ok(examples.length >= 5);
  for (const f of examples) {
    for (const mode of ['agenda', 'minutes']) assert.deepEqual(validate(load(f), { mode }), { errors: [], warnings: [] }, `${f} ${mode}`);
  }
});

test('validate: required fields, unknown fields, limits, enums', () => {
  assert.deepEqual(validate(base()), { errors: [], warnings: [] });
  assert.match(validate({ ...base(), title: undefined }).errors.join(), /"title" is required/);
  assert.match(validate({ ...base(), colour: 'red' }).errors.join(), /unknown field "colour"/);
  assert.match(validate({ ...base(), title: 'x'.repeat(121) }).errors.join(), /121 characters; the limit is 120/);
  assert.match(validate({ ...base(), theme: 'neon' }).errors.join(), /"theme" is "neon"/);
  assert.match(validate({ ...base(), paper: 'a3' }).errors.join(), /"paper" is "a3"/);
  assert.match(validate({ ...base(), mode: 'x' }).errors.join(), /"mode" is "x"/);
  assert.match(validate({ ...base(), clock: '13h' }).errors.join(), /"clock"/);
  assert.match(validate({ ...base(), lang: 'english!' }).errors.join(), /"lang"/);
  assert.match(validate({ ...base(), date: '2027-02-30' }).errors.join(), /real date/);
  assert.match(validate({ ...base(), start: '9:00' }).errors.join(), /HH:MM/);
  assert.match(validate({ ...base(), timezone: 'Mars/Base' }).errors.join(), /IANA/);
  assert.match(validate({ ...base(), end: '13:00' }).errors.join(), /must be after "start"/);
  assert.match(validate({ ...base(), link: 'javascript:alert(1)' }).errors.join(), /"link"/);
  assert.match(validate({ ...base(), resolutions: 'yes' }).errors.join(), /true or false/);
  assert.match(validate([]).errors.join(), /one JSON object/);
  assert.match(validate(null).errors.join(), /one JSON object/);
});

test('validate: items, attendees, pre-reads and actions', () => {
  const bad = (patch) => validate({ ...base(), ...patch }).errors.join();
  assert.match(bad({ items: [] }), /at least one item/);
  assert.match(bad({ items: [{ title: 'x', type: 'vote', duration: 5 }] }), /"type" is "vote"/);
  assert.match(bad({ items: [{ title: 'x', type: 'inform' }] }), /"duration"/);
  assert.match(bad({ items: [{ title: 'x', type: 'inform', duration: 2.5 }] }), /"duration"/);
  assert.match(bad({ items: [{ title: 'x', type: 'inform', duration: 5, mood: 1 }] }), /unknown field "mood"/);
  assert.match(bad({ items: [{ title: 'x', type: 'inform', duration: 5, reads: [{ title: 'a', url: 'ftp://x' }] }] }), /reads\[0\]: "url"/);
  assert.match(bad({ items: [{ title: 'x', type: 'inform', duration: 5, actions: [{ task: 't' }] }] }), /"owner" is required/);
  assert.match(bad({ items: [{ title: 'x', type: 'inform', duration: 5, actions: [{ task: 't', owner: 'o', due: 'soon' }] }] }), /"due" is "soon"/);
  assert.match(bad({ attendees: [{ role: 'Chair' }] }), /"name" is required/);
  assert.match(bad({ attendees: [{ name: 'A', status: 'maybe' }] }), /"status" is "maybe"/);
  assert.match(bad({ labels: { nope: 'x' } }), /unknown key "nope"/);
  assert.equal(safeUrl('https://example.com/a?b=1'), true);
  assert.equal(safeUrl('https://example.com/a b'), false);
  assert.equal(safeUrl('//example.com'), false);
});

test('validate: warnings for overrun, unknown owner, missing decision and past-due actions', () => {
  const over = validate({ ...base(), end: '14:30' });
  assert.deepEqual(over.errors, []);
  assert.match(over.warnings.join(), /add up to 45 minutes; the slot is 30 .* 15 minutes over.*14:45/);
  const own = validate({ ...base(), attendees: [{ name: 'Ann' }], items: [{ title: 'x', type: 'inform', duration: 5, owner: 'Bob' }] });
  assert.match(own.warnings.join(), /owner "Bob" is not in the attendee list/);
  const dec = validate(base(), { mode: 'minutes' });
  assert.match(dec.warnings.join(), /decide item but has no "decision"/);
  const due = validate({ ...base(), actions: [{ task: 't', owner: 'o', due: '2027-01-01' }] });
  assert.match(due.warnings.join(), /before the meeting/);
});

test('schedule: start times add up, and the slot check works', () => {
  const s = schedule(base());
  assert.deepEqual(s.items.map((i) => i.startText), ['14:00', '14:20']);
  assert.equal(s.total, 45);
  assert.equal(s.slot, 60);
  assert.equal(s.spare, 15);
  assert.equal(s.over, 0);
  assert.equal(s.endText, '14:45');
  const over = schedule({ ...base(), end: '14:30' });
  assert.equal(over.over, 15);
  const t12 = schedule({ ...base(), start: '09:30', clock: '12h' });
  assert.deepEqual(t12.items.map((i) => i.startText), ['9:30 AM', '9:50 AM']);
  assert.equal(fmtTime(12 * 60, '12h'), '12:00 PM');
  assert.equal(fmtTime(0, '12h'), '12:00 AM');
  assert.equal(parseTime('24:00'), null);
  assert.equal(parseDate('2027-13-01'), null);
});

test('time zones: UTC instants, summer time, and names', () => {
  const iso = (ms) => new Date(ms).toISOString();
  assert.equal(iso(zonedToUtc('2027-03-18', 14 * 60, 'Europe/London')), '2027-03-18T14:00:00.000Z');
  assert.equal(iso(zonedToUtc('2027-03-29', 14 * 60, 'Europe/London')), '2027-03-29T13:00:00.000Z');
  assert.equal(iso(zonedToUtc('2027-04-07', 11 * 60, 'Europe/Amsterdam')), '2027-04-07T09:00:00.000Z');
  assert.equal(iso(zonedToUtc('2027-02-09', 9 * 60 + 30, 'America/New_York')), '2027-02-09T14:30:00.000Z');
  assert.equal(iso(zonedToUtc('2027-07-01', 9 * 60, 'Asia/Tokyo')), '2027-07-01T00:00:00.000Z');
  assert.equal(zoneName('2027-02-09', 570, 'America/New_York'), 'EST');
  assert.equal(zoneName('2027-06-12', 600, 'Europe/London'), 'BST');
  assert.match(fmtDate('2027-03-18'), /Thursday.*18 March 2027/);
});

test('ics: structure, UTC times, escaping, CRLF and folding', () => {
  const doc = {
    ...base(), title: 'Budget; "final", part 1\\2', location: 'Room 4, Quay St', link: 'https://example.com/call',
    items: [{ title: 'A line, with; punctuation', type: 'decide', duration: 30, reads: [{ title: 'Paper', url: 'https://example.com/paper' }] }],
  };
  const ics = toIcs(doc, { now: Date.UTC(2027, 0, 1, 12) });
  assert.match(ics, /^BEGIN:VCALENDAR\r\nVERSION:2\.0\r\n/);
  assert.match(ics, /END:VEVENT\r\nEND:VCALENDAR\r\n$/);
  assert.doesNotMatch(ics.replace(/\r\n/g, ''), /[\r\n]/);
  assert.equal(ics.split('\r\n').every((l) => Buffer.byteLength(l) <= 75), true, 'every line is 75 octets or less');
  const flat = ics.replace(/\r\n /g, '');
  assert.match(flat, /DTSTAMP:20270101T120000Z/);
  assert.match(flat, /DTSTART:20270318T140000Z/);
  assert.match(flat, /DTEND:20270318T150000Z/);
  assert.match(flat, /SUMMARY:Budget\\; "final"\\, part 1\\\\2\r\n/);
  assert.match(flat, /LOCATION:Room 4\\, Quay St/);
  assert.match(flat, /URL:https:\/\/example\.com\/call\r\n/);
  assert.match(flat, /DESCRIPTION:.*A line\\, with\\; punctuation/);
  assert.match(flat, /UID:[0-9a-f]{24}@agenda-md/);
  assert.equal(toIcs(doc, { now: 0 }).match(/UID:\S+/)[0], toIcs(doc, { now: 1 }).match(/UID:\S+/)[0], 'the UID is stable');
});

test('ics: folding never splits a multi-byte character, and unfolding restores the text', () => {
  const text = 'Réunion 会議 مرحبا 🌱 '.repeat(12);
  const folded = fold(`SUMMARY:${text}`);
  const lines = folded.split('\r\n');
  assert.ok(lines.length > 1);
  for (const l of lines) assert.ok(Buffer.byteLength(l) <= 75, l);
  for (const l of lines.slice(1)) assert.equal(l[0], ' ');
  assert.equal(folded.replace(/\r\n /g, ''), `SUMMARY:${text}`);
  assert.equal(escapeText('a\nb;c,d\\e\u0007'), 'a\\nb\\;c\\,d\\\\e');
});

test('plain text: wraps at 76 columns and holds every part of the minutes', () => {
  const doc = load('board-meeting.json');
  const agenda = toPlain(doc, { mode: 'agenda' });
  const minutes = toPlain(doc, { mode: 'minutes' });
  for (const text of [agenda, minutes]) for (const line of text.split('\n')) assert.ok([...line].length <= 76, line);
  assert.match(agenda, /^AGENDA: Quarterly Board Meeting\n/);
  assert.match(agenda, /14:05 {2}2\. Minutes of 10 December/);
  assert.doesNotMatch(agenda, /ACTION ITEMS/);
  assert.match(minutes, /^MINUTES: /);
  assert.match(minutes, /Decision HHT-27-02: The 2027-28 budget is approved/);
  assert.match(minutes, /ACTION ITEMS\n#\s+Action\s+Owner\s+Due/);
  assert.match(minutes, /Apologies: Gideon Fairweather \(Trustee\)/);
  assert.equal(wrap('aaa bbb ccc', '  ', '', 7), 'aaa bbb\n  ccc');
});

test('notes: paragraphs, lists and line breaks', () => {
  assert.equal(notesToHtml('First line\nsecond line\n\n- one\n- two\n\nLast.'), '<p dir="auto">First line<br>second line</p>\n<ul><li dir="auto">one</li><li dir="auto">two</li></ul>\n<p dir="auto">Last.</p>');
  assert.equal(notesToHtml(''), '');
});

test('the skill copy of the schema matches schema/, and both match the engine', () => {
  const a = fs.readFileSync(path.join(root, 'schema/agenda-md.schema.json'), 'utf8');
  const b = fs.readFileSync(path.join(root, 'skills/agenda-md/schema.json'), 'utf8');
  assert.equal(b, a, 'copy schema/agenda-md.schema.json to skills/agenda-md/schema.json');
  const schema = JSON.parse(a);
  assert.deepEqual(schema.properties.theme.enum, THEME_IDS);
  assert.deepEqual(schema.properties.paper.enum, PAPER_IDS);
  assert.deepEqual(schema.required, REQUIRED);
  for (const [k, max] of Object.entries(LIMITS)) assert.equal(k === 'link' ? schema.$defs.url.maxLength : schema.properties[k].maxLength, max, k);
  const item = schema.properties.items.items.properties;
  for (const [k, max] of Object.entries(ITEM_LIMITS)) assert.equal(item[k].maxLength, max, `item.${k}`);
  assert.equal(schema.properties.items.maxItems, COUNTS.items);
  assert.equal(schema.properties.attendees.maxItems, COUNTS.attendees);
  assert.equal(item.reads.maxItems, COUNTS.reads);
  assert.equal(item.actions.maxItems, COUNTS.actions);
  assert.equal(schema.properties.actions.maxItems, COUNTS.topActions);
  assert.ok(LABEL_KEYS.length > 20);
});

test('render: every theme and paper, the page size, and the fit script', () => {
  for (const theme of THEME_IDS) {
    for (const paper of PAPER_IDS) {
      const html = renderDoc(load('weekly-team-sync.json'), { theme, paper });
      assert.match(html, new RegExp(`@page\\{size:${paper === 'a4' ? '210mm 297mm' : '215.9mm 279.4mm'}`));
      assert.equal((html.match(/<article class="doc /g) || []).length, 1);
      assert.match(html, new RegExp(`theme-${theme} mode-agenda`));
      assert.match(html, /data-fit="pending" data-pages="1"/);
    }
  }
  assert.match(renderDoc(base(), { mode: 'minutes' }), /data-pages="3"/);
});

test('render: agenda shows times, types, pre-reads, resolutions and the runtime; minutes add decisions and actions', () => {
  const doc = load('board-meeting.json');
  const a = renderDoc(doc, { mode: 'agenda' });
  assert.match(a, /<span class="t">14:05<\/span>/);
  assert.match(a, /Resolution HHT-27-01/);
  assert.match(a, /<a href="https:\/\/example\.com\/harbourlight\/q4-accounts"/);
  assert.match(a, /8 items<\/span> <span class="rt-m">115 min/);
  assert.doesNotMatch(a, /class="acts"/);
  assert.doesNotMatch(a, /class="decision"/);
  const m = renderDoc(doc, { mode: 'minutes' });
  assert.match(m, /class="decision"/);
  assert.match(m, /<table class="acts">/);
  assert.match(m, /<h3 class="gh">Apologies<\/h3>/);
  assert.match(m, /Minutes<\/p>/);
  const numbered = renderDoc({ ...doc, resolutions: false }, { mode: 'agenda' });
  assert.doesNotMatch(numbered, /Resolution HHT/);
  const over = renderDoc({ ...base(), end: '14:30' });
  assert.match(over, /class="runtime over"/);
  assert.match(over, /15 min over the slot/);
  assert.doesNotMatch(renderDoc({ ...base(), items: [{ title: 'x', type: 'inform', duration: 5 }] }, { mode: 'minutes' }), /<div class="out">/);
});

test('render: options override the document; unknown values throw', () => {
  assert.match(renderDoc({ ...base(), theme: 'pta' }), /theme-pta/);
  assert.match(renderDoc({ ...base(), theme: 'pta' }, { theme: 'studio' }), /class="doc theme-studio/);
  assert.throws(() => renderDoc(base(), { theme: 'neon' }), /unknown theme/);
  assert.throws(() => renderDoc(base(), { paper: 'a3' }), /unknown paper/);
  assert.throws(() => renderDoc(base(), { mode: 'draft' }), /unknown mode/);
  assert.doesNotMatch(renderDoc(base(), { webfonts: false }), /fonts\.googleapis/);
  assert.match(renderDoc(base()), /fonts\.googleapis/);
});

test('preview: one document per theme, with labels', () => {
  const html = renderPreview(base());
  assert.equal((html.match(/<figure class="preview">/g) || []).length, THEME_IDS.length);
  for (const id of THEME_IDS) assert.match(html, new RegExp(`${id} <span>· ${esc(THEMES[id].label)}`));
  assert.equal((renderPreview(base(), { themes: ['studio'] }).match(/<figure/g) || []).length, 1);
});

test('right-to-left and non-Latin text', () => {
  assert.equal(textDir('مرحبا'), 'rtl');
  assert.equal(textDir('שלום'), 'rtl');
  assert.equal(langDir('ar'), 'rtl');
  assert.equal(langDir('pt-BR'), 'ltr');
  const doc = {
    ...base(), lang: 'ar', title: 'اجتماع المجلس الفصلي', org: 'جمعية النخيل',
    attendees: [{ name: 'سارة الأحمد', role: 'الرئيسة' }],
    items: [{ title: 'اعتماد الميزانية', type: 'decide', duration: 20, owner: 'سارة الأحمد' }],
    labels: { agenda: 'جدول الأعمال', decide: 'قرار' },
  };
  assert.deepEqual(validate(doc).errors, []);
  const html = renderDoc(doc);
  assert.match(html, /<html lang="ar" dir="rtl"/);
  assert.match(html, /<h1 class="ttl" dir="auto">اجتماع المجلس الفصلي<\/h1>/);
  assert.match(html, />جدول الأعمال</);
  assert.match(html, /<span class="type">قرار<\/span>/);
  const jp = renderDoc({ ...base(), title: '週次ミーティング', attendees: [{ name: '田中 美咲' }, { name: 'Søren Ærø' }, { name: 'Дмитрий' }] });
  for (const s of ['週次ミーティング', '田中 美咲', 'Søren Ærø', 'Дмитрий']) assert.match(jp, new RegExp(s));
  assert.match(toIcs({ ...base(), title: '週次ミーティング' }).replace(/\r\n /g, ''), /SUMMARY:週次ミーティング/);
  assert.match(fmtDate('2027-03-18', 'pt-BR'), /quinta-feira/);
});

test('every theme has an id, label, mood, paper colour, fonts and scoped CSS', () => {
  assert.equal(THEME_IDS.length, 5);
  for (const [id, t] of Object.entries(THEMES)) {
    assert.equal(t.id, id);
    for (const k of ['label', 'mood', 'css', 'paper']) assert.equal(typeof t[k], 'string', `${id}.${k}`);
    assert.ok(Array.isArray(t.fonts) && t.fonts.length >= 2);
    for (const rule of t.css.split('}').map((r) => r.trim()).filter(Boolean)) {
      assert.match(rule, new RegExp(`^\\.theme-${id}`), `${id}: scope every rule to .theme-${id}: ${rule.slice(0, 60)}`);
    }
  }
});
