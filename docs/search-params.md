# Search Parameters

The **Search Params** tab in the Google Sheet lets you tune which jobs surface in
the app without touching code. Edit the values in column **B**; the next time the
job feed loads, results update to match.

## How it works

```
Search Params tab (you edit column B)
        │
        ▼
GET /api/jobs ── reads Jobs Feed + Search Params ── applySearchParams()
        │
        ▼
Only matching jobs (sorted by match score) reach the UI
```

`/api/jobs` reads both the Jobs Feed and the Search Params tab on every request
and applies your parameters server-side before returning results. Changing a
value in the sheet changes what you see — no redeploy needed.

## Parameters

| Parameter | Value format | Effect |
|---|---|---|
| **Title Keywords (Include)** | comma-separated words | Job title must contain at least one. Blank = any title. |
| **Title Keywords (Exclude)** | comma-separated words | Job is hidden if its title contains any of these. |
| **Category Keywords** | comma-separated words | Job must mention at least one in its title or description. Blank = any. |
| **Locations** | comma-separated places | Job location must contain at least one. Blank = anywhere. |
| **Remote Only** | `TRUE` / `FALSE` | `TRUE` shows only roles whose location mentions "remote". |
| **Minimum Match Score** | number `0`–`5` | Hide jobs scoring below this. |
| **Minimum Salary** | number (e.g. `155000`, `155k`, `$155,000`) | Hide jobs whose listed max salary is below this. Jobs with no salary are kept. |
| **Statuses to Show** | comma-separated statuses | Only show jobs with these statuses. Blank = all. |

Values are parsed leniently: lists ignore surrounding whitespace, booleans accept
`yes`/`no`/`1`/`0`, and salaries tolerate `$`, commas, and a `k` suffix. An
unparseable value falls back to its default rather than breaking the feed.

## Seeding the tab

New spreadsheets created via `createSpreadsheet()` get the **Search Params** tab
pre-filled with sensible defaults. For an existing spreadsheet that predates this
feature, seed it once:

```
POST /api/search-params
```

This writes the header and default rows. `GET /api/search-params` returns the
parameters currently in effect.

## Code map

- `lib/config.ts` — `SEARCH_PARAM_KEYS`, `SEARCH_PARAMS_HEADERS`, `DEFAULT_SEARCH_PARAMS`
- `lib/types.ts` — `SearchParams` interface
- `lib/search-params.ts` — pure parse / serialize / filter logic (unit-tested)
- `lib/google-sheets.ts` — `getSearchParams()`, `seedSearchParams()`, `populateSearchParams()`
- `app/api/jobs/route.ts` — applies the parameters to the feed
- `app/api/search-params/route.ts` — read (`GET`) / seed (`POST`)
