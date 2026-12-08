# AnimeLink — List sync (AniList · MAL · Kitsu)

> Architecture doc · Base MK1 · Updated 2026-12-08
> PT-BR version: `SINCRONIZACAO.md`

---

## 1. What it is

AnimeLink reads a user's **public list** on three anime/manga tracking
sites, **compares** the lists showing the differences, and **generates
files** to equalize the lists on the source sites. No backend:
everything runs in the browser.

| Site | Read | Auth | Import |
|---|---|---|---|
| AniList | GraphQL `MediaListCollection(userName)` | none | accepts MAL XML |
| MAL | REST `/v2/users/{user}/animelist` | header `X-MAL-CLIENT-ID` | `import.php` (MAL-format XML) |
| Kitsu | JSON:API `/library-entries?filter[userId]` | none | `settings/imports` (MAL XML) |

**Central finding:** the MAL-export-format XML is accepted by all 3
sites — a single generator can equalize any of them.

---

## 2. Scope

- ✅ Anime **and** manga
- ✅ **Public lists only** (user types the username)
- ✅ **Read-only** + **import file** (user imports manually)
- ❌ Private lists / OAuth (future)
- ❌ Direct API writes / auto sync (future)
- ❌ Backend (future, if needed)

---

## 3. Code structure

```
site/src/sync/
  normalize.js          # common schema + status/score → normalized
  httpRetry.js          # fetchWithRetry: 3 attempts for 5xx/408/429/network
  mapping.js            # cross-site IDs: Kitsu reverse /mappings → bundle
  compare.js            # comparison engine (Stage 4)
  report.js             # non-equalizable items + reason (Stage 6)
  export/
    malXml.js           # MAL-format XML: anime.xml + manga.xml (Stage 5)
    diffCsv.js          # human-readable CSV of the diffs
  providers/
    anilist.js          # Stage 1
    mal.js              # Stage 2
    kitsu.js            # Stage 3
site/src/pages/Sync.jsx # flow screen
site/scripts/test-sync.mjs     # sync smoke test (Node)
site/scripts/test-spreadsheet.mjs  # spreadsheet smoke test (Node)
site/scripts/test-malxml.mjs    # MAL-format XML smoke test (Node)
```

All 3 providers use `fetchWithRetry` (`httpRetry.js`): transient
errors (HTTP 5xx/408/429 and network failure) retry up to 3 times with
backoff before failing; 4xx errors (e.g. MAL's 401) return immediately
for the caller to handle. Any final error shown on screen ends with
"Try again in a few moments."

### How to add a new site (e.g. Anime-Planet)

1. Create `providers/<site>.js` exporting
   `async function fetchList(username, type)` → `[]` of common-schema
   entries (section 4)
2. Register the site in `normalize.js` (name) and `mapping.js`
   (ID key)
3. If the site accepts MAL XML on import: nothing else to do for
   Stage 5 — just add the import link to the UI
4. Add i18n keys to `pt-BR.json`

---

## 4. Common schema (normalized entry)

```js
{
  type: 'anime' | 'manga',
  ids: { anilist: number|null, mal: number|null, kitsu: number|null },
  titles: { romaji, english, native, synonyms: [] },
  status: 'watching' | 'completed' | 'on_hold' | 'dropped'
        | 'planning' | 'rewatching',
  progress: number,            // episodes watched / chapters read
  progressVolumes: number|null,
  score: number|null,          // always 0–10 scale (allows .5)
  repeat: number|null,
  startedAt: {y,m,d}|null,
  finishedAt: {y,m,d}|null,
  notes: string|null,
  format: string|null,         // media type (TV, MOVIE, manga…)
  episodes: number|null,       // total episodes (anime)
  chapters: number|null,       // total chapters (manga)
  volumes: number|null,        // total volumes (manga)
  source: 'anilist'|'mal'|'kitsu'
}
```

---

## 5. Conversion tables (fixed)

### Status → normalized

| Normalized | AniList | MAL | Kitsu |
|---|---|---|---|
| watching | CURRENT | watching | current |
| completed | COMPLETED | completed | completed |
| on_hold | PAUSED | on_hold | on_hold |
| dropped | DROPPED | dropped | dropped |
| planning | PLANNING | plan_to_watch | planned |
| rewatching | REPEATING | *(n/a — completed + repeat)* | reconsuming |

### Score → 0–10

| Source | Conversion |
|---|---|
| AniList | `score / 10` (API returns 0–100) |
| MAL | as-is (0–10) |
| Kitsu | `ratingTwenty / 2` (2–20 → 1–10) |

### Normalized status → MAL word (for XML)

The official MAL export uses **words** in `my_status` (not numbers —
the numeric format makes the importer discard the entries, producing
"Total Entries Added: 0"):

| Normalized | Anime `my_status` | Manga `my_status` |
|---|---|---|
| watching | Watching | Reading |
| completed | Completed | Completed |
| on_hold | On-Hold | On-Hold |
| dropped | Dropped | Dropped |
| planning | Plan to Watch | Plan to Read |
| rewatching | Completed (+ `my_rewatching=1`) | Completed (+ `my_rereading=YES`) |

`series_type` (anime only) gets the type in capital letters (`TV`,
`Movie`, `OVA`…) from the provider's `format` (`AniList format` /
`MAL media_type` / `Kitsu subtype`); empty when unknown.

