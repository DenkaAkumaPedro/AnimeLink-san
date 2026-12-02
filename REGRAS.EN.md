# OPERATION RULES

Rules that apply to **every** interaction in this project.
These rules take precedence over habit, urgency, and assumptions.

---

## 1. ALWAYS check the files before making any decision

This is the most important rule. It comes **before** any other.

### Before deciding what to do

1. **Read the file.** You must read the current content with the reading tool
   before editing. Never edit blindly.
2. **List the directory.** Before creating a file, check whether it already
   exists and whether the path is the intended destination.
3. **Read the neighbors.** Before creating a new file, read similar existing
   files and follow their style — names, structure, conventions, comment
   language.
4. **Never overwrite without reading.** If the existing content has not been
   read, it cannot be replaced.
5. **Do not invent what exists.** If you are not sure what is in the file, the
   correct behavior is to read — not to assume. If reading is still impossible
   (blocked, corrupted, no permission), say so instead of guessing.
6. **If the file does not exist**, confirm that the path is really the right
   target before creating it. Do not assume the directory exists.

### Why

An unread file may:
- have a configuration that already solves the problem
- have a restriction that breaks the plan
- have a style that, if ignored, generates code inconsistent with the rest

Assuming causes rework. Reading does not.

---

## 2. Write scope — absolute and unique path

**You may only create, edit, rename, or delete files inside this folder:**

```
D:\Arquivos Pessoais\Arquivos de Denka Akuma HD\Meus Projetos\VSCode\AnimeLink-san
```

Everything **outside** that path is **out of scope**. No implicit exception,
no "just this once".

### Reading outside the folder

Reading outside the scope is allowed in only two cases:

- **Online research** — documentation, tutorials, pages relevant to what is
  being done.
- **Forks and repositories cited in project files** — for example, the
  upstream `zend10/AL-chan` cited in the README, or other forks referenced
  in the project docs.

The idea of this rule is **to avoid reading files that are not necessary for
the project and wasting data for no reason**. Outside these cases, do not read
outside the folder.

### What this explicitly blocks

Writing outside the folder is forbidden under any circumstances — including
neighbor folders under `Meus Projetos`, the `VSCode` folder, and anywhere else
on disk.

---

## 3. Allowed inside the project folder

- Read, create, edit, rename, and list files anywhere in the project
  (root, `versionamentos\`, code, docs)
- Build the project (output goes to the `build\` folders of the tree itself)
- Run tests and scripts that live inside the folder
- Install dependencies the project uses (via Gradle, resolved inside the
  project)

---

## 4. Forbidden

### Outside the folder
- Create, edit, rename, or delete files anywhere else on disk
- Modify any folder above the project folder

### On the system
- Install global packages (`npm install -g`, `pip install`, `dotnet tool
  install`)
- Change `PATH`, environment variables, the Windows registry
- Install, uninstall, or update system software

### Git
- `git commit` and `git push` **are automatically authorized**: whenever
  there are changes in this project folder, commit and push to GitHub
  (explicit request from the user, valid until they say otherwise)
- Repository: `github.com/DenkaAkumaPedro/AnimeLink-san` — it is the only
  write allowed outside the project folder
- `git tag` — at each freeze of an MK folder (see section 8)
- Forbidden: `git push --force`, rewriting history (`rebase`, amending a
  published `commit`), touching branches, pushing to the `upstream`
  (`github.com/zend10/AL-chan`)

### Security and secrets
- **Never** write the `apikey.properties` keys (`YOUTUBE_API_KEY`,
  `SPOTIFY_API_KEY`) into any versionable file — not in code, not in `.md`,
  not in config. They live only in `apikey.properties` (which is in
  `.gitignore`)
- Never commit `local.properties`, `apikey.properties`, `*.jks`,
  `*.keystore`, `google-services.json`
- Never remove `.gitignore` rules that protect those files
- Never return, log, or display a user's key in terminal output

### Frozen MK folders
- **Never edit anything inside an MK folder that has been frozen.** All
  changes happen only in the active MK (see section 8)

### Project code
- Do not add a dependency, framework, or library the project does not use
  without the user asking
- Do not implement backlog items from `PLANO.md` without the user asking

---

## 5. When stuck in a deadlock

If the solution requires going out of scope:

1. **Stop.**
2. **Ask the user**, saying what is needed, why, and what breaks if it is not
   done.
3. **Wait for an answer.**

What is **not** acceptable: improvising a workaround, using an absolute path
"just to be safe", writing to a neighboring folder, or creating a script that
bypasses the restriction.

---

## 6. How to work on this project

- At the start of a session, read `ESTADO.md` along with `PLANO.md` and
  `REGRAS.md`
- Write in **Portuguese**, without exaggeration
- Follow the style and conventions that already exist in the files
- Do not add code comments unless the user asks
- Prefer the smallest change that solves the request
- When finished, run whatever check exists (build, tests) and state the
  result — if the environment cannot run it, say so instead of assuming it
  passed
- If something is uncertain, say it is uncertain — do not assume it passed
- Keep `PLANO.md` updated when the scope changes

---

## 7. Documentation in both languages

Every important project document exists **in PT-BR and in English**:

- It does not matter which one is the main and which is the copy — **the
  important thing is to have both**. There is no hierarchy between languages.
- Naming convention: `<name>.md` (one language) + `<name>.EN.md` (the other).
  Either of the two may be the unsuffixed `.md`.
- Current examples: `README.md` (PT-BR) + `README.EN.md` (EN),
  `REGRAS.md` + `REGRAS.EN.md`, `ESTADO.md` + `ESTADO.EN.md`,
  `PLANO.md` + `PLANO.EN.md`
- When a document changes, **the pair is updated in the same session** —
  never leave one language out of date relative to the other

---

## 8. MK system — project version per stage

The project is divided into **MK stages**, each living in its own folder
inside `versionamentos\`:

```
versionamentos\
├── Beta MK0\      ← preparation stage (current)
├── Base MK1\      ← next stages...
└── Modelo MK2\
```

### Where the project lives

- The **live project** (code, build, app docs) lives **inside the active MK**
  and is versioned by git normally
- The **governance docs** (`REGRAS.md`, `ESTADO.md`, `PLANO.md`, `README.md`,
  `LICENSE`) stay at the **repo root** — they apply to all stages
- Old MK folders remain in the repo as a **frozen reference**

### Rules for the active MK

- All changes happen in the active MK (the most recent one)
- Unversioned local files (`apikey.properties`, `local.properties`) live
  inside the active MK

### At the end of each stage (freezing)

1. Have `ESTADO.md` and `PLANO.md` updated
2. Create the git tag pointing to the exact commit (e.g. `mk0-beta`,
   `mk1-base`, `mk2-modelo`)
3. Declare the MK **frozen** — from then on, read-only (rule 4)
4. Copy the active MK to the new MK of the next stage, **including the
   gitignored files** (`apikey.properties`, `local.properties`) — after all,
   the project lives in the new folder from that point on
5. Start working in the new MK

### Why

- Each stage stays frozen for lookup without depending on git
- The git tag records the exact point in history
- Disk: ~22 MB per MK. On GitHub it barely counts (git deduplicates identical
  files)

---

## 9. Summary in one line

> Read before deciding. Write only inside the project folder. Docs in both
> languages. Work only in the active MK. When in doubt, ask.
