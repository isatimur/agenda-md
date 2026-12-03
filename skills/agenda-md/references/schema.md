# Meeting JSON

One meeting is one JSON object. The JSON Schema is in [../schema.json](../schema.json). Any field not listed here is an error.

## Meeting fields

| Field | Required | What it holds |
| --- | --- | --- |
| `title` | yes | The name of the meeting. 120 characters. |
| `date` | yes | `YYYY-MM-DD`. |
| `start` | yes | 24-hour `HH:MM`. |
| `timezone` | yes | An IANA name, such as `Europe/London`. |
| `items` | yes | The agenda items, 1 to 40. See below. |
| `end` | no | End of the slot, `HH:MM`. The engine warns when the items run past it. |
| `org` | no | The organisation or team. |
| `mode` | no | `agenda` (default) or `minutes`. `--mode` on the command line wins. |
| `location` | no | A place. |
| `link` | no | The video call link. Must start with `https://` or `http://`. |
| `purpose` | no | One or two sentences. 400 characters. |
| `attendees` | no | A list of `{ name, role, status }`. `status` is `present` (default), `apologies` or `absent`; minutes group people by it. |
| `actions` | no | Action items that belong to no single item: `{ task, owner, due }`. |
| `resolutions` | no | `true` numbers every `decide` item as a resolution. |
| `resolutionPrefix` | no | Defaults to the year, giving `2027-01`. |
| `clock` | no | `24h` (default) or `12h`. |
| `minutesBy`, `closedAt`, `nextMeeting` | no | Shown at the foot of the minutes. |
| `theme` | no | `boardroom` (default), `standup`, `committee`, `pta` or `studio`. See [themes.md](themes.md). |
| `paper` | no | `a4` (default) or `letter`. Portrait. |
| `lang` | no | A language tag. Default `en`. `ar`, `he`, `fa` and `ur` set the page right to left. |
| `labels` | no | Your own words for the printed labels, for example `{ "agenda": "Pauta", "decide": "Decidir" }`. Keys: `agenda`, `minutes`, `when`, `where`, `join`, `purpose`, `attendees`, `present`, `apologies`, `absent`, `decide`, `discuss`, `inform`, `lead`, `min`, `preRead`, `resolution`, `decision`, `moved`, `seconded`, `vote`, `actions`, `action`, `owner`, `due`, `item`, `minutesBy`, `closed`, `next`, `planned`, `over`, `items`, `noActions`. |

## Item fields

| Field | Required | What it holds |
| --- | --- | --- |
| `title` | yes | The item. 120 characters. |
| `type` | yes | `decide`, `discuss` or `inform`. |
| `duration` | yes | Whole minutes, 1 to 480. |
| `owner` | no | Who leads the item. The engine warns if the name is not in `attendees`. |
| `notes` | no | Short text for the agenda. A blank line starts a paragraph; lines that start with `- ` form a list. 600 characters. |
| `reads` | no | Pre-reads: up to 6 of `{ title, url }`. Printed with the address, so paper readers can type it. |
| `outcome` | no | What was said. Minutes only. 800 characters. |
| `decision` | no | What was decided. Minutes only. 400 characters. A `decide` item without one gets a warning in minutes mode. |
| `moved`, `seconded`, `vote` | no | Board-style detail. Minutes only. |
| `actions` | no | Up to 12 of `{ task, owner, due }`. `due` is `YYYY-MM-DD`; the engine warns if it is before the meeting. |

The engine works out each start time from `start` and the `duration` of every item before it. Do not write start times in the file.

## Example

```json
{
  "title": "Quarterly Board Meeting",
  "org": "Harbourlight Housing Trust",
  "date": "2027-03-18",
  "start": "14:00",
  "end": "16:00",
  "timezone": "Europe/London",
  "resolutions": true,
  "resolutionPrefix": "HHT-27",
  "theme": "boardroom",
  "items": [
    {
      "title": "Approve the 2027-28 budget",
      "owner": "Priya Raman",
      "type": "decide",
      "duration": 30,
      "reads": [{ "title": "Budget paper", "url": "https://example.com/harbourlight/budget-2027-28" }],
      "decision": "The 2027-28 budget is approved.",
      "vote": "For 5, against 0, abstain 1",
      "actions": [{ "task": "Issue the revised budget", "owner": "Priya Raman", "due": "2027-03-26" }]
    }
  ]
}
```

Full files are in the `examples/` folder of the repository.
