---
name: agenda-md
description: Turn a meeting plan into a print-ready agenda, then into minutes, plus an email-ready text version and an .ics calendar file. Use when the user wants a meeting agenda, board or committee agenda, AGM, PTA or team-sync agenda, project kickoff plan, meeting minutes, a decisions and action-items list, numbered resolutions, or a calendar invite for a meeting.
license: MIT
metadata:
  author: isatimur
  version: "0.1.0"
  homepage: https://isatimur.github.io/agenda-md/
  repository: https://github.com/isatimur/agenda-md
---

# agenda-md

Turn the user's meeting plan into one JSON file. The engine reads that file and writes four things: a print-ready HTML agenda, the minutes after the meeting, a plain-text version for email, and an `.ics` calendar file. The engine adds up the start time of every item and warns if the plan runs past the slot.

## Run the engine

The engine is one zero-dependency Node script in this skill's folder. It needs Node 20 or newer.

```bash
node "${CLAUDE_SKILL_DIR}/scripts/agenda-md.mjs" help
```

If `${CLAUDE_SKILL_DIR}` is empty in your agent, use the folder that holds this SKILL.md: `node "<skill-folder>/scripts/agenda-md.mjs" help`. Keep the quotes. In a clone of the repository, `node cli/agenda-md.mjs` runs the same engine.

Below, `ENGINE` stands for the full path to `scripts/agenda-md.mjs`.

## Rules

- **Never invent facts.** Use only the dates, times, places, names, links and figures the user gives. Ask for what is missing.
- **Never invent outcomes.** In minutes, write only what the user tells you was said, decided or agreed. No decision stated means no `decision` field.
- **Keep the user's words.** Fix spelling and tidy lists. Do not add claims or quotes.
- **Keep the user's files.** Do not overwrite or delete their notes or JSON.
- Write in the user's language. Set `lang`, and use `labels` for the printed words (Agenda, Decide, Due) when the language is not English. Arabic, Hebrew, Persian and Urdu read right to left.

## Workflow

### 1. Collect the details

Ask in one message for what you do not have yet: the title, the date and start time, the time zone (an IANA name such as `Europe/London`), where or the video link, who attends and in what role, and for each item its title, owner, type and length in minutes. The type is `decide`, `discuss` or `inform`. Ask for the end time of the slot, so the engine can check the plan. Ask for links to pre-reads.

If the user says "no questions", take the defaults: theme `boardroom` for a board or committee, `standup` for a team sync, A4 paper, 24-hour clock. Say which defaults you took.

### 2. Write the JSON

Write `meeting.json` next to the user's notes. Every field is in [references/schema.md](references/schema.md).

```json
{
  "title": "Weekly product sync",
  "org": "Lumen Kettle",
  "date": "2027-02-09",
  "start": "09:30",
  "end": "10:00",
  "timezone": "America/New_York",
  "link": "https://meet.example.com/lumen-sync",
  "attendees": [{ "name": "Noor Haddad", "role": "Product" }],
  "items": [
    { "title": "Blockers", "owner": "Noor Haddad", "type": "discuss", "duration": 10 }
  ],
  "theme": "standup"
}
```

For a board-style meeting, add `"resolutions": true`. Every `decide` item then gets a number such as `HHT-27-01`.

### 3. Validate

```bash
node "ENGINE" validate meeting.json
```

Fix every error and run it again. Read the warnings and tell the user: an overrun says by how many minutes, and names the end time that would fit.

### 4. Show three themes

Skip this step when the user named a theme. Otherwise pick the three that suit the meeting (see [references/themes.md](references/themes.md)) and render them side by side.

```bash
node "ENGINE" preview meeting.json --themes boardroom,committee,studio --out previews.html
```

Open the file: `open` on macOS, `xdg-open` on Linux, `start` on Windows. Ask the user to pick one.

### 5. Render the agenda, the text and the invite

```bash
node "ENGINE" render meeting.json --theme boardroom --paper a4 --out agenda.html
node "ENGINE" text   meeting.json --out agenda.txt
node "ENGINE" ics    meeting.json --out meeting.ics
```

Open `agenda.html`. To print: margins "Default", "Background graphics" on, scale 100%. `node "ENGINE" pdf agenda.html --out agenda.pdf` writes a PDF when Playwright is installed. If it is not, tell the user to print from the browser.

### 6. After the meeting: the minutes

Ask the user for the outcome of each item, who moved and seconded any decision, the vote, and every action with its owner and due date. Add them to the same file: `outcome`, `decision`, `moved`, `seconded`, `vote` and `actions` on each item, plus `minutesBy`, `closedAt` and `nextMeeting`. Mark absentees with `status` on the attendee (`apologies` or `absent`). Then:

```bash
node "ENGINE" validate meeting.json --mode minutes
node "ENGINE" render meeting.json --mode minutes --out minutes.html
node "ENGINE" text   meeting.json --mode minutes --out minutes.txt
```

The minutes list decisions, numbered resolutions, votes and an action-item table with owner and due date.

## Report back

Tell the user the output paths, the theme and paper, and any warnings. Keep it short.

## Troubleshooting

- **The text looks small.** The agenda is long, so it shrinks to fit one page. Cut an item or its notes.
- **The plan runs over.** Shorten an item, or move `end` to the time the warning names.
- **Fonts look plain offline.** Themes load Google Fonts. `--no-webfonts` skips the font link on purpose.
- **A time looks one hour off.** Check `timezone`. The invite stores UTC, so calendar apps show each person's local time.
