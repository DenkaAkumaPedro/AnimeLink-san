import { t } from '../../i18n/index.js'
import { reasonKey, REASON_CODES } from '../report.js'

// SheetJS só é necessário ao gerar o .xlsx; carregado sob demanda para não
// pesar no bundle inicial.
let XLSX = null
async function loadXlsx() {
  if (!XLSX) {
    const mod = await import('xlsx-js-style')
    XLSX = mod.default ?? mod
  }
  return XLSX
}

const SITES = ['anilist', 'mal', 'kitsu']
const FIELDS = ['status', 'progress', 'score']
const TYPES = ['anime', 'manga']
const SHORT_SITE = { anilist: 'AniList', mal: 'MAL', kitsu: 'Kitsu' }

// Layout com colunas espaçadoras (A..S):
// A(vazia) B(Título) C(vazia) D-F(IDs) G(vazia) H-J(Status) K(vazia)
// L-N(Progresso) O(vazia) P-R(Nota) S(vazia)
const DATA_WIDTHS = [
  2.5, 48, 2.5, 10, 10, 10, 2.5, 14, 14, 14, 2.5, 14, 14, 14, 2.5, 14, 14, 14,
  2.5,
]
// Abas de não-iguais: A(vazia) B(Título) C(vazia) D-F(IDs) G(vazia) H(Detalhe)
const REPORT_WIDTHS = [2.5, 48, 2.5, 10, 10, 10, 2.5, 70]
const SUMMARY_WIDTHS = [34, 52, 16, 16]

const SECTION_STYLE = {
  font: { bold: true, color: { rgb: 'FFFFFF' }, sz: 12 },
  fill: { patternType: 'solid', fgColor: { rgb: '4472C4' } },
  alignment: { horizontal: 'left', vertical: 'center' },
}
const HEADER_STYLE = {
  font: { bold: true },
  fill: { patternType: 'solid', fgColor: { rgb: 'D9E1F2' } },
  alignment: { horizontal: 'center', vertical: 'center', wrapText: true },
}

function anchorKey(entry) {
  if (entry.ids.mal != null) return `mal:${entry.ids.mal}`
  if (entry.ids.anilist != null) return `al:${entry.ids.anilist}`
  if (entry.ids.kitsu != null) return `kt:${entry.ids.kitsu}`
  return null
}

function bestTitle(entry) {
  return (
    entry.titles.english ||
    entry.titles.romaji ||
    entry.titles.native ||
    '(sem título)'
  )
}

function siteLabel(site) {
  return t('site_' + site)
}

function fieldLabel(field) {
  return t('syncField_' + field)
}

function typeLabel(type) {
  return t(type)
}

function headerFor(field) {
  return SITES.map((s) =>
    t('ssSiteColumn').replace('{field}', fieldLabel(field)).replace('{site}', siteLabel(s))
  )
}

function cellValue(v) {
  return v == null ? '' : v
}

function byTitle(a, b) {
  return a.title.localeCompare(b.title, 'pt-BR')
}

// ---------------------------------------------------------------------------
// Categorias (partição exclusiva):
//   1 site            -> Só em {site}
//   campos divergentes -> Diferença (...)  (vence mesmo com 2 sites)
//   menos que todos   -> Em 2 sites        (valores iguais)
//   todos e iguais    -> Idêntico em todas as listas
// ---------------------------------------------------------------------------

function categoryOf(present, vals, activeCount) {
  if (present.length === 1) return { kind: 'only', site: present[0] }
  const differing = FIELDS.filter((f) => {
    const seen = new Set(present.map((s) => (vals[s][f] == null ? '' : String(vals[s][f]))))
    return seen.size > 1
  })
  if (differing.length > 0) return { kind: 'diff', fields: differing }
  if (present.length < activeCount) return { kind: 'twosite' }
  return { kind: 'identical' }
}

