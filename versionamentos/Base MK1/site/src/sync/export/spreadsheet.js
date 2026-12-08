import * as XLSX from 'xlsx'
import { t } from '../../i18n/index.js'
import { reasonKey } from '../report.js'

const SITES = ['anilist', 'mal', 'kitsu']
const FIELDS = ['status', 'progress', 'score']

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

function headerFor(field) {
  return SITES.map((s) =>
    t('ssSiteColumn').replace('{field}', fieldLabel(field)).replace('{site}', siteLabel(s))
  )
}

function typeLabel(type) {
  return t(type)
}

function cellValue(v) {
  return v == null ? '' : v
}

function tableHeader() {
  return [
    t('syncType'),
    t('syncTitleCol'),
    t('ssHeaderIdMal'),
    t('ssHeaderIdAl'),
    t('ssHeaderIdKitsu'),
    ...FIELDS.flatMap((f) => headerFor(f)),
    t('ssCategory'),
  ]
}

function makeRow(type, title, ids, vals, present) {
  let category
  if (present.length === 1) {
    category = `${t('ssCatOnlyIn')} ${siteLabel(present[0])}`
  } else {
    const differing = FIELDS.filter((f) => {
      const seen = new Set(present.map((s) => (vals[s][f] == null ? '' : String(vals[s][f]))))
      return seen.size > 1
    })
    category =
      differing.length === 0
        ? t('ssCatIdentical')
        : `${t('ssCatDifference')} (${differing.map((f) => fieldLabel(f)).join(', ')})`
  }
  return [
    typeLabel(type),
    title,
    cellValue(ids.mal),
    cellValue(ids.anilist),
    cellValue(ids.kitsu),
    ...FIELDS.flatMap((f) => SITES.map((s) => cellValue(vals[s]?.[f]))),
    category,
  ]
}

function buildTypeRows(lists, type) {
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

  const rows = []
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
    rows.push(makeRow(type, bestTitle(ref), ids, vals, present))
  }

  for (const { site, entry } of unmapped) {
    const ids = { mal: null, anilist: null, kitsu: null }
    const vals = { [site]: { status: entry.status ?? null, progress: entry.progress ?? null, score: entry.score ?? null } }
    rows.push([
      typeLabel(type),
      bestTitle(entry),
      '',
      '',
      '',
      ...FIELDS.flatMap((f) => SITES.map((s) => cellValue(vals[s]?.[f]))),
      t('ssCatUnmapped'),
    ])
  }

  rows.sort((a, b) => String(a[1]).localeCompare(String(b[1]), 'pt-BR'))
  return rows
}

function buildSummary(lists, cmp) {
  const out = [[t('ssSheetSummary')], [], [t('syncType'), t('ssMetric'), t('ssValue')]]
  for (const type of ['anime', 'manga']) {
    const r = cmp[type]
    if (!r) continue
    const label = typeLabel(type)
    out.push([label, t('syncIdentical'), r.identical])
    out.push([
      label,
      t('syncOnlyIn'),
      `AniList ${r.onlyIn.anilist.length} · MAL ${r.onlyIn.mal.length} · Kitsu ${r.onlyIn.kitsu.length}`,
    ])
    out.push([label, t('syncStatusDiff'), r.statusDiff.length])
    out.push([label, t('syncProgressDiff'), r.progressDiff.length])
    out.push([label, t('syncScoreDiff'), r.scoreDiff.length])
    out.push([label, t('syncUnmapped'), r.unmapped.length])
  }
  out.push([])
  out.push([t('ssMetric'), t('ssValue')])
  for (const s of SITES) out.push([siteLabel(s), (lists[s] || []).length])
  return out
}

function buildReportRows(report) {
  const out = [
    [t('ssSheetUnmapped')],
    [],
    [t('syncType'), t('syncTitleCol'), t('syncReason'), t('syncDetail')],
  ]
  for (const it of report?.items || []) {
    out.push([
      typeLabel(it.type),
      it.title,
      t(reasonKey(it.code)),
      typeof it.detail === 'object' ? JSON.stringify(it.detail) : String(it.detail ?? ''),
    ])
  }
  return out
}

function csvCell(v) {
  const s = v == null ? '' : String(v)
  if (/[",;\n\r]/.test(s)) return `"${s.replace(/"/g, '""')}"`
  return s
}

export function buildSpreadsheetCsv(lists, cmp) {
  const lines = []
  for (const row of buildSummary(lists, cmp)) {
    lines.push(row.map(csvCell).join(';'))
  }
  lines.push('')
  lines.push(tableHeader().map(csvCell).join(';'))
  for (const type of ['anime', 'manga']) {
    for (const row of buildTypeRows(lists, type)) {
      lines.push(row.map(csvCell).join(';'))
    }
  }
  return '\uFEFF' + lines.join('\r\n')
}

export function buildSpreadsheetXlsx(lists, cmp, report) {
  const wb = XLSX.utils.book_new()
  const sheet = (name, aoa) =>
    XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(aoa), name)

  sheet(t('ssSheetSummary'), buildSummary(lists, cmp))
  sheet(t('ssSheetAnime'), [tableHeader(), ...buildTypeRows(lists, 'anime')])
  sheet(t('ssSheetManga'), [tableHeader(), ...buildTypeRows(lists, 'manga')])
  sheet(t('ssSheetUnmapped'), buildReportRows(report))

  const out = XLSX.write(wb, { bookType: 'xlsx', type: 'array' })
  return new Blob([out], {
    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  })
}
