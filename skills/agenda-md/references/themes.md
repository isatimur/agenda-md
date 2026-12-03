# Themes

Each theme has its own type pairing and layout. List them with `node "ENGINE" themes`.

| Theme | Look | Type | Good for |
| --- | --- | --- | --- |
| `boardroom` | Centred masthead, double rules, resolutions boxed in wine red. | Cormorant Garamond, Source Serif 4 | Boards, trustees, formal committees, anything minuted for the record. |
| `standup` | Black on white, mono times in black boxes, a lime highlight on every decision. | Space Grotesk, JetBrains Mono | Weekly syncs, standups, product and engineering teams. |
| `committee` | Soft green header panel, rounded cards, teal number badges, marigold decisions. | Fraunces, Nunito Sans | Nonprofits, co-ops, AGMs, volunteer boards. |
| `pta` | Four bright stripes, round type, a colour for each kind of item. | Fredoka, Nunito | Schools, PTAs, clubs, community groups. |
| `studio` | A very large serif title, mono labels, hairlines, one blue accent. | Instrument Serif, DM Sans, DM Mono | Design studios, kickoffs, client meetings. |

## Pick a theme

- The user named one: use it.
- A formal body that keeps minutes: `boardroom`.
- A short recurring team call: `standup`.
- Members and volunteers: `committee`.
- Parents and children: `pta`.
- A client or a creative team: `studio`.
- Not sure: pick the three nearest and run `preview --themes a,b,c`, then let the user choose.

Themes load their fonts from Google Fonts. Without a network they fall back to local fonts.