function catKey(cat) {
  switch (cat.kind) {
    case 'identical':
      return 'identical'
    case 'diff':
      return 'diff:' + cat.fields.map((f) => FIELDS.indexOf(f)).join(',')
    case 'twosite':
      return 'twosite'
    case 'only':
      return 'only:' + cat.site
    default:
      return 'unmapped'
  }
}

function catLabel(cat) {
  switch (cat.kind) {
    case 'identical':
      return t('ssCatIdentical')
    case 'diff':
      return `${t('ssCatDifference')} (${cat.fields.map(fieldLabel).join(', ')})`
    case 'twosite':
      return t('ssCatTwoSite')
    case 'only':
      return `${t('ssCatOnlyIn')} ${siteLabel(cat.site)}`
    default:
      return t('ssCatUnmapped')
  }
}

function catSheetName(cat) {
  if (cat.kind === 'diff') {
    const parts = cat.fields.map((f) => (f === 'progress' ? 'Prog' : fieldLabel(f)))
    return sanitizeSheetName(`${t('ssCatDifference')} (${parts.join(', ')})`)
  }
  return sanitizeSheetName(catLabel(cat))
}

function orderVec(cat) {
  switch (cat.kind) {
    case 'identical':
      return [0]
    case 'diff':
      return [1, cat.fields.length, ...cat.fields.map((f) => FIELDS.indexOf(f))]
    case 'twosite':
      return [2]
    case 'only':
      return [3, SITES.indexOf(cat.site)]
    default:
      return [4]
  }
}

function cmpCat(a, b) {
  const va = orderVec(a)
  const vb = orderVec(b)
  const n = Math.max(va.length, vb.length)
  for (let i = 0; i < n; i++) {
    const x = va[i] ?? -1
    const y = vb[i] ?? -1
    if (x !== y) return x - y
  }
  return 0
}

function groupSections(items) {
  const byKey = new Map()
  for (const it of items) {
    const k = catKey(it.cat)
    if (!byKey.has(k)) byKey.set(k, { cat: it.cat, items: [] })
    byKey.get(k).items.push(it)
  }
  const sections = [...byKey.values()]
  sections.sort((a, b) => cmpCat(a.cat, b.cat))
  for (const s of sections) {
    s.title = catLabel(s.cat)
    s.items.sort(byTitle)
  }
  return sections
}

function typeSections(items) {
  return TYPES.map((type) => ({
    title: typeLabel(type),
    items: items.filter((it) => it.type === type).sort(byTitle),
  })).filter((s) => s.items.length > 0)
}

function collectItems(lists, type, activeCount) {
  const byKey = new Map()
  const unmapped = []

  for (const site of SITES) {
    for (const e of lists[site] || []) {
      if (e.type !== type) continue
      const k = anchorKey(e)
      if (!k) {
        unmapped.push({ site, entry: e })
        continue
      }
      if (!byKey.has(k)) byKey.set(k, {})
      const group = byKey.get(k)
      if (!group[site]) group[site] = e
    }
  }

  const items = []
  for (const group of byKey.values()) {
    const present = SITES.filter((s) => group[s])
    const ref = group[present[0]]
    const ids = { mal: null, anilist: null, kitsu: null }
    const vals = {}
    for (const s of present) {
      const e = group[s]
      if (e.ids.mal != null) ids.mal = e.ids.mal
      if (e.ids.anilist != null) ids.anilist = e.ids.anilist
      if (e.ids.kitsu != null) ids.kitsu = e.ids.kitsu
      vals[s] = {
        status: e.status ?? null,
        progress: e.progress ?? null,
        score: e.score ?? null,
      }
    }
    const cat = categoryOf(present, vals, activeCount)
    items.push({ type, title: bestTitle(ref), ids, vals, cat })
  }

  for (const { site, entry } of unmapped) {
    const vals = {
      [site]: {
        status: entry.status ?? null,
        progress: entry.progress ?? null,
        score: entry.score ?? null,
      },
    }
    items.push({
      type,
      title: bestTitle(entry),
      ids: { mal: null, anilist: null, kitsu: null },
      vals,
      cat: { kind: 'unmapped' },
    })
  }

  return items
}

