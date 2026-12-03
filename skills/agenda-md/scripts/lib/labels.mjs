// Words the page prints around the user's text. A document can replace any of
// them with its own "labels" object, so a page in Portuguese or Arabic reads right.

export const DEFAULT_LABELS = {
  agenda: 'Agenda',
  minutes: 'Minutes',
  when: 'When',
  where: 'Where',
  join: 'Join',
  purpose: 'Purpose',
  attendees: 'Attendees',
  present: 'Present',
  apologies: 'Apologies',
  absent: 'Absent',
  decide: 'Decide',
  discuss: 'Discuss',
  inform: 'Inform',
  lead: 'Lead',
  min: 'min',
  preRead: 'Pre-read',
  resolution: 'Resolution',
  decision: 'Decision',
  moved: 'Moved',
  seconded: 'Seconded',
  vote: 'Vote',
  actions: 'Action items',
  action: 'Action',
  owner: 'Owner',
  due: 'Due',
  item: 'Item',
  minutesBy: 'Minutes by',
  closed: 'Meeting closed',
  next: 'Next meeting',
  planned: 'Planned',
  over: 'over the slot',
  items: 'items',
  noActions: 'No action items.',
};
export const LABEL_KEYS = Object.keys(DEFAULT_LABELS);

/** The labels for a document: defaults, then the document's own words. */
export function labelsFor(doc) {
  const out = { ...DEFAULT_LABELS };
  for (const [k, v] of Object.entries(doc?.labels || {})) if (k in out && typeof v === 'string' && v.trim()) out[k] = v;
  return out;
}
