# Changelog

All notable changes to this project are listed here.

The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and the project uses [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [0.1.0] - 2026-12-03

First release.

### Added

- Agent skill `agenda-md` for Claude Code, Cursor, Codex and other agents. The skill asks for missing details, writes a JSON file, validates it, shows theme previews and renders the outputs.
- Zero-dependency Node CLI (Node 20 or newer) with the commands `validate`, `render`, `text`, `ics`, `preview`, `pdf` and `themes`.
- Agenda mode: start time for every item, owners, item types (decide, discuss, inform), pre-read links, and a warning when the plan runs past the slot.
- Minutes mode: outcomes, decisions, votes and an action-item table with owner and due date. Optional numbered resolutions for board-style meetings.
- Print-ready HTML for A4 and US Letter.
- Plain-text output for email, wrapped at 76 columns.
- An `.ics` calendar file with UTC times, escaped text and folded lines.
- Five themes: `boardroom`, `standup`, `committee`, `pta` and `studio`.
- Five fictional examples. Right-to-left pages for Arabic, Hebrew, Persian and Urdu. All user text is escaped.
- Website on GitHub Pages, built from real engine output.

[Unreleased]: https://github.com/isatimur/agenda-md/compare/v0.1.0...HEAD
[0.1.0]: https://github.com/isatimur/agenda-md/releases/tag/v0.1.0