// ---------------------------------------------------------------------------
// Linhas
// ---------------------------------------------------------------------------

function dataHeaderRow() {
  return [
    '',
    t('syncTitleCol'),
    '',
    t('ssHeaderIdMal'),
    t('ssHeaderIdAl'),
    t('ssHeaderIdKitsu'),
    '',
    ...headerFor('status'),
    '',
    ...headerFor('progress'),
    '',
    ...headerFor('score'),
    '',
  ]
}

function dataRow(it) {
  return [
    '',
    it.title,
    '',
    cellValue(it.ids.mal),
    cellValue(it.ids.anilist),
    cellValue(it.ids.kitsu),
    '',
    ...SITES.map((s) => cellValue(it.vals[s]?.status)),
    '',
    ...SITES.map((s) => cellValue(it.vals[s]?.progress)),
    '',
    ...SITES.map((s) => cellValue(it.vals[s]?.score)),
    '',
  ]
}

function reportHeaderRow() {
  return [
    '',
    t('syncTitleCol'),
    '',
    t('ssHeaderIdMal'),
    t('ssHeaderIdAl'),
    t('ssHeaderIdKitsu'),
    '',
    t('syncDetail'),
  ]
}

function formatDetail(it) {
  const d = it.detail
  switch (it.code) {
    case 'NO_MAPPING': {
      const parts = SITES.filter((s) => d?.[s] != null).map((s) => `${siteLabel(s)} ${d[s]}`)
      return parts.join(' · ')
    }
    case 'NOT_ON_TARGET': {
      const falta = (d?.missing || []).map(siteLabel).join(', ')
      const base = `${t('ssCatOnlyIn')} ${siteLabel(d?.onlyIn)}`
      return falta ? `${base} · falta: ${falta}` : base
    }
    case 'STATUS_UNREPRESENTABLE':
    case 'SCORE_PRECISION': {
      return Object.entries(d || {})
        .map(([s, v]) => `${siteLabel(s)}: ${v ?? '—'}`)
        .join(' · ')
    }
    case 'NO_DELETE_VIA_IMPORT': {
      const total = (d?.anilist || 0) + (d?.mal || 0) + (d?.kitsu || 0)
      const parts = SITES.map((s) => `${SHORT_SITE[s]} ${d?.[s] || 0}`).join(' · ')
      return `${total} entradas só em 1 site (${parts})`
    }
    case 'PROGRESS_CAP':
      return `Progresso ${d?.progress} (máx. 1000)`
    default:
      return typeof d === 'object' && d != null ? JSON.stringify(d) : String(d ?? '')
  }
}

function reportRow(it) {
  return [
    '',
    it.title,
    '',
    cellValue(it.ids?.mal),
    cellValue(it.ids?.anilist),
    cellValue(it.ids?.kitsu),
    '',
    formatDetail(it),
  ]
}

// ---------------------------------------------------------------------------
// Resumo
// ---------------------------------------------------------------------------

