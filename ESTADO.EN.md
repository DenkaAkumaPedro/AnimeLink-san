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

---

## What has NOT been done

- **AniList/MAL/Kitsu sync**: stages 1–6 not implemented yet
  (plan approved, docs in `site/docs/SINCRONIZACAO.EN.md`)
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

### Sync (in progress — priority)

1. Stage 0: sync docs (PLANO/ESTADO + `SINCRONIZACAO.EN.md`)
2. Stages 1–3: AniList, MAL, Kitsu providers
3. Stage 4: comparison + ID mapping
4. Stage 5: import XML (MAL format)
5. Stage 6: non-equalizable report
6. Sync screen + i18n + build

### Android environment (deferred)

1. Install JDK 17 + Android Studio/SDK 35
   (guide: `versionamentos\Beta MK0\preparação.txt`)
2. Create `local.properties` and `apikey.properties`
3. First `gradlew.bat assembleDebug`

Spot-checking the translation can be done via tag `mk0-beta`.