---

## 6. Cross-site ID mapping

Resolution order for each entry (`mapping.js`):

1. **MAL/AniList → Kitsu**: public API
   `GET https://kitsu.io/api/edge/mappings?filter[external_site]=<site>&filter[external_id]=<id>&include=item`
   - `external_site`: `myanimelist/anime`, `myanimelist/manga`,
     `anilist/anime`, `anilist/manga`
2. **Kitsu → MAL/AniList** (when an ID is still missing): reverse endpoint
   `GET https://kitsu.io/api/edge/{anime|manga}/{kitsuId}/mappings`
   — looks at the media's mappings for `externalSite`
   `myanimelist/<type>` and `anilist/<type>`
3. **Fallback**: static bundle from the `Fribb/anime-lists` repo
   (`anime-list-mini.json` — has `mal_id` / `anilist_id` / `kitsu_id`;
   **anime only**) — downloaded once and cached in memory for the session

> AniList's `idMal` (Stage 1) still comes for free in the query and
> remains the preferred anchor. No shared ID → goes to the Stage 6
> report (`NO_MAPPING`).

### Known bug (fixed on 2026-12-07)

Test 1 (Dec 6) matched **0** items between AniList and Kitsu because of
3 bugs:

1. `providers/kitsu.js` stored the **library-entry id** (e.g.
   `58964480`) in `ids.kitsu` instead of the **media id** (e.g.
   `12268`) — the mappings endpoint answered 404
2. The bundle URL used `anime-list-reduced.json` (**404** — the file
   that actually has the IDs is `anime-list-mini.json`)
3. The reverse Kitsu→MAL lookup queried
   `filter[external_site]=myanimelist` with the Kitsu id (never matches)

Verified with `node scripts/test-sync.mjs` (anime + manga, coverage
≥ 93% and items matching on both sides).

### Known bug 2 — manga with no AniList (fixed on 2026-12-07)

In Test 3, **MAL → AniList coverage for manga was 0%**: the old order
only called the reverse endpoint when the entry **already carried** a
`kitsu_id`, but MAL entries resolved their Kitsu id afterwards (step 1)
and never went back to the reverse lookup — and the bundle is anime-only.
Reordered: resolve MAL/AniList → Kitsu first, then Kitsu → MAL/AniList
to fill in what is missing. Manga MAL → AniList went from **0% to
99.5%** (`node scripts/test-sync.mjs DenkaAkumaPedro DenkaAkumaPedro
DenkaAkumaPedro`).

---

## 7. Comparison (Stage 4)

- Anchor: **MAL ID** when present; else AniList; else Kitsu
- Output categories (exclusive partition per group):
  - `onlyIn: { anilist, mal, kitsu }` — present on only 1 site
  - `statusDiff` / `progressDiff` / `scoreDiff` — values per site
    (an item with diverging fields does **not** count as "in 2 sites")
  - `identical` — present on **every** active site with a non-empty
    list **and** with all fields equal
  - `twoSite` — count per pair (`anilist+mal`, `anilist+kitsu`,
    `mal+kitsu`) of items present on exactly 2 sites **and** with equal
    fields (the diverging ones stay in `diff`)
  - `unmapped` — no shared ID (→ Stage 6)
- `activeCount` = sites with a non-empty list (mirrors `compareLists`)

---

## 8. Import files (Stage 5)

Generated in the **official MAL export format** (XML):

- `animelink-anime.xml` — anime
- `animelink-manga.xml` — manga

Format guarantees (aligned with the official export — see
`mal-standard.md` and section 5): `my_status` as a **word**, dates
`0000-00-00` when unknown, complete official tags (`my_id`,
`my_comments`, `my_times_watched`, `my_rewatching`, `my_discuss`,
`my_sns`, `update_on_import`…), manga with `manga_mangadb_id` /
`manga_title` / `manga_volumes` / `manga_chapters` and `<myinfo>` with
`user_export_type` + `user_total_*`. Entries without a MAL ID are
left out.

Where to import:

| Site | Where |
|---|---|
| MAL | https://myanimelist.net/import.php — **MyAnimeList Import** option (never "AniDB Import") |
| AniList | Settings → Import → MyAnimeList |
| Kitsu | https://kitsu.io/settings/imports |

Bonus for review:

- `animelink-diff.csv` — one row per divergence
  (`type, category, key, mal_id, title, field, anilist, mal, kitsu`);
  empty value columns = site does not diverge on that field
