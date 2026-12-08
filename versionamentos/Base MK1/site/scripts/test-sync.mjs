// Smoke test da camada de sincronização (sem navegador).
// Uso:
//   node scripts/test-sync.mjs [anilistUser] [kitsuUser] [malUser]
// Sem argumentos, descobre um par de usuários públicos automaticamente.
import { readFileSync } from 'node:fs'
import * as anilist from '../src/sync/providers/anilist.js'
import * as mal from '../src/sync/providers/mal.js'
import * as kitsu from '../src/sync/providers/kitsu.js'
import { resolveIdsBatch } from '../src/sync/mapping.js'
import { compareLists } from '../src/sync/compare.js'

// Node não lê .env sozinho — carrega site/.env para o client_id do MAL.
try {
  const envTxt = readFileSync(new URL('../.env', import.meta.url), 'utf8')
  for (const line of envTxt.split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Za-z0-9_]+)\s*=\s*(.*)\s*$/)
    if (m && !process.env[m[1]]) process.env[m[1]] = m[2]
  }
} catch {
  // sem .env: fase MAL falhará com mensagem clara
}

const CAP = 500
const failures = []

function check(label, ok, detail) {
  console.log(`${ok ? 'OK  ' : 'FAIL'} ${label}${detail ? ` — ${detail}` : ''}`)
  if (!ok) failures.push(label)
}

function pct(part, whole) {
  return whole === 0 ? '0%' : `${((part / whole) * 100).toFixed(1)}%`
}

async function anilistActivityNames() {
  const res = await fetch('https://graphql.anilist.co', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({
      query: `query {
        Page(page: 1, perPage: 30) {
          activities(sort: ID_DESC) {
            ... on ListActivity { user { name } }
          }
        }
      }`,
    }),
  })
  const json = await res.json()
  const names = []
  for (const a of json?.data?.Page?.activities || []) {
    if (a?.user?.name) names.push(a.user.name)
  }
  return [...new Set(names)]
}

async function findKitsuUser(name) {
  const url = `https://kitsu.io/api/edge/users?filter[name]=${encodeURIComponent(name)}`
  const res = await fetch(url, { headers: { Accept: 'application/vnd.api+json' } })
  if (!res.ok) return null
  const json = await res.json()
  return json?.data?.[0] || null
}

async function pickUsers() {
  const [argA, argK] = process.argv.slice(2)
  if (argA && argK) return { alUser: argA, kitsuUser: argK }

  const names = await anilistActivityNames()
  console.log(`AniList: ${names.length} candidatos de atividade recente`)
  for (const name of names) {
    const u = await findKitsuUser(name)
    if (!u) continue
    const anime = await kitsu.fetchList(name, 'anime')
    const manga = await kitsu.fetchList(name, 'manga')
    console.log(
      `  "${name}" existe nos dois sites — Kitsu: ${anime.length} anime · ${manga.length} mangá`
    )
    if (anime.length >= 80 && manga.length >= 20) {
      console.log(`Par aceito: "${name}"`)
      return { alUser: name, kitsuUser: name }
    }
  }
  console.log('Nenhum par com anime E mangá — tentando só anime...')
  for (const name of names) {
    const u = await findKitsuUser(name)
    if (!u) continue
    const anime = await kitsu.fetchList(name, 'anime')
    if (anime.length >= 80) {
      console.log(`Par aceito (só anime): "${name}"`)
      return { alUser: name, kitsuUser: name }
    }
  }
  throw new Error(
    'Nenhum par com lista razoável. Rode: node scripts/test-sync.mjs <anilistUser> <kitsuUser>'
  )
}

async function resolve(label, entries) {
  const t = Date.now()
  const out = await resolveIdsBatch(entries, (i, n) =>
    process.stdout.write(`\r${label} mapping ${i}/${n}   `)
  )
  console.log(`\r${label} mapping ${entries.length}/${entries.length}   — ${Date.now() - t}ms`)
  return out
}

