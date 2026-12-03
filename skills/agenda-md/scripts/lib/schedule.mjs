// Time maths: item start times, the slot check, and time zones.
// Zero dependencies. Time zones use the Intl database that ships with Node.

const TIME = /^([01]\d|2[0-3]):([0-5]\d)$/;
const DATE = /^(\d{4})-(\d{2})-(\d{2})$/;

/** "14:30" to minutes after midnight, or null when the text is not a time. */
export function parseTime(text) {
  const m = TIME.exec(String(text ?? ''));
  return m ? Number(m[1]) * 60 + Number(m[2]) : null;
}

/** "2027-03-18" to { y, m, d }, or null when it is not a real calendar date. */
export function parseDate(text) {
  const m = DATE.exec(String(text ?? ''));
  if (!m) return null;
  const [y, mo, d] = [Number(m[1]), Number(m[2]), Number(m[3])];
  const probe = new Date(Date.UTC(y, mo - 1, d));
  if (probe.getUTCFullYear() !== y || probe.getUTCMonth() !== mo - 1 || probe.getUTCDate() !== d) return null;
  return { y, m: mo, d };
}

const pad = (n) => String(n).padStart(2, '0');

/** Minutes after midnight to "14:30" (24 hour) or "2:30 PM" (12 hour). Wraps past midnight. */
export function fmtTime(min, clock = '24h') {
  const t = ((Math.round(min) % 1440) + 1440) % 1440;
  const h = Math.floor(t / 60);
  const mm = t % 60;
  if (clock === '12h') return `${h % 12 || 12}:${pad(mm)} ${h < 12 ? 'AM' : 'PM'}`;
  return `${pad(h)}:${pad(mm)}`;
}

/** True when the zone name is one the runtime knows. */
export function validZone(tz) {
  if (typeof tz !== 'string' || !tz) return false;
  try {
    new Intl.DateTimeFormat('en', { timeZone: tz });
    return true;
  } catch {
    return false;
  }
}

/** Offset of a zone from UTC, in minutes, at a UTC instant (milliseconds). */
export function zoneOffset(utcMs, tz) {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: tz, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit', second: '2-digit',
  }).formatToParts(utcMs);
  const p = Object.fromEntries(parts.map((x) => [x.type, x.value]));
  const asUtc = Date.UTC(Number(p.year), Number(p.month) - 1, Number(p.day), Number(p.hour), Number(p.minute), Number(p.second));
  return Math.round((asUtc - Math.floor(utcMs / 1000) * 1000) / 60000);
}

/** The UTC instant (milliseconds) for a wall-clock time in a zone. */
export function zonedToUtc(date, minutes, tz) {
  const { y, m, d } = parseDate(date);
  const naive = Date.UTC(y, m - 1, d, 0, minutes);
  let guess = naive - zoneOffset(naive, tz) * 60000;
  guess = naive - zoneOffset(guess, tz) * 60000;
  return guess;
}

/** A short zone name such as "GMT", "CET" or "EST" for the day of the meeting. */
export function zoneName(date, minutes, tz) {
  const loc = /^(America|US|Canada)\//.test(tz) || tz === 'Pacific/Honolulu' ? 'en-US' : 'en-GB';
  const at = zonedToUtc(date, minutes, tz);
  const part = new Intl.DateTimeFormat(loc, { timeZone: tz, timeZoneName: 'short' }).formatToParts(at).find((x) => x.type === 'timeZoneName');
  return part ? part.value : tz;
}

/** A readable date such as "Thursday 18 March 2027", in the document's language. */
export function fmtDate(date, lang = 'en') {
  const { y, m, d } = parseDate(date);
  const tag = String(lang).toLowerCase() === 'en' ? 'en-GB' : lang;
  const opts = { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' };
  const when = Date.UTC(y, m - 1, d);
  try {
    return new Intl.DateTimeFormat(tag, opts).format(when);
  } catch {
    return new Intl.DateTimeFormat('en-GB', opts).format(when);
  }
}

/**
 * Work out the clock for every item.
 * Returns { items: [{ start, end, startText, endText }], total, slot, over, spare, endMin, endText, startMin }.
 * "over" is the minutes the plan runs past the slot (0 when it fits or when no end is set).
 */
export function schedule(doc) {
  const clock = doc.clock || '24h';
  const startMin = parseTime(doc.start) ?? 0;
  let cursor = startMin;
  const items = (doc.items || []).map((it) => {
    const start = cursor;
    cursor += Number(it.duration) || 0;
    return { start, end: cursor, startText: fmtTime(start, clock), endText: fmtTime(cursor, clock) };
  });
  const total = cursor - startMin;
  const endSlot = doc.end ? parseTime(doc.end) : null;
  const slot = endSlot === null ? null : endSlot - startMin;
  const over = slot !== null && total > slot ? total - slot : 0;
  const spare = slot !== null && total < slot ? slot - total : 0;
  return {
    items, total, slot, over, spare, startMin,
    endMin: cursor, endText: fmtTime(cursor, clock),
    slotEndText: endSlot === null ? null : fmtTime(endSlot, clock),
    startText: fmtTime(startMin, clock),
  };
}