function buildSummaryAoa(lists, cmp, report) {
  const aoa = []
  const titleRows = []
  const headerRows = []
  const title = (text) => {
    titleRows.push(aoa.length)
    aoa.push([text])
  }
  const header = (row) => {
    headerRows.push(aoa.length)
    aoa.push(row)
  }

  title(t('ssSheetSummary'))
  aoa.push([])
  title(t('ssResumoTotals'))
  header([t('ssSource'), t('ssTotal'), t('anime'), t('manga')])
  for (const s of SITES) {
    const list = lists[s] || []
    aoa.push([
      siteLabel(s),
      list.length,
      list.filter((e) => e.type === 'anime').length,
      list.filter((e) => e.type === 'manga').length,
    ])
  }

  for (const type of TYPES) {
    const r = cmp?.[type]
    if (!r) continue
    aoa.push([])
    title(typeLabel(type))
    header([t('ssMetric'), t('ssValue')])
    aoa.push([t('syncIdentical'), r.identical ?? 0])
    const two = r.twoSite || {}
    const twoPairs = ['anilist+mal', 'anilist+kitsu', 'mal+kitsu']
    header([
      t('syncTwoSite'),
      ...twoPairs.map((p) =>
        p.split('+').map((s) => SHORT_SITE[s]).join('+')
      ),
    ])
    aoa.push(['', ...twoPairs.map((p) => two[p] ?? 0)])
    const onlySites = ['anilist', 'mal', 'kitsu']
    header([t('syncOnlyIn'), ...onlySites.map((s) => SHORT_SITE[s])])
    aoa.push(['', ...onlySites.map((s) => r.onlyIn[s]?.length ?? 0)])
    aoa.push([t('syncStatusDiff'), r.statusDiff.length])
    aoa.push([t('syncProgressDiff'), r.progressDiff.length])
    aoa.push([t('syncScoreDiff'), r.scoreDiff.length])
    aoa.push([t('syncUnmapped'), r.unmapped.length])
  }

  if (report) {
    aoa.push([])
    title(t('ssSheetUnmapped'))
    header([t('syncReason'), t('ssValue')])
    for (const [code, n] of Object.entries(report.byCode || {})) {
      if (n > 0) aoa.push([t(reasonKey(code)), n])
    }
  }

  return { aoa, titleRows, headerRows }
}

// ---------------------------------------------------------------------------
// Abas de motivo (não igualáveis)
// ---------------------------------------------------------------------------

function reasonSectionDefs(report) {
  if (!report) return []
  const defs = []
  for (const code of REASON_CODES) {
    const items = (report.items || []).filter((it) => it.code === code)
    if (items.length === 0) continue
    defs.push({ code, label: reasonSheetLabel(code), sections: typeSections(items) })
  }
  return defs
}

function reasonSheetLabel(code) {
  if (code === 'PROGRESS_CAP') return t('ssSheetProgressCap')
  return sanitizeSheetName(t(reasonKey(code)))
}

// ---------------------------------------------------------------------------
// Construção de aba (divisores + cabeçalhos + estilos)
// ---------------------------------------------------------------------------

function sanitizeSheetName(name) {
  let base = String(name).replace(/[\\/?*[\]:]/g, '').trim() || 'Sheet'
  if (base.length > 31) base = base.slice(0, 31)
  return base
}

function fillRow(ws, r, nCols, style) {
  for (let c = 0; c < nCols; c++) {
    const addr = XLSX.utils.encode_cell({ r, c })
    if (!ws[addr]) ws[addr] = { t: 's', v: '' }
    ws[addr].s = style
  }
}

function styleSheet(ws, nCols, dividerRows, headerRows, widths) {
  ws['!cols'] = widths.map((w) => ({ wch: w }))
  if (ws['!ref']) {
    const ref = XLSX.utils.decode_range(ws['!ref'])
    ref.e.c = Math.max(ref.e.c, nCols - 1)
    ws['!ref'] = XLSX.utils.encode_range(ref)
  }
  if (dividerRows.length > 0) {
    ws['!merges'] = dividerRows.map((r) => ({
      s: { r, c: 0 },
      e: { r, c: nCols - 1 },
    }))
  }
  for (const r of dividerRows) fillRow(ws, r, nCols, SECTION_STYLE)
  for (const r of headerRows) fillRow(ws, r, nCols, HEADER_STYLE)
}

