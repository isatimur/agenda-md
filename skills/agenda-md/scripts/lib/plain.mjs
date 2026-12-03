// The plain-text version: pastes into an email or a chat, wraps at 76 columns.
// toBrief() is the shorter form that goes in the calendar invite.

import { buildModel, dueText } from './model.mjs';

const WIDTH = 76;

/** Wrap text to a width. The first line starts with `first`; later lines start with `indent`. */
export function wrap(text, indent = '', first = indent, width = WIDTH) {
  const out = [];
  for (const para of String(text ?? '').replace(/\r\n?/g, '\n').split('\n')) {
    const words = para.trim().split(/\s+/).filter(Boolean);
    let line = out.length === 0 ? first : indent;
    if (!words.length) {
      out.push(line.trimEnd());
      continue;
    }
    let empty = true;
    for (const w of words) {
      if (!empty && [...line].length + 1 + [...w].length > width) {
        out.push(line);
        line = indent + w;
      } else {
        line += (empty ? '' : ' ') + w;
      }
      empty = false;
    }
    out.push(line);
  }
  return out.join('\n');
}

const cell = (text, w) => {
  const s = String(text ?? '');
  const len = [...s].length;
  return len > w ? [...s].slice(0, w - 1).join('') + '…' : s + ' '.repeat(w - len);
};

const fmtPerson = (a) => (a.role ? `${a.name} (${a.role})` : a.name);

/** The plain-text document. */
export function toPlain(doc, { mode = doc.mode || 'agenda' } = {}) {
  const m = buildModel(doc, mode);
  const L = m.L;
  const out = [];
  out.push(`${(m.isMinutes ? L.minutes : L.agenda).toUpperCase()}: ${doc.title}`);
  if (doc.org) out.push(doc.org);
  out.push('');
  out.push(wrap(`${L.when}: ${m.dateText}, ${m.whenText} ${m.tzShort} (${doc.timezone})`, '  '));
  if (doc.location) out.push(wrap(`${L.where}: ${doc.location}`, '  '));
  if (doc.link) out.push(wrap(`${L.join}: ${doc.link}`, '  '));
  if (doc.purpose) out.push(wrap(`${L.purpose}: ${doc.purpose}`, '  '));
  out.push('');

  if ((doc.attendees || []).length) {
    if (m.isMinutes) {
      for (const key of ['present', 'apologies', 'absent']) {
        if (m.people[key].length) out.push(wrap(`${L[key]}: ${m.people[key].map(fmtPerson).join('; ')}`, '  '));
      }
    } else {
      out.push(wrap(`${L.attendees}: ${m.people.present.map(fmtPerson).join('; ')}`, '  '));
    }
    out.push('');
  }

  const tw = m.clock === '12h' ? 9 : 7;
  const pad = ' '.repeat(tw + 3);
  for (const it of m.items) {
    out.push(wrap(`${it.n}. ${it.title}`, pad, it.time.startText.padEnd(tw)));
    const meta = [L[it.type], `${it.duration} ${L.min}`];
    if (it.owner) meta.push(`${L.lead}: ${it.owner}`);
    if (it.resolution) meta.push(`${L.resolution} ${it.resolution}`);
    out.push(pad + meta.join(' · '));
    if (it.notes) out.push(wrap(it.notes, pad));
    for (const r of it.reads || []) out.push(wrap(`${L.preRead}: ${r.title} - ${r.url}`, pad + '  ', pad));
    if (m.isMinutes) {
      if (it.outcome) out.push(wrap(it.outcome, pad));
      if (it.decision) out.push(wrap(`${L.decision}${it.resolution ? ` ${it.resolution}` : ''}: ${it.decision}`, pad + '  ', pad));
      const who = [it.moved && `${L.moved}: ${it.moved}`, it.seconded && `${L.seconded}: ${it.seconded}`, it.vote && `${L.vote}: ${it.vote}`].filter(Boolean);
      if (who.length) out.push(wrap(who.join(' · '), pad));
      for (const a of m.actions.filter((x) => x.item === it.n)) {
        out.push(wrap(`${L.action} ${a.no}: ${a.task} (${a.owner}${a.due ? `, ${L.due} ${dueText(a.due, m.lang)}` : ''})`, pad + '  ', pad));
      }
    }
    out.push('');
  }

  out.push(`${L.planned}: ${m.plan.startText} to ${m.plan.endText} · ${m.plan.total} ${L.min} · ${m.items.length} ${L.items}` +
    (m.plan.over ? ` · ${m.plan.over} ${L.min} ${L.over}` : ''));

  if (m.isMinutes) {
    out.push('');
    out.push(L.actions.toUpperCase());
    if (!m.actions.length) out.push(L.noActions);
    else {
      const cols = [3, 34, 16];
      out.push([cell('#', cols[0]), cell(L.action, cols[1]), cell(L.owner, cols[2]), L.due].join('  '));
      out.push('-'.repeat(cols.reduce((a, b) => a + b, 0) + 4 + 12));
      for (const a of m.actions) {
        wrap(a.task, '', '', cols[1]).split('\n').forEach((t, i) => {
          out.push([cell(i === 0 ? a.no : '', cols[0]), cell(t, cols[1]), cell(i === 0 ? a.owner : '', cols[2]), i === 0 && a.due ? dueText(a.due, m.lang) : ''].join('  ').trimEnd());
        });
      }
    }
    const foot = [
      doc.minutesBy && `${L.minutesBy}: ${doc.minutesBy}`,
      m.closedText && `${L.closed}: ${m.closedText}`,
      doc.nextMeeting && `${L.next}: ${doc.nextMeeting}`,
    ].filter(Boolean);
    if (foot.length) {
      out.push('');
      for (const f of foot) out.push(wrap(f, '  '));
    }
  }
  return out.join('\n').replace(/\n{3,}/g, '\n\n').trimEnd() + '\n';
}

/** A short agenda for the calendar invite: purpose, one line per item, and the pre-read links. */
export function toBrief(doc) {
  const m = buildModel(doc, 'agenda');
  const L = m.L;
  const out = [];
  if (doc.purpose) out.push(doc.purpose, '');
  for (const it of m.items) {
    const who = it.owner ? `, ${it.owner}` : '';
    out.push(`${it.time.startText}  ${it.title} (${L[it.type]}, ${it.duration} ${L.min}${who})`);
    for (const r of it.reads || []) out.push(`   ${L.preRead}: ${r.title} ${r.url}`);
  }
  if (m.plan.over) out.push('', `${m.plan.over} ${L.min} ${L.over}`);
  return out.join('\n');
}
