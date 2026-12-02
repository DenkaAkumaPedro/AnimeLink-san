# PROJECT STATE

> Updated: 2026-12-02
> Active MK: **Beta MK0** (preparation)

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

---

## What has NOT been done (no fork code written)

- **PT-BR translation**: there is no `values-pt/` folder in
  `app/src/main/res/` — no translated strings
- **MAL/Kitsu sync**: no myanimelist/kitsu references in the code
- No code modifications relative to the upstream

---

## Build environment — NOT prepared

| Item | Status |
|---|---|
| JDK 17 | ❌ not installed (`java` does not exist, `JAVA_HOME` empty) |
| Android Studio / SDK 35 | ❌ not installed |
| `local.properties` | ❌ not created (required for the build) |
| `apikey.properties` | ❌ not created (`app/build.gradle` fails without it) |
| First `assembleDebug` | ❌ never run |

Setup guide: `versionamentos\Beta MK0\preparação.txt`

---

## Immediate pending items

1. Install JDK 17 + Android Studio/SDK 35 (see `preparação.txt`)
2. Create `local.properties` and `apikey.properties`
3. Run the first `gradlew.bat assembleDebug`
4. Freeze Beta MK0 (tag `mk0-beta`) — see `PLANO.md`
