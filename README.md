# agenda-md

[![CI](https://github.com/isatimur/agenda-md/actions/workflows/ci.yml/badge.svg)](https://github.com/isatimur/agenda-md/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![Release](https://img.shields.io/github/v/release/isatimur/agenda-md)](https://github.com/isatimur/agenda-md/releases)
[![Website](https://img.shields.io/badge/site-isatimur.github.io-0d1218)](https://isatimur.github.io/agenda-md/)

Turn a short JSON file into a meeting agenda people follow, and minutes after.

![The board agenda in the boardroom theme: start times, owners, pre-reads and numbered resolutions](site/shots/boardroom.jpg)

agenda-md is an agent skill for Claude Code, Cursor, Codex and other coding agents, with a zero-dependency Node CLI. Website: https://isatimur.github.io/agenda-md/

## What it does

- Reads one JSON file: title, date and time zone, place or video link, attendees with roles, and items with an owner, a type (decide, discuss, inform) and a length.
- Works out the start time of every item, and warns when the total runs past the slot.
- Lists pre-reads next to each item, with the address printed for paper readers.
- Turns the same file, plus outcomes, into minutes with decisions and an action-item table. An option numbers decisions as board resolutions.
- Writes a print page (A4 or US Letter), a plain-text version for email, and an `.ics` calendar file.
- Ships five themes, each with its own type and layout.
- Escapes all user text, and sets right-to-left pages for Arabic, Hebrew, Persian and Urdu.
- Runs on Node 20 or newer with no dependencies. Playwright is optional, for PDF export.

## Install

Claude Code:

```text
/plugin marketplace add isatimur/agenda-md
/plugin install agenda-md@agenda-md
```

Cursor, Codex and other agents ([skills.sh](https://skills.sh)):

```bash
npx skills add isatimur/agenda-md
```

Command line (Node 20 or newer):

```bash
npx github:isatimur/agenda-md render meeting.json --out agenda.html
```

## Ask your agent

> Set up our board meeting for 18 March at 14:00 London time. Budget, repairs and the auditor. Two hours.

The skill will:

1. Ask for the details it does not have yet.
2. Write a small JSON file and check it.
3. Show your agenda in three themes, so you can pick one.
4. Render the page, the email text and the calendar file.
5. After the meeting, take the outcomes and make the minutes.

The skill never invents dates, names or decisions.

## Themes

| | |
| --- | --- |
| ![boardroom](site/shots/boardroom.jpg) **boardroom**: formal, double rules | ![standup](site/shots/standup.jpg) **standup**: fast, mono times |
| ![committee](site/shots/committee.jpg) **committee**: warm, rounded cards | ![pta](site/shots/pta.jpg) **pta**: friendly, colour per item type |
| ![studio](site/shots/studio.jpg) **studio**: minimal, large serif | ![minutes](site/shots/minutes.jpg) **minutes**: decisions and actions |

More in [skills/agenda-md/references/themes.md](skills/agenda-md/references/themes.md).

## Use the CLI

From a clone, run `node cli/agenda-md.mjs <command>`.

```text
agenda-md validate <meeting.json> [--mode agenda|minutes]
agenda-md render   <meeting.json> [--mode agenda|minutes] [--theme boardroom|standup|committee|pta|studio] [--paper a4|letter] [--out agenda.html]
agenda-md text     <meeting.json> [--mode agenda|minutes] [--out agenda.txt]
agenda-md ics      <meeting.json> [--out meeting.ics]
agenda-md preview  <meeting.json> [--themes a,b,c] [--out previews.html]
agenda-md pdf      <agenda.html> [--out agenda.pdf]    # only when Playwright is installed
agenda-md themes
```

The input format is in [skills/agenda-md/references/schema.md](skills/agenda-md/references/schema.md) and [schema/agenda-md.schema.json](schema/agenda-md.schema.json). The five examples in [examples/](examples/) are fictional.

## Develop

```bash
npm test             # engine, XSS, CLI and repo tests (node --test, no dependencies)
npm run check        # manifests, versions, layout, site links, npm pack contents
npm run print-check  # every example x theme x paper x mode prints within its page budget (needs Playwright)
npm run site         # rebuild site/examples, site/shots and the sitemap (needs Playwright)
npm run og           # rebuild og.png, the favicons and the plugin icon (needs Playwright)
npm run shots        # screenshot the site at 1440, 768 and 390 px (needs Playwright)
```

Set `PLAYWRIGHT_PATH` if Playwright is installed where Node cannot find it. See [CONTRIBUTING.md](CONTRIBUTING.md).

## More agent skills

[presentation-md](https://github.com/isatimur/presentation-md) (slide decks), [menu-md](https://github.com/isatimur/menu-md) (menus), [invoice-md](https://github.com/isatimur/invoice-md) (invoices) and [certificate-md](https://github.com/isatimur/certificate-md) (certificates).

## License

MIT. See [LICENSE](LICENSE). Report security problems in private, as [SECURITY.md](SECURITY.md) explains.
