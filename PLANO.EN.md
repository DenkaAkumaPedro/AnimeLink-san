# PROJECT PLAN

> Updated: 2026-12-06
> Rules: see `REGRAS.md` · Current state: see `ESTADO.md`

---

## 🟡 Beta MK0 — Translation + Site (current)

- [x] AL-chan fork created (base v2.1.3)
- [x] README translated to PT-BR
- [x] `preparação.txt` — environment setup guide
- [x] `REGRAS.md` / `ESTADO.md` / `PLANO.md` created (PT-BR + EN)
- [x] Project moved to `versionamentos\Beta MK0\`
- [ ] PT-BR translation of the app — create
      `versionamentos\Beta MK0\app\src\main\res\values-pt\strings.xml`
      in 8 batches (fixed glossary, Batch 1 pilot with user review)
- [ ] Vite+React site scaffold in `versionamentos\Beta MK0\site\`
- [ ] Site PT-BR i18n (mirror of the translated strings)
- [ ] Home screen — trending/seasonal (public AniList API)
- [ ] Search screen
- [ ] Detail screen (anime/manga)
- [ ] Light/dark theme
- [ ] **Freeze Beta MK0**: `ESTADO.md`/`PLANO.md` updated → tag
      `mk0-beta` → copy to `versionamentos\Base MK1\` (including
      `apikey.properties` and `local.properties` when they exist)

---

## ⚪ Base MK1 — Android environment + APK (deferred)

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

- [ ] MyAnimeList synchronization
- [ ] Kitsu synchronization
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
