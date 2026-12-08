# PROJECT PLAN

> Updated: 2026-12-08
> Rules: see `REGRAS.md` · Current state: see `ESTADO.md`

---

## 🟢 Beta MK0 — Translation + Site (FROZEN 2026-12-06, tag `mk0-beta`)

- [x] AL-chan fork created (base v2.1.3)
- [x] README translated to PT-BR
- [x] `preparação.txt` — environment setup guide
- [x] `REGRAS.md` / `ESTADO.md` / `PLANO.md` created (PT-BR + EN)
- [x] Project moved to `versionamentos\Beta MK0\`
- [x] PT-BR translation of the app — `values-pt/strings.xml` complete
      (539/539 strings, 7 plurals, 8 batches done)
- [x] Vite+React site scaffold in `versionamentos\Beta MK0\site\`
      (`npm run build` OK)
- [x] Home screen — trending/seasonal (public AniList API)
- [x] Search screen
- [x] Detail screen (anime/manga)
- [x] Light/dark theme
- [x] Site i18n — all keys used by the site present in
      `i18n/pt-BR.json` (verified automatically)
- [x] Overall translation review by the user — deferred (automatic
      validation OK; fixes can be made referencing the tag)
- [x] **Freeze Beta MK0**: `ESTADO.md`/`PLANO.md` updated → tag
      `mk0-beta` → copied to `versionamentos\Base MK1\` (no
      `apikey.properties`/`local.properties` — they don't exist yet)

---

## 🔵 Base MK1 — List sync + Android environment (active)

### 🟡 AniList/MAL/Kitsu sync (in progress)

> Architecture doc: `versionamentos\Base MK1\site\docs\SINCRONIZACAO.EN.md`
> Scope: anime + manga · public lists only (username) · no backend
> Code: `versionamentos\Base MK1\site\src\sync\`

- [x] **Stage 0** — Docs: PLANO/ESTADO + sync architecture (PT+EN)
- [x] **Stage 1** — Export AniList list (public GraphQL,
      `MediaListCollection`) → common schema
- [x] **Stage 2** — Export MAL list (REST + `X-MAL-CLIENT-ID`,
      public lists)
- [x] **Stage 3** — Export Kitsu list (public JSON:API,
      `library-entries`)
- [x] **Stage 4** — Comparison engine + ID mapping
      (`idMal` → Kitsu reverse `/mappings` → `anime-list-mini` bundle)
- [x] **Stage 5** — MAL-format XML files
      (`animelink-anime.xml` / `animelink-manga.xml`) to import into
      MAL, AniList and Kitsu + `diff.csv`
- [x] **Stage 6** — Report of non-equalizable items with reason
      (`NO_MAPPING`, `NOT_ON_TARGET`, `STATUS_UNREPRESENTABLE`, …)
- [x] Sync screen in the UI + PT-BR i18n + `npm run build` OK
- [x] User test B — AniList + Kitsu (ran, but the result was invalid:
      0 items matched — see mapping fix below)
- [x] MAL CORS fix — Vite proxy `/mal-api` + error naming the site
      (commit `d504d7e9`; doc: `SINCRONIZACAO.md` section 10)
- [x] ID mapping fix — 3 bugs: Kitsu provider stored the library-entry
      id, bundle 404 and reverse Kitsu→MAL lookup wrong + smoke test
      `site/scripts/test-sync.mjs` (anime and manga OK, coverage ≥ 93%)
- [x] User Test 2 (Dec 7) — **valid** (AniList + Kitsu): 129/144
      identical, diffs matching — artifacts in `Testes/Teste 2\`
      (redoes what Test 1 could not)
- [x] MAL working — `site/.env` created with `VITE_MAL_CLIENT_ID`,
      `mal.js` runs in Node (direct URL + env fallback) and the smoke
      test gained a MAL phase: `node scripts/test-sync.mjs
      DenkaAkumaPedro DenkaAkumaPedro DenkaAkumaPedro` — all checks OK
      (anime MAL→AniList 99.4% · manga 99.5%)
- [x] Manga MAL→AniList fix (0% → 99.5%) — `resolveIds` order
      reordered + `test-sync.mjs` reads `.env` on its own
- [x] client_id tutorial on the site — collapsible "How to get the MAL
      client_id?" on the Sync screen + warning when the build lacks
      `VITE_MAL_CLIENT_ID`
- [x] Review spreadsheet — CSV (BOM + `;`, summary on top + one row per
      title with all 3 sites side by side) and XLSX (Summary/Anime/
      Manga/Not equalizable sheets) + `scripts/test-spreadsheet.mjs`
      test
- [x] `diff.csv` fix (empty value columns on divergences) + visible
      error on all downloads
- [x] **Browser test with all 3 sites** (Dec 7, user) — artifacts in
      `Testes/Teste 3\` (AniList 2166 · MAL 1202 · Kitsu 1413)
- [x] **Spreadsheet reformulated** (Dec 8) — layout with blank columns
      between groups (Title, IDs, Status/Progress/Score per site), no
      Type/Category; one sheet per category with the "Difference wins"
      rule + one sheet per reason; styles (blue divider `4472C4`, light
      header `D9E1F2`, fixed title width); CSV mirrors the XLSX; "In 2
      sites" metric on the screen and file summaries; `xlsx-js-style`
      (npm, dynamic import) replacing the CDN SheetJS;
      `test-spreadsheet.mjs` rewritten (31 checks OK)
- [x] **Retry + error notice** (Dec 8) — `httpRetry.js` (3 attempts
      with backoff for 5xx/408/429/network failure) on all 3 providers
      + "Try again in a few moments." (`syncTryAgain`) at the end of
      any sync error
- [x] **Summary in columns** (Dec 8) — "In 2 sites" and "Only in 1
      site" became 2 rows (header + counts) in columns B–D, always 3
      columns with `?? 0`
- [x] **Collapsible XLSX sheets** (Dec 8) — `outlineLevel=1` on each
      section's rows + summary above (`summaryBelow=0`) on all section
      sheets
- [x] **MAL XML in the official format** (Dec 8) — `my_status` as a
      word (not a number), dates `0000-00-00`, tags
      `manga_mangadb_id`/`manga_title`, official `<myinfo>`, missing
      tags (`my_id`, `my_comments`, `my_times_watched`,
      `my_rewatching`…), `series_type`/`series_episodes` filled when
      known (providers now fetch `format`/totals); likely cause of the
      import "Total Entries Added: 0" + new
      `scripts/test-malxml.mjs` (30 checks OK)
- [ ] **User Test 5** (3 sites) — check the new spreadsheet in Excel
      (Summary in columns + collapsible sheets) and import the XML into
      MAL with the **MyAnimeList Import** option validating "Total
      Entries Added" > 0 (step-by-step in `ESTADO.md`)

### ⚪ Android environment (deferred)

- Install JDK 17 + Android Studio/SDK 35
      (guide: `versionamentos\Beta MK0\preparação.txt`)
- Create `local.properties` (Android SDK path)
- Create `apikey.properties` (`YOUTUBE_API_KEY`, `SPOTIFY_API_KEY` —
      placeholders work for debug)
- First `gradlew.bat assembleDebug` (with `values-pt/` already in place)
- Manual testing on device/emulator + bug fixes
- **Freeze Base MK1**: tag `mk1-base` → copy to
      `versionamentos\Modelo MK2\`

---

## ⚪ Modelo MK2 — Expansion

- [ ] Automatic sync (API writes, no manual file)
- [ ] Private lists via OAuth
- [ ] New sites (Anime-Planet, Shikimori…)
- [ ] (items to be defined)

---

## ⚪ Future stages — MK3+

- [ ] To be defined when the previous ones are frozen

---

## Notes

- Each stage lives in `versionamentos\<MK name>\` — see section 8 of
  `REGRAS.md`
- When freezing: update `ESTADO.md` + `PLANO.md`, git tag, copy to the next
  MK (including `apikey.properties` and `local.properties`)
- Original project backlog (not the fork):
  `versionamentos\Beta MK0\docs\plan.html`
