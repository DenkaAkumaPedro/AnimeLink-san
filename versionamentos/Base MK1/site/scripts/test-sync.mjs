// Smoke test da camada de sincronização (sem navegador).
// Uso:
//   node scripts/test-sync.mjs [anilistUser] [kitsuUser]
// Sem argumentos, descobre um par de usuários públicos automaticamente.
import * as anilist from '../src/sync/providers/anilist.js'
import * as kitsu from '../src/sync/providers/kitsu.js'
import { resolveIdsBatch } from '../src/sync/mapping.js'
import { compareLists } from '../src/sync/compare.js'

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

async function runPhase(label, alUser, kitsuUser, type) {
  console.log(`\n===== ${label.toUpperCase()} =====`)

  const alType = type === 'anime' ? 'ANIME' : 'MANGA'
  const alAll = await anilist.fetchList(alUser, alType)
  const al = alAll.slice(0, CAP)
  console.log(`AniList: ${alAll.length} entradas (usando ${al.length})`)

  const kAll = await kitsu.fetchList(kitsuUser, type)
  const k = kAll.slice(0, CAP)
  console.log(`Kitsu: ${kAll.length} entradas (usando ${k.length})`)

  if (al.length === 0 || k.length === 0) {
    console.log('Listas vazias — fase pulada.')
    return
  }

  const alResolved = await resolve('AniList', al)
  const kResolved = await resolve('Kitsu', k)

  const alWithKitsu = alResolved.filter((e) => e.ids.kitsu != null).length
  const alWithMal = alResolved.filter((e) => e.ids.mal != null).length
  const kWithMal = kResolved.filter((e) => e.ids.mal != null).length
  const kWithAl = kResolved.filter((e) => e.ids.anilist != null).length

  console.log('\n--- Cobertura de IDs após mapeamento ---')
  console.log(`AniList: mal ${pct(alWithMal, al.length)} · kitsu ${pct(alWithKitsu, al.length)}`)
  console.log(`Kitsu:   mal ${pct(kWithMal, k.length)} · anilist ${pct(kWithAl, k.length)}`)

  const cmp = compareLists({ anilist: alResolved, mal: null, kitsu: kResolved })[type]
  const onlyA = cmp.onlyIn.anilist.length
  const onlyK = cmp.onlyIn.kitsu.length
  const matched = al.length - onlyA

  console.log('\n--- Comparação ---')
  console.log(`idênticas: ${cmp.identical}`)
  console.log(`só em 1 site: AniList ${onlyA} · Kitsu ${onlyK}`)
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
  check(`[${label}] há chaves compartilhadas`, matched > 0, `matched=${matched}`)
  check(
    `[${label}] nem tudo é "só em 1 site"`,
    onlyA < al.length && onlyK < k.length,
    `onlyA=${onlyA}/${al.length} onlyK=${onlyK}/${k.length}`
  )
}

async function main() {
  const { alUser, kitsuUser } = await pickUsers()
  console.log(`\nListas: AniList="${alUser}" · Kitsu="${kitsuUser}"`)

  await runPhase('anime', alUser, kitsuUser, 'anime')
  await runPhase('manga', alUser, kitsuUser, 'manga')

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