function buildSectionsSheet(sections, headerFn, rowFn, widths) {
  const aoa = []
  const dividerRows = []
  const headerRows = []
  const groupRows = []
  for (const sec of sections) {
    if (aoa.length > 0) aoa.push([], [])
    dividerRows.push(aoa.length)
    aoa.push([sec.title])
    headerRows.push(aoa.length)
    aoa.push(headerFn())
    if (sec.items.length > 0) groupRows.push(headerRows[headerRows.length - 1])
    for (const it of sec.items) {
      groupRows.push(aoa.length)
      aoa.push(rowFn(it))
    }
  }
  if (sections.length === 0) {
    headerRows.push(0)
    aoa.push(headerFn())
  }
  const ws = XLSX.utils.aoa_to_sheet(aoa)
  styleSheet(ws, widths.length, dividerRows, headerRows, widths)
  ws['!rows'] = ws['!rows'] || []
  for (const r of groupRows) ws['!rows'][r] = { level: 1 }
  ws['!outline'] = { above: true }
  return ws
}

function buildSummarySheet(lists, cmp, report) {
  const { aoa, titleRows, headerRows } = buildSummaryAoa(lists, cmp, report)
  const ws = XLSX.utils.aoa_to_sheet(aoa)
  styleSheet(ws, SUMMARY_WIDTHS.length, titleRows, headerRows, SUMMARY_WIDTHS)
  return ws
}

// ---------------------------------------------------------------------------
// Geradores principais
// ---------------------------------------------------------------------------

function activeSiteCount(lists) {
  return SITES.filter((s) => (lists[s] || []).length > 0).length
}

function categorySheetDefs(lists, activeCount) {
  const all = TYPES.flatMap((type) => collectItems(lists, type, activeCount))
  return groupSections(all).map((sec) => ({
    name: catSheetName(sec.cat),
    sections: typeSections(sec.items),
  }))
}

export function buildSpreadsheetCsv(lists, cmp, report) {
  const activeCount = activeSiteCount(lists)
  const lines = []
  const push = (row) => lines.push(row.map(csvCell).join(';'))

  for (const row of buildSummaryAoa(lists, cmp, report).aoa) push(row)
  lines.push('')

  for (const type of TYPES) {
    const sections = groupSections(collectItems(lists, type, activeCount))
    sections.forEach((sec, i) => {
      if (i > 0) lines.push('', '')
      push([sec.title])
      push(dataHeaderRow())
      for (const it of sec.items) push(dataRow(it))
    })
    lines.push('')
  }

  for (const def of reasonSectionDefs(report)) {
    lines.push('')
    push([def.label])
    for (const sec of def.sections) {
      lines.push('')
      push([sec.title])
      push(reportHeaderRow())
      for (const it of sec.items) push(reportRow(it))
    }
  }

  return '\uFEFF' + lines.join('\r\n')
}

export async function buildSpreadsheetXlsx(lists, cmp, report) {
  await loadXlsx()
  const activeCount = activeSiteCount(lists)
  const wb = XLSX.utils.book_new()
  const used = new Set()
  const add = (label, ws) => {
    let name = sanitizeSheetName(label)
    let i = 2
    while (used.has(name)) name = sanitizeSheetName(`${label} (${i++})`)
    used.add(name)
    XLSX.utils.book_append_sheet(wb, ws, name)
  }

  add(t('ssSheetSummary'), buildSummarySheet(lists, cmp, report))
  for (const type of TYPES) {
    const sections = groupSections(collectItems(lists, type, activeCount))
    add(
      typeLabel(type),
      buildSectionsSheet(sections, dataHeaderRow, dataRow, DATA_WIDTHS)
    )
  }
  for (const def of categorySheetDefs(lists, activeCount)) {
    add(def.name, buildSectionsSheet(def.sections, dataHeaderRow, dataRow, DATA_WIDTHS))
  }
  for (const def of reasonSectionDefs(report)) {
    add(def.label, buildSectionsSheet(def.sections, reportHeaderRow, reportRow, REPORT_WIDTHS))
  }

  const out = XLSX.write(wb, { bookType: 'xlsx', type: 'array' })
  return new Blob([out], {
    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  })
}

function csvCell(v) {
  const s = v == null ? '' : String(v)
  if (/[",;\n\r]/.test(s)) return `"${s.replace(/"/g, '""')}"`
  return s
}
