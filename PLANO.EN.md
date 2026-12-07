# PROJECT PLAN

> Updated: 2026-12-07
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
- [ ] Redo Test 1 (AniList + Kitsu) in the browser — the Dec 6 one was
      invalid (0 items matched)
- [ ] Test with all 3 real sites — requires `site/.env` with
      `VITE_MAL_CLIENT_ID` + restarting `npm run dev`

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
