// Smoke test dos geradores de planilha (CSV/XLSX) sem navegador.
// Uso: node scripts/test-spreadsheet.mjs
// O i18n importa JSON com sintaxe que só o Vite entende, então o teste carrega
// uma cópia do módulo trocando `t` por um stub que lê o pt-BR.json direto.
import { readFileSync, writeFileSync, unlinkSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const here = dirname(fileURLToPath(import.meta.url))
const srcPath = join(here, '..', 'src', 'sync', 'export', 'spreadsheet.js')
const tmpPath = join(here, '..', 'src', 'sync', 'export', 'spreadsheet.__tmp.mjs')

const failures = []
function check(label, ok, detail) {
  console.log(`${ok ? 'OK  ' : 'FAIL'} ${label}${detail ? ` — ${detail}` : ''}`)
  if (!ok) failures.push(label)
}

const src = readFileSync(srcPath, 'utf8').replace(
  "import { t } from '../../i18n/index.js'",
  [
    "import { readFileSync as __rf } from 'node:fs'",
    "const __dict = JSON.parse(__rf(new URL('../../i18n/pt-BR.json', import.meta.url), 'utf8'))",
    'const t = (k) => __dict[k] ?? k',
  ].join('\n')
)
writeFileSync(tmpPath, src)

try {
  const m = await import(pathToFileURL(tmpPath).href)

  const entry = (ids, extra) => ({
    type: 'anime',
    ids,
    titles: { english: `Title ${ids.anilist ?? ids.mal ?? ids.kitsu}` },
    status: 'watching',
    progress: 3,
    score: 8.5,
    ...extra,
  })

  const lists = {
    anilist: [
      entry({ anilist: 1, mal: 10 }),
      entry({ anilist: 2, mal: null }, { status: 'completed', progress: 12, titles: { english: 'Title, com vírgula' } }),
    ],
    mal: [
      entry({ mal: 10 }, { status: 'completed', progress: 12, score: 9 }),
      entry({ mal: 99 }),
    ],
    kitsu: [entry({ kitsu: 77, mal: 10 })],
  }

  const cmp = {
    anime: {
      identical: 1,
      onlyIn: { anilist: [], mal: [], kitsu: [{ key: 'mal:99' }] },
      statusDiff: [
        { key: 'mal:10', ids: { mal: 10 }, title: 'T', values: { anilist: 'watching', mal: 'completed' } },
      ],
      progressDiff: [],
      scoreDiff: [],
      unmapped: [],
    },
    manga: {
      identical: 0,
      onlyIn: { anilist: [], mal: [], kitsu: [] },
      statusDiff: [],
      progressDiff: [],
      scoreDiff: [],
      unmapped: [],
    },
  }
  const report = { items: [{ type: 'anime', title: 'X', code: 'NO_MAPPING', detail: 'd' }] }

  const csv = m.buildSpreadsheetCsv(lists, cmp)
  const lines = csv.split('\r\n')

  check('CSV começa com BOM UTF-8', csv.charCodeAt(0) === 0xfeff)
  check('CSV tem bloco de resumo no topo', lines[0].replace(/^\uFEFF/, '') === 'Resumo', lines[0])
  const headerIdx = lines.findIndex((l) => l.startsWith('Tipo;Título;'))
  check('CSV tem cabeçalho da tabela', headerIdx > 0, `linha ${headerIdx}`)
  const header = lines[headerIdx].split(';')
  check('CSV: 15 colunas', header.length === 15, String(header.length))
  check(
    'CSV: colunas por campo com os 3 sites',
    header[5] === 'Status (AniList)' && header[7] === 'Status (Kitsu)' && header[14] === 'Categoria',
    header.slice(5, 8).join(' | ')
  )
  const dataRows = lines.slice(headerIdx + 1).filter(Boolean)
  check('CSV: 3 linhas de dados', dataRows.length === 3, String(dataRows.length))
  check(
    'CSV: diferença com valores nos sites certos',
    dataRows.some(
      (l) => l.includes('Diferença (Status, Progresso, Nota)') && l.includes('completed') && l.includes('watching')
    ),
    dataRows.find((l) => l.includes('Diferença')) || ''
  )
  check(
    'CSV: título com vírgula entre aspas',
    dataRows.some((l) => l.includes('"Title, com vírgula"')),
    dataRows.find((l) => l.includes('vírgula')) || ''
  )
  check(
    'CSV: só-em-1-site vira categoria',
    dataRows.some((l) => l.includes('Só em MyAnimeList')) &&
      dataRows.some((l) => l.includes('Só em AniList')),
    dataRows.filter((l) => l.includes('Só em')).join(' || ')
  )
  check(
    'CSV: ids cruzados na linha certa',
    dataRows.some((l) => l.split(';')[2] === '10' && l.split(';')[3] === '1'),
    dataRows.find((l) => l.split(';')[2] === '10') || ''
  )
  check(
    'CSV: resumo tem contagens numéricas',
    lines.some((l) => l.startsWith('Anime;Idênticas;')),
    lines.find((l) => l.includes('Idênticas')) || ''
  )

  const blob = m.buildSpreadsheetXlsx(lists, cmp, report)
  check('XLSX é um Blob com tamanho plausível', typeof blob?.size === 'number' && blob.size > 500, `${blob?.size} bytes`)
  const bytes = new Uint8Array(await blob.arrayBuffer())
  check(
    'XLSX começa com assinatura PK (zip)',
    bytes[0] === 0x50 && bytes[1] === 0x4b,
    `${bytes[0]} ${bytes[1]}`
  )
} finally {
  try {
    unlinkSync(tmpPath)
  } catch {}
}

if (failures.length) {
  console.error(`\n${failures.length} check(s) falharam.`)
  process.exit(1)
}
console.log('\nTodos os checks passaram.')