async function runPhase(label, users, type) {
  const { alUser, kitsuUser, malUser } = users
  console.log(`\n===== ${label.toUpperCase()} =====`)

  const alType = type === 'anime' ? 'ANIME' : 'MANGA'
  const alAll = await anilist.fetchList(alUser, alType)
  const al = alAll.slice(0, CAP)
  console.log(`AniList: ${alAll.length} entradas (usando ${al.length})`)

  const kAll = await kitsu.fetchList(kitsuUser, type)
  const k = kAll.slice(0, CAP)
  console.log(`Kitsu: ${kAll.length} entradas (usando ${k.length})`)

  let mAll = null
  if (malUser) {
    try {
      mAll = await mal.fetchList(malUser, type)
    } catch (e) {
      console.log(`MAL: falha ao buscar lista — ${e.message}`)
    }
  }
  const m = mAll ? mAll.slice(0, CAP) : null
  if (m) console.log(`MAL: ${mAll.length} entradas (usando ${m.length})`)

  if (al.length === 0 || k.length === 0) {
    console.log('Listas vazias — fase pulada.')
    return
  }

  const alResolved = await resolve('AniList', al)
  const kResolved = await resolve('Kitsu', k)
  const mResolved = m ? await resolve('MAL', m) : null

  const alWithKitsu = alResolved.filter((e) => e.ids.kitsu != null).length
  const alWithMal = alResolved.filter((e) => e.ids.mal != null).length
  const kWithMal = kResolved.filter((e) => e.ids.mal != null).length
  const kWithAl = kResolved.filter((e) => e.ids.anilist != null).length

  console.log('\n--- Cobertura de IDs após mapeamento ---')
  console.log(`AniList: mal ${pct(alWithMal, al.length)} · kitsu ${pct(alWithKitsu, al.length)}`)
  console.log(`Kitsu:   mal ${pct(kWithMal, k.length)} · anilist ${pct(kWithAl, k.length)}`)
  if (mResolved) {
    const mWithAl = mResolved.filter((e) => e.ids.anilist != null).length
    const mWithK = mResolved.filter((e) => e.ids.kitsu != null).length
    console.log(`MAL:     anilist ${pct(mWithAl, m.length)} · kitsu ${pct(mWithK, m.length)}`)
  }

  const cmp = compareLists({
    anilist: alResolved,
    mal: mResolved,
    kitsu: kResolved,
  })[type]
  const onlyA = cmp.onlyIn.anilist.length
  const onlyK = cmp.onlyIn.kitsu.length
  const onlyM = cmp.onlyIn.mal.length
  const matched = al.length - onlyA

  console.log('\n--- Comparação ---')
  console.log(`idênticas: ${cmp.identical}`)
  console.log(`só em 1 site: AniList ${onlyA} · MAL ${onlyM} · Kitsu ${onlyK}`)
  console.log(
    `diffs: status ${cmp.statusDiff.length} · progresso ${cmp.progressDiff.length} · nota ${cmp.scoreDiff.length}`
  )
  console.log(`sem mapeamento: ${cmp.unmapped.length}`)

  console.log('\n--- Checks ---')
  check(
    `[${label}] AniList → kitsu ≥ 70%`,
    alWithKitsu / al.length >= 0.7,
    pct(alWithKitsu, al.length)
  )
  check(`[${label}] Kitsu → mal ≥ 70%`, kWithMal / k.length >= 0.7, pct(kWithMal, k.length))
  if (mResolved && m.length > 0) {
    const mWithAl = mResolved.filter((e) => e.ids.anilist != null).length
    const mWithK = mResolved.filter((e) => e.ids.kitsu != null).length
    check(`[${label}] MAL → anilist ≥ 70%`, mWithAl / m.length >= 0.7, pct(mWithAl, m.length))
    check(`[${label}] MAL → kitsu ≥ 70%`, mWithK / m.length >= 0.7, pct(mWithK, m.length))
    check(
      `[${label}] MAL tem entradas comparadas`,
      cmp.onlyIn.mal.length < m.length,
      `onlyM=${onlyM}/${m.length}`
    )
  }
  check(`[${label}] há chaves compartilhadas`, matched > 0, `matched=${matched}`)
  check(
    `[${label}] nem tudo é "só em 1 site"`,
    onlyA < al.length && onlyK < k.length,
    `onlyA=${onlyA}/${al.length} onlyK=${onlyK}/${k.length}`
  )
}

function runCompareSemantics() {
  const mk = (ids, status, score) => ({
    type: 'anime',
    ids,
    titles: { english: `T-${JSON.stringify(ids)}` },
    status,
    progress: 1,
    score,
    source: 'test',
  })
  const cmp = compareLists({
    anilist: [
      mk({ anilist: 1, mal: 1 }, 'watching', 8),
      mk({ anilist: 2, mal: 2 }, 'watching', 8),
      mk({ anilist: 3, mal: 3, kitsu: 3 }, 'watching', 8),
      mk({ anilist: 4, mal: 4, kitsu: 4 }, 'watching', 8),
      mk({ anilist: 5 }, 'watching', 8),
    ],
    mal: [
      mk({ mal: 1 }, 'watching', 8),
      mk({ mal: 2 }, 'completed', 8),
      mk({ mal: 3, anilist: 3, kitsu: 3 }, 'watching', 8),
      mk({ mal: 4, anilist: 4, kitsu: 4 }, 'watching', 9),
    ],
    kitsu: [
      mk({ kitsu: 3, anilist: 3, mal: 3 }, 'watching', 8),
      mk({ kitsu: 4, anilist: 4, mal: 4 }, 'watching', 8),
    ],
  }).anime

  console.log('\n--- Semântica do compare (fixture offline) ---')
  console.log(
    `idênticas: ${cmp.identical} · twoSite: ${JSON.stringify(cmp.twoSite)}` +
      ` · statusDiff: ${cmp.statusDiff.length} · scoreDiff: ${cmp.scoreDiff.length}`
  )
  check('[fixture] identical = só com todos os sites e iguais', cmp.identical === 1, String(cmp.identical))
  check(
    '[fixture] twoSite conta só o par igual (não o divergente)',
    cmp.twoSite['anilist+mal'] === 1 && Object.keys(cmp.twoSite).length === 1,
    JSON.stringify(cmp.twoSite)
  )
  check('[fixture] divergente de 2 sites vai para diff', cmp.statusDiff.length === 1, String(cmp.statusDiff.length))
  check(
    '[fixture] divergente de 3 sites não conta como idêntico',
    cmp.scoreDiff.length === 1,
    String(cmp.scoreDiff.length)
  )
  check('[fixture] só em 1 site', cmp.onlyIn.anilist.length === 1, String(cmp.onlyIn.anilist.length))
}

async function main() {
  runCompareSemantics()
  const [argA, argK, argM] = process.argv.slice(2)
  const users =
    argA && argK
      ? { alUser: argA, kitsuUser: argK, malUser: argM || null }
      : await pickUsers()
  console.log(
    `\nListas: AniList="${users.alUser}" · Kitsu="${users.kitsuUser}"` +
      (users.malUser ? ` · MAL="${users.malUser}"` : '')
  )

  await runPhase('anime', users, 'anime')
  await runPhase('manga', users, 'manga')

  if (failures.length) {
    console.error(`\n${failures.length} check(s) falharam.`)
    process.exit(1)
  }
  console.log('\nTodos os checks passaram.')
}

main().catch((e) => {
  console.error('ERRO:', e.message || e)
  process.exit(1)
})