- `animelink-planilha.csv` and `animelink-planilha.xlsx` — **same
  format in both** (the CSV mirrors the XLSX sheets), separator `;` +
  UTF-8 BOM in the CSV (double-click opens in pt-BR Excel):
  1. **Summary** — totals per source (total/anime/manga) + count per
     category (Identical on all sites · In 2 sites · Only in 1 site ·
     Difference (fields) · Unmapped) + non-equalizable block by reason.
     The **"In 2 sites"** and **"Only in 1 site"** metrics are 2 rows
     each (label + site names / counts), with the counts in columns
     **B–D** (always 3 columns; missing value → `0`)
  2. **Anime / Manga** — one row per title with title column, IDs
     (MAL, AniList, Kitsu) and Status/Progress/Score **per site**
     (columns split by blank columns); no Type/Category
  3. **One sheet per category** in order: Identical on all sites ·
     Difference (fields) · In 2 sites · Only in 1 site · Unmapped —
     section divider with background color on top (the CSV uses the
     same section as a row divider). Each section's rows are
     **collapsible** in Excel (outline `level=1` with the summary above
     — the +/- arrow on the left groups/collapses the section under
     its divider)
  4. **One sheet per reason** for non-equalizable items (replaces the
      old aggregated "Not equalizable" sheet)
- XLSX styles: `xlsx-js-style` (SheetJS with style support, official
  npm package — the CDN `xlsx` was removed). Dividers with blue
  background `4472C4` + white bold font, headers with `D9E1F2`
  background, fixed title column width. Loaded on demand (dynamic
  import) so it does not bloat the initial bundle

Any failure while generating/downloading a file is shown on the Export
tab (it used to fail silently).

Import limitations (lead to Stage 6): import **does not remove** extra
entries, may not overwrite scores depending on site options, and only
carries entries that have a MAL ID.

---

## 9. Reasons for non-equalization (Stage 6)

| Code | Reason | Suggested action |
|---|---|---|
| `NO_MAPPING` | no shared ID between sites | manual search on target site |
| `NOT_ON_TARGET` | media does not exist on target site | ignore |
| `STATUS_UNREPRESENTABLE` | status has no equivalent | adjust manually |
| `SCORE_PRECISION` | precision lost in scale conversion | accept or adjust |
| `PRIVATE_HIDDEN` | private/hidden entry not read | make public or ignore |
| `NO_DELETE_VIA_IMPORT` | import only adds/updates | delete manually on site |
| `PROGRESS_CAP` | progress > known episode count | fix manually |

---

## 10. Configuration

| Variable | Where | Required |
|---|---|---|
| `VITE_MAL_CLIENT_ID` | `site/.env` | yes (for Stage 2) |

Register client_id: https://myanimelist.net/apiconfig (free).
The MAL client_id is public information (not a secret).

The **Sync** page teaches it by itself: a red warning when the site was
built without the variable + a collapsible **"How to get the MAL
client_id?"** tutorial with the MAL form walkthrough (App type = `web`,
Homepage = repository, Purpose = `hobbyist`, Non-Commercial → Submit →
Edit → copy Client ID).

Node tests (no browser):

- `node scripts/test-sync.mjs <anilist> <kitsu> [mal]` — loads
  `site/.env` manually (Node does not read it on its own) and validates
  coverage/comparison with up to 3 sites
- `node scripts/test-spreadsheet.mjs` — validates CSV/BOM/columns, the
  XLSX (styles, sheets, outline) and the Summary in columns
- `node scripts/test-malxml.mjs` — validates the generated XML against
  the official MAL export format (word status, `0000-00-00` dates,
  required tags, `<myinfo>`)

### CORS and proxy (MAL)

The MAL API **does not send CORS headers** — the browser blocks direct
frontend requests (`Failed to fetch`). In **development** Vite solves this
with a proxy: the browser calls `localhost:5173/mal-api/...` and the Vite
server forwards to `api.myanimelist.net` (same origin, no CORS).

- `vite.config.js` → `server.proxy['/mal-api']`
- `providers/mal.js` → `API_URL = '/mal-api/v2'` in the browser and
  `https://api.myanimelist.net/v2` outside it (Node/no proxy)

In **production** (published site) the Vite proxy does not exist — a
minimal backend or Cloudflare Worker will be needed to forward MAL
requests. AniList and Kitsu send `Access-Control-Allow-Origin: *` and
work directly from the browser without a proxy.

---

## 11. API references

- AniList: https://docs.anilist.co/guide/graphql/queries/media-list
- MAL: https://myanimelist.net/apiconfig/references/api/v2
- Kitsu: https://kitsu.docs.apiary.io/ · mappings:
  `GET /api/edge/mappings`
- MAL XML format: export at https://myanimelist.net/panel.php?go=export
