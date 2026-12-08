# PROJECT STATE

> Updated: 2026-12-08
> Active MK: **Base MK1** (list sync + Android environment)
> Beta MK0: **FROZEN** (tag `mk0-beta`, read-only)

---

## What this project is

A fork of [AL-chan](https://github.com/zend10/AL-chan) (unofficial Android
AniList client), created to test and develop new features:

1. **PT-BR translation** — Portuguese language support in the app
2. **MAL/Kitsu sync** — integration with MyAnimeList and Kitsu to sync lists

- Fork repo: `github.com/DenkaAkumaPedro/AnimeLink-san`
- Upstream: `github.com/zend10/AL-chan` (base: v2.1.3, commit
  `3724c006`, 2026-03-31)

---

## What has been done

| When | What |
|---|---|
| 2026-08-16 | README translated to PT-BR + "About this Fork" section |
| 2026-08-16 | `preparação.txt` — environment setup guide |
| 2026-12-02 | `REGRAS.md` rewritten for this project (+ `REGRAS.EN.md`) |
| 2026-12-02 | `ESTADO.md` / `PLANO.md` created (+ EN versions) |
| 2026-12-02 | Project moved to `versionamentos\Beta MK0\` |
| 2026-12-02 | `readmeOriginal.md` renamed to `README.EN.md` |
| 2026-12-06 | Plan reoriented — Beta MK0 is now Translation + Site |
| 2026-12-06 | PT-BR translation complete — `values-pt/strings.xml` 539/539 (8 batches) |
| 2026-12-06 | Vite+React site created — Home, Search, Detail, light/dark theme |
| 2026-12-06 | Beta MK0 frozen (tag `mk0-beta`) + Base MK1 created |
| 2026-12-06 | AniList/MAL/Kitsu sync plan defined (6 stages) |
| 2026-12-06 | Sync implemented — stages 0–6 + Sync screen, build OK |
| 2026-12-06 | Test B (AniList+Kitsu) run by the user |
| 2026-12-06 | MAL CORS fix: Vite proxy `/mal-api` + error naming the site (commit `d504d7e9`) |
| 2026-12-07 | ID mapping fix — 3 bugs: Kitsu provider stored the library-entry id instead of the media id, bundle 404 (`anime-list-reduced.json` does not exist) and reverse Kitsu→MAL lookup wrong |
| 2026-12-07 | Sync smoke test — `site/scripts/test-sync.mjs` (Node): anime and manga matching, ID coverage ≥ 93% |
| 2026-12-07 | User Test 2 (AniList + Kitsu) — **valid**: 129/144 identical, diffs matching — artifacts in `Base MK1\Testes\Teste 2\` |
| 2026-12-07 | **MAL working** — `site/.env` with `VITE_MAL_CLIENT_ID`, `mal.js` runs in Node (direct URL + env), MAL phase in the test: anime MAL→AniList 99.4% · manga 99.5% |
| 2026-12-07 | Manga MAL→AniList fix (0% → 99.5%) — `resolveIds` order reordered (Kitsu reverse lookup after the Kitsu id is resolved) |
| 2026-12-07 | client_id tutorial **inside the site** — collapsible on the Sync screen + warning when `VITE_MAL_CLIENT_ID` is missing |
| 2026-12-07 | Review spreadsheet — `animelink-planilha.csv` (BOM + `;`, summary on top) and `.xlsx` (Summary/Anime/Manga/Not equalizable sheets) via SheetJS + `scripts/test-spreadsheet.mjs` test |
| 2026-12-07 | `diff.csv` fix (empty value columns) + visible error on all downloads (they used to fail silently) |
| 2026-12-07 | **User Test 3 (3 sites)** executed — artifacts in `Base MK1\Testes\Teste 3\` (AniList 2166 · MAL 1202 · Kitsu 1413; identical anime 304 · manga 34) |
| 2026-12-08 | **Spreadsheet reformulated** — layout with blank columns between groups (Title, IDs, Status/Progress/Score per site), no Type/Category; one sheet per category ("Difference wins") + one sheet per reason; styles (blue divider, light header, fixed title width); CSV mirrors the XLSX; new **"In 2 sites"** metric on the screen and file summaries; `xlsx-js-style` (npm, dynamic import) replaced the CDN SheetJS; `scripts/test-spreadsheet.mjs` rewritten (31 checks OK) |
| 2026-12-08 | **Batch 2 (Dec 8)** — automatic retry (3 attempts, backoff) on all 3 providers via new `httpRetry.js` + "Try again in a few moments." on any sync error; **spreadsheet Summary in columns** ("In 2 sites"/"Only in 1 site" = 2 rows, counts in B–D always with `?? 0`); **collapsible XLSX sheets** (`outlineLevel=1` + summary above); **MAL XML fixed to the official export format** — `my_status` as a word (not a number), dates `0000-00-00`, tags `manga_mangadb_id`/`manga_title`, official `<myinfo>`, missing tags (`my_id`, `my_comments`, `my_times_watched`, `my_rewatching`…), `series_type`/`series_episodes` filled when known (all 3 providers now fetch `format`/totals) — likely cause of the import "Total Entries Added: 0"; tests: `test-spreadsheet.mjs` 33 OK, new `scripts/test-malxml.mjs` 30 OK, `test-sync.mjs` OK, build OK |

---

## What has NOT been done

- **New spreadsheet and new XML not yet reviewed in the browser**: the
  Dec 8 batch passed all automated tests and the build — still need to
  download `.csv`/`.xlsx` and `.xml` on the Export tab and open them
  (see Test 5)
- **MAL import not yet re-run by the user** with the corrected XML (the
  "Total Entries Added: 0" came from the old format)
- No Kotlin/XML code modifications relative to upstream
  (only the new `values-pt/`)

---

## Android environment — NOT prepared (deferred to Base MK1)

| Item | Status |
|---|---|
| JDK 17 | ❌ not installed (`java` does not exist, `JAVA_HOME` empty) |
| Android Studio / SDK 35 | ❌ not installed |
| `local.properties` | ❌ not created (required for the build) |
| `apikey.properties` | ❌ not created (`app/build.gradle` fails without it) |
| First `assembleDebug` | ❌ never run |

Setup guide: `versionamentos\Beta MK0\preparação.txt`
(This stage moved to Base MK1 — see `PLANO.md`)

---

## Immediate pending items (Base MK1)

### Sync — Test 5 (next step)

**Where we left off:** On Dec 8 batch 2 was done — retry on all 3 sites
+ "Try again in a few moments." notice, Summary in columns,
collapsible XLSX sheets and **XML in the official MAL format** (the fix
for "Total Entries Added: 0"). Everything passed the automated tests
(`test-spreadsheet` 33 OK · `test-malxml` 30 OK · `test-sync` OK) and
the build. The manual test (Test 5) is still pending:

1. Restart `npm run dev` (Vite only reads `.env` on startup — the
   `site/.env` already exists with `VITE_MAL_CLIENT_ID`)
2. Run the sync with all 3 sites (`DenkaAkumaPedro` on all three)
3. Export tab: download `animelink-planilha.csv` and `.xlsx` — check in
   Excel the **Summary in columns** ("In 2 sites" and "Only in 1 site"
   with counts in B–D) and the **collapsible sheets** (+/− arrow on the
   left)
4. Download `animelink-anime.xml` and `animelink-manga.xml` → import
   into MAL (https://myanimelist.net/import.php) with the
   **MyAnimeList Import** option (never "AniDB Import") — expected
   "Total Entries Added" **> 0** (the 0 value came from the old format)
5. Check on the MAL list whether the entry count changed
6. Check on the Sync screen that errors end with "… Try again in a few
   moments."
7. Fix any bugs found and check the items off in `PLANO.md`

### Android environment (deferred)

1. Install JDK 17 + Android Studio/SDK 35
   (guide: `versionamentos\Beta MK0\preparação.txt`)
2. Create `local.properties` and `apikey.properties`
3. First `gradlew.bat assembleDebug`

Spot-checking the translation can be done via tag `mk0-beta`.
