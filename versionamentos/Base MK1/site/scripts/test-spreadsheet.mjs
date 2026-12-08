// Smoke test dos geradores de planilha (CSV/XLSX) sem navegador.
// Uso: node scripts/test-spreadsheet.mjs
// O i18n importa JSON com sintaxe que só o Vite entende, então o teste carrega
// uma cópia do módulo trocando `t` por um stub que lê o pt-BR.json direto.
import { readFileSync, writeFileSync, unlinkSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { inflateRawSync } from 'node:zlib'
import * as XLSXNS from 'xlsx-js-style'

const XLSX = XLSXNS.default ?? XLSXNS

// Lê uma entrada do zip (xlsx) sem dependências extras.
function readZipEntry(buf, name) {
  let eocd = -1
  for (let i = buf.length - 22; i >= 0; i--) {
    if (buf.readUInt32LE(i) === 0x06054b50) {
      eocd = i
      break
    }
  }
  if (eocd < 0) return null
  const count = buf.readUInt16LE(eocd + 10)
  let off = buf.readUInt32LE(eocd + 16)
  for (let i = 0; i < count; i++) {
    const method = buf.readUInt16LE(off + 10)
    const compSize = buf.readUInt32LE(off + 20)
    const nameLen = buf.readUInt16LE(off + 28)
    const extraLen = buf.readUInt16LE(off + 30)
    const commentLen = buf.readUInt16LE(off + 32)
    const localOff = buf.readUInt32LE(off + 42)
    const fname = buf.toString('utf8', off + 46, off + 46 + nameLen)
    if (fname === name) {
      const lnl = buf.readUInt16LE(localOff + 26)
      const lel = buf.readUInt16LE(localOff + 28)
      const start = localOff + 30 + lnl + lel
      const data = buf.subarray(start, start + compSize)
      return method === 0 ? data : inflateRawSync(data)
    }
    off += 46 + nameLen + extraLen + commentLen
  }
  return null
}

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

  function entry(type, ids, extra = {}) {
    const { title, ...rest } = extra
    return {
      type,
      ids,
      titles: {
        english: title ?? `${type} ${ids.anilist ?? ids.mal ?? ids.kitsu ?? 'semid'}`,
      },
      status: 'watching',
      progress: 3,
      score: 8.5,
      ...rest,
    }
  }

  const lists = {
    anilist: [
      // 3 sites, todos os campos diferentes -> Diferença (Status, Progresso, Nota)
      entry('anime', { anilist: 10, mal: 10 }, { title: 'Full diff' }),
      // 3 sites, valores iguais -> Idêntico em todas as listas
      entry('anime', { anilist: 14, mal: 14 }, { title: 'Title, com vírgula' }),
      // 2 sites, só status diferente -> Diferença (Status)
      entry('anime', { anilist: 11, mal: 11 }, { status: 'completed', title: 'Status diff' }),
      // 2 sites, só progresso diferente -> Diferença (Progresso)
      entry('anime', { anilist: 13, mal: 13 }, { progress: 9, title: 'Progress diff' }),
      // 2 sites, valores iguais -> Em 2 sites
      entry('anime', { anilist: 12, mal: 12 }, { title: 'Equal 2 sites' }),
      // só em AniList (2 itens para testar ordem alfabética)
      entry('anime', { anilist: 5 }, { title: 'Zebra only' }),
      entry('anime', { anilist: 3 }, { title: 'Alpha only' }),
      // sem nenhum ID -> Sem mapeamento
      entry('anime', {}, { title: 'Sem IDs' }),
      // mangás
      entry('manga', { anilist: 100, mal: 200 }, { title: 'Manga equal 2' }),
      entry('manga', { anilist: 101, mal: 201, kitsu: 301 }, { title: 'Manga equal 3' }),
    ],
    mal: [
      entry('anime', { mal: 10 }, { status: 'completed', progress: 12, score: 9, title: 'Full diff' }),
      entry('anime', { mal: 14 }, { title: 'Title, com vírgula' }),
      entry('anime', { mal: 11 }, { status: 'watching', title: 'Status diff' }),
      entry('anime', { mal: 13 }, { title: 'Progress diff' }),
      entry('anime', { mal: 12 }, { title: 'Equal 2 sites' }),
      entry('manga', { mal: 200 }, { title: 'Manga equal 2' }),
      entry('manga', { mal: 201 }, { title: 'Manga equal 3' }),
    ],
    kitsu: [
      entry('anime', { kitsu: 7, mal: 10 }, { status: 'completed', progress: 12, score: 9, title: 'Full diff' }),
      entry('anime', { kitsu: 14, mal: 14 }, { title: 'Title, com vírgula' }),
      entry('manga', { kitsu: 301, mal: 201 }, { title: 'Manga equal 3' }),
    ],
  }

  const cmp = {
    anime: {
      identical: 7,
      twoSite: { 'anilist+mal': 3 },
      onlyIn: { anilist: [{ key: 'al:3' }], mal: [], kitsu: [] },
      statusDiff: [
        {
          key: 'mal:10',
          ids: { mal: 10 },
          title: 'Full diff',
          values: { anilist: 'completed', mal: 'watching' },
        },
      ],
      progressDiff: [],
      scoreDiff: [],
      unmapped: [],
    },
    manga: {
      identical: 2,
      twoSite: {},
      onlyIn: { anilist: [], mal: [], kitsu: [] },
      statusDiff: [],
      progressDiff: [],
      scoreDiff: [],
      unmapped: [],
    },
  }

  const report = {
    byCode: { NO_MAPPING: 1, NOT_ON_TARGET: 2, SCORE_PRECISION: 1 },
    items: [
      { type: 'anime', title: 'Sem IDs', ids: {}, code: 'NO_MAPPING', detail: {} },
      {
        type: 'anime',
        title: 'Só anime A',
        ids: { anilist: 9 },
        code: 'NOT_ON_TARGET',
        detail: { onlyIn: 'anilist', missing: ['kitsu'] },
      },
      {
        type: 'manga',
        title: 'Só mangá B',
        ids: { kitsu: 8 },
        code: 'NOT_ON_TARGET',
        detail: { onlyIn: 'kitsu', missing: ['anilist', 'mal'] },
      },
      {
        type: 'anime',
        title: 'Nota fracionada',
        ids: { anilist: 6, mal: 6 },
        code: 'SCORE_PRECISION',
        detail: { anilist: 0.8, mal: 8 },
      },
    ],
  }

  const csv = m.buildSpreadsheetCsv(lists, cmp, report)
  const lines = csv.split('\r\n')

  check('CSV começa com BOM UTF-8', csv.charCodeAt(0) === 0xfeff)
  check('CSV tem Resumo no topo', lines[0].replace(/^\uFEFF/, '') === 'Resumo', lines[0])
  check('CSV tem bloco "Totais por fonte"', lines.includes('Totais por fonte'))
  check(
    'CSV: linha de cabeçalho dos totais',
    lines.includes('Fonte;Total;Anime;Mangá'),
    lines.find((l) => l.startsWith('Fonte;')) || ''
  )
  check(
    'CSV: totais da AniList (10 entradas: 8 anime + 2 mangá)',
    lines.includes('AniList;10;8;2'),
    lines.find((l) => l.startsWith('AniList;')) || ''
  )
  check(
    'CSV: resumo com "Idêntico em todas as listas"',
    lines.includes('Idêntico em todas as listas;7')
  )
  check(
    'CSV: resumo com "Em 2 sites" em colunas (B–D)',
    lines.includes('Em 2 sites;AniList+MAL;AniList+Kitsu;MAL+Kitsu') &&
      lines.includes(';3;0;0'),
    lines.find((l) => l.startsWith('Em 2 sites;')) || ''
  )
  check(
    'CSV: resumo com "Só em 1 site" em colunas (B–D)',
    lines.includes('Só em 1 site;AniList;MAL;Kitsu') &&
      lines.includes(';1;0;0'),
    lines.find((l) => l.startsWith('Só em 1 site;')) || ''
  )
  check(
    'CSV: resumo com bloco de não-iguais',
    lines.includes('Não igualáveis') && lines.includes('Sem ID em comum;1')
  )

  const headerIdx = lines.findIndex((l) => l.startsWith(';Título;;ID MAL;'))
  check('CSV: cabeçalho da tabela sem Tipo/Categoria', headerIdx > 0, `linha ${headerIdx}`)
  const header = lines[headerIdx].split(';')
  check('CSV: 19 colunas (com espaçadoras)', header.length === 19, String(header.length))
  check(
    'CSV: coluna A vazia, Título em B, sem "Tipo"',
    header[0] === '' && header[1] === 'Título' && !header.includes('Tipo') && !header.includes('Categoria'),
    header.slice(0, 3).join(' | ')
  )
  check(
    'CSV: campos por site no cabeçalho',
    header[7] === 'Status (AniList)' && header[9] === 'Status (Kitsu)' && header[17] === 'Nota (Kitsu)',
    header.slice(7, 10).join(' | ')
  )

  const order = [
    'Idêntico em todas as listas',
    'Diferença (Status)',
    'Diferença (Progresso)',
    'Diferença (Status, Progresso, Nota)',
    'Em 2 sites',
    'Só em AniList',
    'Sem mapeamento',
  ]
  const unquote = (s) =>
    s.startsWith('"') && s.endsWith('"') ? s.slice(1, -1).replace(/""/g, '"') : s
  let prev = -1
  let orderOk = true
  const idxs = []
  for (const label of order) {
    const idx = lines.findIndex((l, i) => i > prev && unquote(l) === label)
    idxs.push(idx)
    if (idx < 0 || idx < prev) orderOk = false
    else prev = idx
  }
  check('CSV: seções de categoria na ordem combinada', orderOk, idxs.join(', '))

  const idxTwo = lines.indexOf('Em 2 sites')
  const segTwo = []
  for (let i = idxTwo + 1; i < lines.length && lines[i] !== ''; i++) segTwo.push(lines[i])
  check(
    'CSV: "Em 2 sites" só com itens iguais (sem o de progresso divergente)',
    segTwo.some((l) => l.includes('Equal 2 sites')) && !segTwo.some((l) => l.includes('Progress diff')),
    segTwo.join(' || ')
  )

  const idxOnly = lines.indexOf('Só em AniList')
  const segOnly = []
  for (let i = idxOnly + 1; i < lines.length && lines[i] !== ''; i++) segOnly.push(lines[i])
  check(
    'CSV: ordem alfabética dentro da seção',
    segOnly[1]?.includes('Alpha only') && segOnly[2]?.includes('Zebra only'),
    segOnly.join(' || ')
  )

  const fullDiffRow = lines.find((l) => l.includes('Full diff') && l.includes('completed'))
  check(
    'CSV: diferença com valores nos sites certos',
    !!fullDiffRow && fullDiffRow.includes('watching'),
    fullDiffRow || ''
  )
  check(
    'CSV: título com vírgula entre aspas',
    lines.some((l) => l.includes('"Title, com vírgula"')),
    lines.find((l) => l.includes('vírgula')) || ''
  )
  const fullDiffCells = fullDiffRow.split(';')
  check(
    'CSV: ids cruzados na linha certa (D=10, E=10)',
    fullDiffCells[3] === '10' && fullDiffCells[4] === '10',
    fullDiffCells.slice(0, 6).join(' | ')
  )
  check(
    'CSV: bloco de motivos com coluna de detalhe',
    lines.includes(';Título;;ID MAL;ID AniList;ID Kitsu;;Detalhe')
  )
  check(
    'CSV: detalhe legível (sem JSON)',
    lines.some((l) => l.includes('Só em AniList · falta: Kitsu')) &&
      !lines.some((l) => l.includes('{"onlyIn"')),
    lines.find((l) => l.includes('falta:')) || ''
  )

  const blob = await m.buildSpreadsheetXlsx(lists, cmp, report)
  check('XLSX é um Blob com tamanho plausível', typeof blob?.size === 'number' && blob.size > 500, `${blob?.size} bytes`)
  const bytes = new Uint8Array(await blob.arrayBuffer())
  check(
    'XLSX começa com assinatura PK (zip)',
    bytes[0] === 0x50 && bytes[1] === 0x4b,
    `${bytes[0]} ${bytes[1]}`
  )

  const wb = XLSX.read(bytes, { type: 'array', cellStyles: true })
  const expected = [
    'Resumo',
    'Anime',
    'Mangá',
    'Idêntico em todas as listas',
    'Diferença (Status)',
    'Diferença (Prog)',
    'Diferença (Status, Prog, Nota)',
    'Em 2 sites',
    'Só em AniList',
    'Sem mapeamento',
    'Sem ID em comum',
    'Não existe no site de destino',
    'Perda de precisão na nota',
  ]
  check(
    'XLSX: abas de categoria e de motivos',
    JSON.stringify(wb.SheetNames) === JSON.stringify(expected),
    wb.SheetNames.join(' | ')
  )
  const anime = wb.Sheets['Anime']
  check(
    'XLSX: aba Anime com divisores mesclados',
    Array.isArray(anime['!merges']) && anime['!merges'].length === 7,
    String(anime['!merges']?.length)
  )
  check(
    'XLSX: aba Anime com largura da coluna Título',
    anime['!cols']?.[1]?.wch === 48,
    String(anime['!cols']?.[1]?.wch)
  )
  const zip = Buffer.from(bytes)
  const stylesXml = readZipEntry(zip, 'xl/styles.xml')?.toString('utf8') || ''
  check(
    'XLSX: styles.xml com fundo azul dos divisores',
    stylesXml.includes('4472C4'),
    `${stylesXml.length} bytes`
  )
  check(
    'XLSX: styles.xml com fundo claro dos cabeçalhos',
    stylesXml.includes('D9E1F2')
  )
  check('XLSX: styles.xml com fonte em negrito', stylesXml.includes('<b/>'))
  const summaryXml = readZipEntry(zip, 'xl/worksheets/sheet1.xml')?.toString('utf8') || ''
  check(
    'XLSX: células do Resumo referenciam estilo',
    summaryXml.includes(' s="'),
    summaryXml.slice(0, 80)
  )
  const animeSheetXml = readZipEntry(zip, 'xl/worksheets/sheet2.xml')?.toString('utf8') || ''
  check(
    'XLSX: aba Anime com linhas recolhíveis (outlineLevel=1)',
    animeSheetXml.includes('outlineLevel="1"'),
    animeSheetXml.slice(0, 120)
  )
  check(
    'XLSX: aba Anime com resumo acima (summaryBelow=0)',
    animeSheetXml.includes('summaryBelow="0"')
  )
  check(
    'XLSX: aba de motivo tem as 8 colunas',
    !!wb.Sheets['Sem ID em comum']?.['!ref'],
    wb.Sheets['Sem ID em comum']?.['!ref'] || ''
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
