# PROJECT STATE

> Updated: 2026-12-06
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

---

## What has NOT been done

- **AniList/MAL/Kitsu sync**: code ready (stages 0–6 + CORS fix),
  but **the 3-site test is still pending** (user must create `.env`
  with `VITE_MAL_CLIENT_ID` and restart the dev server)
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

### Sync (code ready — 3-site test pending)

**Where we left off:** test B (AniList+Kitsu) passed; MAL CORS fix
committed (`d504d7e9`). Still need to validate all 3 sites together.

1. User creates `site/.env` with `VITE_MAL_CLIENT_ID`
   (guide: `site/.env.example` · register: myanimelist.net/apiconfig)
2. Restart `npm run dev` (Vite only reads `.env` on startup)
3. Test with all 3 sites checked + real public usernames
4. Fix any bugs found during testing
5. Check the real-test box in `PLANO.md`
6. (Optional) decide whether `Base MK1\Testes\` goes into git

### Android environment (deferred)

1. Install JDK 17 + Android Studio/SDK 35
   (guide: `versionamentos\Beta MK0\preparação.txt`)
2. Create `local.properties` and `apikey.properties`
3. First `gradlew.bat assembleDebug`

Spot-checking the translation can be done via tag `mk0-beta`.
