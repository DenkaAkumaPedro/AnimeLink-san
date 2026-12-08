# PROJECT STATE

> Updated: 2026-12-07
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

---

## What has NOT been done

- **Browser test with all 3 sites**: code and `.env` ready + Node
  validation OK — still need to run it in the browser (restart
  `npm run dev` so Vite reads the `.env`) and review the spreadsheets/diff
- **Test 1 (Dec 6) is invalid**: it matched 0 items due to 3 mapping
  bugs (fixed on Dec 7) — **Test 2** (Dec 7) redoes the same scenario
  successfully (AniList + Kitsu); the MAL scenario is still pending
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

### Sync (code ready — browser test with 3 sites pending)

**Where we left off:** Test 2 (Dec 7, AniList + Kitsu) validated the
mapping fix in the browser; MAL was validated in Node the same day
(`node site/scripts/test-sync.mjs DenkaAkumaPedro DenkaAkumaPedro
DenkaAkumaPedro` — all checks OK). Still missing the **browser test
with all 3 sites** + spreadsheet review.

1. Restart `npm run dev` (Vite only reads `.env` on startup — the
   `site/.env` already exists with `VITE_MAL_CLIENT_ID`)
2. **Test with all 3 sites checked** in the browser — username
   `DenkaAkumaPedro` on all three — save artifacts to
   `Base MK1\Testes\Teste 3\`
3. On the Export tab: download `diff.csv`, `animelink-planilha.csv`
   (open in Excel) and `.xlsx` (open the 4 sheets) and review the values
4. Fix any bugs found during testing
5. Check the real-test box in `PLANO.md`

### Android environment (deferred)

1. Install JDK 17 + Android Studio/SDK 35
   (guide: `versionamentos\Beta MK0\preparação.txt`)
2. Create `local.properties` and `apikey.properties`
3. First `gradlew.bat assembleDebug`

Spot-checking the translation can be done via tag `mk0-beta`.
