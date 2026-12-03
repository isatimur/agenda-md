// A minimal, correct iCalendar (RFC 5545) file for the meeting: one VEVENT.
// Times are written in UTC, so no VTIMEZONE block is needed and every calendar reads them the same.
// Text is escaped (backslash, semicolon, comma, newline) and long lines are folded at 75 octets.

import { createHash } from 'node:crypto';
import { buildModel } from './model.mjs';
import { toBrief } from './plain.mjs';
import { zonedToUtc } from './schedule.mjs';

const CONTROL = /[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g;

/** Escape a TEXT value. */
export function escapeText(value) {
  return String(value ?? '')
    .replace(CONTROL, '')
    .replace(/\\/g, '\\\\')
    .replace(/;/g, '\\;')
    .replace(/,/g, '\\,')
    .replace(/\r\n|\r|\n/g, '\\n');
}

/** Fold one content line: at most 75 octets per line, never inside a multi-byte character. */
export function fold(line) {
  const out = [];
  let cur = '';
  let bytes = 0;
  for (const ch of line) {
    const size = Buffer.byteLength(ch);
    if (bytes + size > 75) {
      out.push(cur);
      cur = ' ';
      bytes = 1;
    }
    cur += ch;
    bytes += size;
  }
  out.push(cur);
  return out.join('\r\n');
}

const stamp = (ms) => new Date(ms).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}Z$/, 'Z');

/** Write the .ics text. Pass { now } (a Date or milliseconds) for a fixed DTSTAMP. */
export function toIcs(doc, { now } = {}) {
  const m = buildModel(doc, 'agenda');
  const start = zonedToUtc(doc.date, m.plan.startMin, doc.timezone);
  const endMin = doc.end ? m.plan.startMin + (m.plan.slot ?? m.plan.total) : m.plan.endMin;
  const end = zonedToUtc(doc.date, endMin, doc.timezone);
  const uid = createHash('sha1').update([doc.title, doc.date, doc.start, doc.timezone].join('|')).digest('hex').slice(0, 24);
  const description = toBrief(doc);
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//agenda-md//Agenda//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `UID:${uid}@agenda-md`,
    `DTSTAMP:${stamp(now === undefined ? Date.now() : new Date(now).getTime())}`,
    `DTSTART:${stamp(start)}`,
    `DTEND:${stamp(end)}`,
    `SUMMARY:${escapeText(doc.title)}`,
  ];
  const where = [doc.location, doc.link].filter(Boolean).join(' · ');
  if (where) lines.push(`LOCATION:${escapeText(where)}`);
  lines.push(`DESCRIPTION:${escapeText(description)}`);
  if (doc.link) lines.push(`URL:${doc.link}`);
  lines.push('STATUS:CONFIRMED', 'TRANSP:OPAQUE', 'END:VEVENT', 'END:VCALENDAR');
  return lines.map(fold).join('\r\n') + '\r\n';
}
