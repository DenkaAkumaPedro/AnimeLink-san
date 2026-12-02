# PROJECT PLAN

> Updated: 2026-12-02
> Rules: see `REGRAS.md` · Current state: see `ESTADO.md`

---

## Current stage — Beta MK0: Preparation

- [x] AL-chan fork created (base v2.1.3)
- [x] README translated to PT-BR
- [x] `preparação.txt` — environment setup guide
- [x] `REGRAS.md` / `ESTADO.md` / `PLANO.md` created (PT-BR + EN)
- [x] Project moved to `versionamentos\Beta MK0\`
- [ ] Install JDK 17 (guide: `versionamentos\Beta MK0\preparação.txt`)
- [ ] Install Android Studio + SDK 35
- [ ] Create `local.properties` (Android SDK path)
- [ ] Create `apikey.properties` (`YOUTUBE_API_KEY`, `SPOTIFY_API_KEY` —
      placeholders work for debug)
- [ ] First `gradlew.bat assembleDebug` working
- [ ] **Freeze Beta MK0**: `ESTADO.md`/`PLANO.md` updated → tag `mk0-beta`
      → copy to `versionamentos\Base MK1\`

---

## Next stage — Base MK1: First modifications and bug fixes

- [ ] PT-BR translation of the app — create
      `app/src/main/res/values-pt/` and translate `strings.xml` (572 lines)
- [ ] Verify/adjust date and number formatting for PT-BR
- [ ] Bug fixes found during testing
- [ ] Manual testing of the app on device/emulator
- [ ] **Freeze Base MK1**: tag `mk1-base` → copy to
      `versionamentos\Modelo MK2\`

---

## Following stage — Modelo MK2: Expansion

- [ ] MyAnimeList synchronization
- [ ] Kitsu synchronization
- [ ] (items to be defined)

---

## Future stages — MK3+

- [ ] To be defined when the previous ones are frozen

---

## Notes

- Each stage lives in `versionamentos\<MK name>\` — see section 8 of
  `REGRAS.md`
- When freezing: update `ESTADO.md` + `PLANO.md`, git tag, copy to the next
  MK (including `apikey.properties` and `local.properties`)
- Original project backlog (not the fork): `docs/plan.html`
