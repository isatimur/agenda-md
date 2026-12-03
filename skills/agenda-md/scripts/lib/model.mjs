// Turn a document into the facts every output needs: times, numbers, groups.
// The HTML, plain-text and calendar outputs all read this one model, so they agree.

import { labelsFor } from './labels.mjs';
import { schedule, fmtDate, fmtTime, zoneName, parseDate } from './schedule.mjs';

const pad2 = (n) => String(n).padStart(2, '0');

/** Build the model. mode is "agenda" or "minutes". */
export function buildModel(doc, mode = doc.mode || 'agenda') {
  const L = labelsFor(doc);
  const lang = doc.lang || 'en';
  const clock = doc.clock || '24h';
  const plan = schedule(doc);
  const tz = zoneName(doc.date, plan.startMin, doc.timezone);
  const slotEnd = plan.slotEndText || plan.endText;
  const prefix = doc.resolutionPrefix || String(parseDate(doc.date).y);

  let resolution = 0;
  const items = doc.items.map((it, i) => ({
    ...it,
    n: i + 1,
    time: plan.items[i],
    resolution: doc.resolutions && it.type === 'decide' ? `${prefix}-${pad2(++resolution)}` : null,
  }));

  // Action items: the ones inside each item first, then the general list.
  const actions = [];
  for (const it of items) for (const a of it.actions || []) actions.push({ ...a, item: it.n, itemTitle: it.title });
  for (const a of doc.actions || []) actions.push({ ...a, item: null, itemTitle: null });
  actions.forEach((a, i) => { a.no = i + 1; });

  const people = { present: [], apologies: [], absent: [] };
  for (const a of doc.attendees || []) {
    const bucket = mode === 'minutes' ? a.status || 'present' : 'present';
    people[bucket].push(a);
  }

  return {
    mode, L, lang, clock, plan, items, actions, people,
    dateText: fmtDate(doc.date, lang),
    tzShort: tz,
    whenText: `${plan.startText} to ${slotEnd}`,
    slotEnd,
    closedText: doc.closedAt ? fmtTime(Number(doc.closedAt.slice(0, 2)) * 60 + Number(doc.closedAt.slice(3, 5)), clock) : null,
    isMinutes: mode === 'minutes',
  };
}

/** Show a web address in print: no scheme, no trailing slash. */
export function shortUrl(url) {
  return String(url).replace(/^https?:\/\//i, '').replace(/\/$/, '');
}

/** Format a due date such as "2027-04-02" as "2 Apr 2027". */
export function dueText(due, lang = 'en') {
  const d = parseDate(due);
  if (!d) return String(due ?? '');
  const tag = String(lang).toLowerCase() === 'en' ? 'en-GB' : lang;
  try {
    return new Intl.DateTimeFormat(tag, { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' }).format(Date.UTC(d.y, d.m - 1, d.d));
  } catch {
    return due;
  }
}
