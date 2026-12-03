// Validate a meeting document. Zero dependencies: this mirrors schema/agenda-md.schema.json,
// and test/engine.test.mjs keeps the two in step.

import { THEME_IDS } from '../themes/index.mjs';
import { PAPER_IDS } from './papers.mjs';
import { charCount } from './text.mjs';
import { LABEL_KEYS } from './labels.mjs';
import { parseDate, parseTime, validZone, schedule, fmtTime } from './schedule.mjs';

export const MODES = ['agenda', 'minutes'];
export const TYPES = ['decide', 'discuss', 'inform'];
export const STATUSES = ['present', 'apologies', 'absent'];
export const CLOCKS = ['24h', '12h'];

export const LIMITS = {
  title: 120, org: 80, purpose: 400, location: 160, link: 300, resolutionPrefix: 16,
  minutesBy: 80, nextMeeting: 160,
};
export const ITEM_LIMITS = { title: 120, owner: 80, notes: 600, outcome: 800, decision: 400, moved: 80, seconded: 80, vote: 120 };
export const COUNTS = { attendees: 60, items: 40, reads: 6, actions: 12, topActions: 40 };
export const REQUIRED = ['title', 'date', 'start', 'timezone', 'items'];

const FIELDS = [
  '$schema', 'title', 'org', 'mode', 'date', 'start', 'end', 'timezone', 'location', 'link', 'purpose',
  'attendees', 'items', 'actions', 'resolutions', 'resolutionPrefix', 'clock', 'minutesBy', 'closedAt',
  'nextMeeting', 'theme', 'paper', 'lang', 'labels',
];
const ITEM_FIELDS = ['title', 'owner', 'type', 'duration', 'notes', 'reads', 'outcome', 'decision', 'moved', 'seconded', 'vote', 'actions'];
const LANG = /^[A-Za-z]{2,3}(-[A-Za-z0-9]{2,8})*$/;
const isObject = (v) => v && typeof v === 'object' && !Array.isArray(v);

