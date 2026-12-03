// CLI tests: run the real entry point as a user would and check exit codes and files.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { VERSION } from '../skills/agenda-md/scripts/agenda-md.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const CLI = path.join(root, 'cli', 'agenda-md.mjs');
const ENGINE = path.join(root, 'skills', 'agenda-md', 'scripts', 'agenda-md.mjs');
const example = path.join(root, 'examples', 'board-meeting.json');
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'agenda-md-cli-'));
const run = (args, bin = CLI) => spawnSync(process.execPath, [bin, ...args], { encoding: 'utf8', cwd: tmp });
const write = (name, value) => {
  const p = path.join(tmp, name);
  fs.writeFileSync(p, typeof value === 'string' ? value : JSON.stringify(value));
  return p;
};
const small = { title: 'T', date: '2027-03-18', start: '14:00', end: '14:30', timezone: 'Europe/London', items: [{ title: 'I', type: 'inform', duration: 10 }] };

test('help and version', () => {
  const r = run(['help']);
  assert.equal(r.status, 0);
  assert.match(r.stdout, /Usage:/);
  assert.match(r.stdout, /agenda-md ics/);
  assert.equal(run([]).status, 0);
  assert.equal(run(['--version']).stdout.trim(), VERSION);
});

test('the wrapper and the engine inside the skill give the same result', () => {
  assert.equal(run(['themes'], ENGINE).stdout, run(['themes']).stdout);
  const list = JSON.parse(run(['themes', '--json']).stdout);
  assert.equal(list.length, 5);
  assert.ok(list.every((t) => t.id && t.label && t.mood));
});

test('validate: ok exits 0; a bad file exits 1 and lists every problem', () => {
  const ok = run(['validate', example]);
  assert.equal(ok.status, 0, ok.stderr);
  assert.match(ok.stdout, /is valid/);
  const bad = run(['validate', write('bad.json', { title: '', date: 'x', start: '14:00', timezone: 'Nope/Zone', items: [], extra: 1 })]);
  assert.equal(bad.status, 1);
  assert.match(bad.stderr, /5 problems/);
  const broken = run(['validate', write('broken.json', '{ "title": ')]);
  assert.equal(broken.status, 1);
  assert.match(broken.stderr, /not valid JSON/);
  assert.match(run(['validate', 'missing.json']).stderr, /no such file/);
  const bom = run(['validate', write('bom.json', String.fromCharCode(0xfeff) + JSON.stringify(small))]);
  assert.equal(bom.status, 0, bom.stderr);
});

test('validate prints the overrun warning and still exits 0', () => {
  const r = run(['validate', write('over.json', { ...small, end: '14:05' })]);
  assert.equal(r.status, 0);
  assert.match(r.stderr, /warning: the items add up to 10 minutes; the slot is 5/);
});

test('render writes the HTML file; theme, paper and mode flags apply', () => {
  const out = path.join(tmp, 'out', 'agenda.html');
  const r = run(['render', example, '--theme', 'standup', '--paper', 'letter', '--out', out]);
  assert.equal(r.status, 0, r.stderr);
  assert.match(r.stdout, /agenda, theme standup, paper US Letter/);
  const html = fs.readFileSync(out, 'utf8');
  assert.match(html, /class="doc theme-standup mode-agenda"/);
  assert.match(html, /@page\{size:215.9mm 279.4mm/);
  const min = run(['render', example, '--mode', 'minutes', '--out', path.join(tmp, 'min.html')]);
  assert.equal(min.status, 0, min.stderr);
  assert.match(fs.readFileSync(path.join(tmp, 'min.html'), 'utf8'), /mode-minutes/);
});

test('render defaults the output next to the input file', () => {
  const input = write('note.json', small);
  assert.equal(run(['render', input]).status, 0);
  assert.ok(fs.existsSync(path.join(tmp, 'note.html')));
  assert.equal(run(['render', input, '--mode', 'minutes']).status, 0);
  assert.ok(fs.existsSync(path.join(tmp, 'note-minutes.html')));
  assert.ok(fs.existsSync(input), 'keeps the input');
});

test('text and ics write files', () => {
  const t = path.join(tmp, 'a.txt');
  assert.equal(run(['text', example, '--mode', 'minutes', '--out', t]).status, 0);
  assert.match(fs.readFileSync(t, 'utf8'), /^MINUTES: Quarterly Board Meeting/);
  const i = path.join(tmp, 'a.ics');
  const r = run(['ics', example, '--out', i]);
  assert.equal(r.status, 0, r.stderr);
  const ics = fs.readFileSync(i, 'utf8');
  assert.match(ics, /^BEGIN:VCALENDAR\r\n/);
  assert.match(ics, /DTSTART:20270318T140000Z\r\n/);
  assert.equal(run(['ics', write('noics.json', { title: 'x' })]).status, 1);
});

test('preview renders the chosen themes, or all five', () => {
  const out = path.join(tmp, 'prev.html');
  const r = run(['preview', example, '--themes', 'boardroom,studio,pta', '--out', out]);
  assert.equal(r.status, 0, r.stderr);
  assert.equal((fs.readFileSync(out, 'utf8').match(/<figure/g) || []).length, 3);
  const all = path.join(tmp, 'prev-all.html');
  assert.equal(run(['preview', example, '--out', all]).status, 0);
  assert.equal((fs.readFileSync(all, 'utf8').match(/<figure/g) || []).length, 5);
});

test('usage errors exit 2', () => {
  assert.equal(run(['bogus']).status, 2);
  assert.equal(run(['render']).status, 2);
  assert.equal(run(['render', example, '--theme', 'neon']).status, 2);
  assert.equal(run(['render', example, '--paper']).status, 2);
  assert.equal(run(['render', example, '--mode', 'draft']).status, 2);
  assert.equal(run(['pdf']).status, 2);
});

test('pdf of a missing file exits 1 with a clear message', () => {
  const r = run(['pdf', 'nope.html']);
  assert.equal(r.status, 1);
  assert.match(r.stderr, /no such file/);
});