/** True for an http or https URL with no spaces or control characters. */
export function safeUrl(value) {
  if (typeof value !== 'string' || /[\s\u0000-\u001f\u007f<>"']/.test(value)) return false;
  try {
    const u = new URL(value);
    return u.protocol === 'http:' || u.protocol === 'https:';
  } catch {
    return false;
  }
}

function checkText(errors, where, obj, limits) {
  for (const [key, max] of Object.entries(limits)) {
    const v = obj[key];
    if (v === undefined) continue;
    if (typeof v !== 'string') errors.push(`${where}"${key}" must be text`);
    else if (charCount(v) > max) errors.push(`${where}"${key}" has ${charCount(v)} characters; the limit is ${max}`);
  }
}

function checkAction(errors, warnings, where, a, ctx) {
  if (!isObject(a)) return void errors.push(`${where} must be an object with task, owner and due`);
  for (const key of Object.keys(a)) if (!['task', 'owner', 'due'].includes(key)) errors.push(`${where}: unknown field "${key}" (allowed: task, owner, due)`);
  for (const key of ['task', 'owner']) {
    if (typeof a[key] !== 'string' || a[key].trim() === '') errors.push(`${where}: "${key}" is required and must be non-empty text`);
    else if (charCount(a[key]) > 200) errors.push(`${where}: "${key}" has ${charCount(a[key])} characters; the limit is 200`);
  }
  if (a.due === undefined) {
    if (ctx.minutes) warnings.push(`${where} has no "due" date`);
  } else if (!parseDate(a.due)) {
    errors.push(`${where}: "due" is "${a.due}"; use a real date as YYYY-MM-DD`);
  } else if (ctx.date && a.due < ctx.date) {
    warnings.push(`${where} is due ${a.due}, before the meeting on ${ctx.date}`);
  }
  if (typeof a.owner === 'string' && ctx.names.size && !ctx.names.has(a.owner.trim().toLowerCase())) {
    warnings.push(`${where}: owner "${a.owner}" is not in the attendee list`);
  }
}

/**
 * Check a document. Returns { errors, warnings }; errors block rendering.
 * Pass { mode } to check for minutes: a decide item without a decision then warns.
 */
export function validate(doc, { mode } = {}) {
  const errors = [];
  const warnings = [];
  if (!isObject(doc)) return { errors: ['the file must hold one JSON object'], warnings };
  for (const key of Object.keys(doc)) {
    if (!FIELDS.includes(key)) errors.push(`unknown field "${key}" (allowed: ${FIELDS.slice(1).join(', ')})`);
  }
  for (const key of ['title', 'date', 'start', 'timezone']) {
    if (typeof doc[key] !== 'string' || doc[key].trim() === '') errors.push(`"${key}" is required and must be non-empty text`);
  }
  for (const key of ['$schema', 'org', 'mode', 'end', 'location', 'link', 'purpose', 'resolutionPrefix', 'clock', 'minutesBy', 'closedAt', 'nextMeeting', 'theme', 'paper', 'lang']) {
    if (doc[key] !== undefined && typeof doc[key] !== 'string') errors.push(`"${key}" must be text`);
  }
  checkText(errors, '', doc, LIMITS);

  if (typeof doc.mode === 'string' && !MODES.includes(doc.mode)) errors.push(`"mode" is "${doc.mode}"; use one of: ${MODES.join(', ')}`);
  if (typeof doc.clock === 'string' && !CLOCKS.includes(doc.clock)) errors.push(`"clock" is "${doc.clock}"; use one of: ${CLOCKS.join(', ')}`);
  if (typeof doc.theme === 'string' && !THEME_IDS.includes(doc.theme)) errors.push(`"theme" is "${doc.theme}"; use one of: ${THEME_IDS.join(', ')}`);
  if (typeof doc.paper === 'string' && !PAPER_IDS.includes(doc.paper)) errors.push(`"paper" is "${doc.paper}"; use one of: ${PAPER_IDS.join(', ')}`);
  if (typeof doc.lang === 'string' && !LANG.test(doc.lang)) errors.push(`"lang" is "${doc.lang}"; use a language tag such as "en", "pt-BR" or "ar"`);
  if (doc.resolutions !== undefined && typeof doc.resolutions !== 'boolean') errors.push('"resolutions" must be true or false');

  // Date, time and zone.
  const dateOk = typeof doc.date === 'string' && doc.date.trim() !== '';
  if (dateOk && !parseDate(doc.date)) errors.push(`"date" is "${doc.date}"; use a real date as YYYY-MM-DD`);
  for (const key of ['start', 'end', 'closedAt']) {
    if (typeof doc[key] === 'string' && doc[key].trim() !== '' && parseTime(doc[key]) === null) errors.push(`"${key}" is "${doc[key]}"; use 24-hour time as HH:MM`);
  }
  if (typeof doc.timezone === 'string' && doc.timezone.trim() !== '' && !validZone(doc.timezone)) {
    errors.push(`"timezone" is "${doc.timezone}"; use an IANA name such as "Europe/London" or "America/New_York"`);
  }
  const s = parseTime(doc.start);
  const e = parseTime(doc.end);
  if (s !== null && e !== null && e <= s) errors.push(`"end" (${doc.end}) must be after "start" (${doc.start}); a meeting cannot cross midnight`);
  if (typeof doc.link === 'string' && !safeUrl(doc.link)) errors.push('"link" must be a web address that starts with https:// or http://');
  if (typeof doc.labels !== 'undefined') {
    if (!isObject(doc.labels)) errors.push('"labels" must be an object of text');
    else {
      for (const [k, v] of Object.entries(doc.labels)) {
        if (!LABEL_KEYS.includes(k)) errors.push(`labels: unknown key "${k}" (allowed: ${LABEL_KEYS.join(', ')})`);
        else if (typeof v !== 'string' || charCount(v) > 60) errors.push(`labels.${k} must be text of at most 60 characters`);
      }
    }
  }

  // Attendees.
  const names = new Set();
  if (doc.attendees !== undefined) {
    if (!Array.isArray(doc.attendees)) errors.push('"attendees" must be a list');
    else {
      if (doc.attendees.length > COUNTS.attendees) errors.push(`"attendees" has ${doc.attendees.length} people; the limit is ${COUNTS.attendees}`);
      doc.attendees.forEach((a, i) => {
        const where = `attendees[${i}]`;
        if (!isObject(a)) return void errors.push(`${where} must be an object with a name and a role`);
        for (const key of Object.keys(a)) if (!['name', 'role', 'status'].includes(key)) errors.push(`${where}: unknown field "${key}" (allowed: name, role, status)`);
        if (typeof a.name !== 'string' || a.name.trim() === '') errors.push(`${where}: "name" is required and must be non-empty text`);
        else names.add(a.name.trim().toLowerCase());
        checkText(errors, `${where}: `, a, { name: 80, role: 80 });
        if (a.status !== undefined && !STATUSES.includes(a.status)) errors.push(`${where}: "status" is "${a.status}"; use one of: ${STATUSES.join(', ')}`);
      });
    }
  }

  // Items.
  const ctx = { names, date: parseDate(doc.date) ? doc.date : null, minutes: (mode || doc.mode) === 'minutes' };
  if (doc.items !== undefined) {
    if (!Array.isArray(doc.items) || doc.items.length === 0) errors.push('"items" must be a list with at least one item');
    else {
      if (doc.items.length > COUNTS.items) errors.push(`"items" has ${doc.items.length} entries; the limit is ${COUNTS.items}`);
      doc.items.forEach((it, i) => {
        const where = `items[${i}]`;
        if (!isObject(it)) return void errors.push(`${where} must be an object`);
        for (const key of Object.keys(it)) if (!ITEM_FIELDS.includes(key)) errors.push(`${where}: unknown field "${key}" (allowed: ${ITEM_FIELDS.join(', ')})`);
        if (typeof it.title !== 'string' || it.title.trim() === '') errors.push(`${where}: "title" is required and must be non-empty text`);
        if (!TYPES.includes(it.type)) errors.push(`${where}: "type" is ${it.type === undefined ? 'missing' : `"${it.type}"`}; use one of: ${TYPES.join(', ')}`);
        if (!Number.isInteger(it.duration) || it.duration < 1 || it.duration > 480) errors.push(`${where}: "duration" must be a whole number of minutes from 1 to 480`);
        checkText(errors, `${where}: `, it, ITEM_LIMITS);
        if (typeof it.owner === 'string' && it.owner.trim() && names.size && !names.has(it.owner.trim().toLowerCase())) {
          warnings.push(`${where}: owner "${it.owner}" is not in the attendee list`);
        }
        if (it.reads !== undefined) {
          if (!Array.isArray(it.reads)) errors.push(`${where}: "reads" must be a list of { title, url }`);
          else {
            if (it.reads.length > COUNTS.reads) errors.push(`${where}: "reads" has ${it.reads.length} entries; the limit is ${COUNTS.reads}`);
            it.reads.forEach((r, j) => {
              const w = `${where}.reads[${j}]`;
              if (!isObject(r)) return void errors.push(`${w} must be an object with title and url`);
              for (const key of Object.keys(r)) if (!['title', 'url'].includes(key)) errors.push(`${w}: unknown field "${key}" (allowed: title, url)`);
              if (typeof r.title !== 'string' || r.title.trim() === '') errors.push(`${w}: "title" is required and must be non-empty text`);
              else if (charCount(r.title) > 120) errors.push(`${w}: "title" has ${charCount(r.title)} characters; the limit is 120`);
              if (!safeUrl(r.url)) errors.push(`${w}: "url" must be a web address that starts with https:// or http://`);
              else if (r.url.length > 300) errors.push(`${w}: "url" is longer than 300 characters`);
            });
          }
        }
        if (it.actions !== undefined) {
          if (!Array.isArray(it.actions)) errors.push(`${where}: "actions" must be a list of { task, owner, due }`);
          else {
            if (it.actions.length > COUNTS.actions) errors.push(`${where}: "actions" has ${it.actions.length} entries; the limit is ${COUNTS.actions}`);
            it.actions.forEach((a, j) => checkAction(errors, warnings, `${where}.actions[${j}]`, a, ctx));
          }
        }
        if (ctx.minutes && it.type === 'decide' && !(typeof it.decision === 'string' && it.decision.trim())) {
          warnings.push(`${where} ("${it.title}") is a decide item but has no "decision" for the minutes`);
        }
      });
    }
  }
  if (doc.actions !== undefined) {
    if (!Array.isArray(doc.actions)) errors.push('"actions" must be a list of { task, owner, due }');
    else {
      if (doc.actions.length > COUNTS.topActions) errors.push(`"actions" has ${doc.actions.length} entries; the limit is ${COUNTS.topActions}`);
      doc.actions.forEach((a, j) => checkAction(errors, warnings, `actions[${j}]`, a, ctx));
    }
  }

  // The slot check: warn when the plan runs past the end time.
  if (!errors.length) {
    const plan = schedule(doc);
    if (plan.over > 0) warnings.push(`the items add up to ${plan.total} minutes; the slot is ${plan.slot} (${doc.start} to ${doc.end}). The plan runs ${plan.over} minute${plan.over === 1 ? '' : 's'} over. Cut an item or move the end time to ${fmtTime(plan.endMin)}.`);
    if (plan.endMin > 1440) warnings.push('the plan runs past midnight; times after 24:00 wrap round');
  }
  return { errors, warnings };
}
