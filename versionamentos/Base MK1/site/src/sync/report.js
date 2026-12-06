export const REASON_CODES = [
  'NO_MAPPING',
  'NOT_ON_TARGET',
  'STATUS_UNREPRESENTABLE',
  'SCORE_PRECISION',
  'PRIVATE_HIDDEN',
  'NO_DELETE_VIA_IMPORT',
  'PROGRESS_CAP',
]

const REASON_KEYS = {
  NO_MAPPING: 'reasonNoMapping',
  NOT_ON_TARGET: 'reasonNotOnTarget',
  STATUS_UNREPRESENTABLE: 'reasonStatusUnrepresentable',
  SCORE_PRECISION: 'reasonScorePrecision',
  PRIVATE_HIDDEN: 'reasonPrivateHidden',
  NO_DELETE_VIA_IMPORT: 'reasonNoDeleteViaImport',
  PROGRESS_CAP: 'reasonProgressCap',
}

export function reasonKey(code) {
  return REASON_KEYS[code] || 'reasonUnknown'
}

function bestTitle(entry) {
  return (
    entry.titles?.english ||
    entry.titles?.romaji ||
    entry.titles?.native ||
    '(sem título)'
  )
}

function sitePresence(entry, activeSites) {
  const has = {
    anilist: entry.ids?.anilist != null,
    mal: entry.ids?.mal != null,
    kitsu: entry.ids?.kitsu != null,
  }
  const present = activeSites.filter((s) => has[s])
  const missing = activeSites.filter((s) => !has[s])
  return { present, missing }
}

function episodeCapIssue(entry) {
  return entry.progress != null && entry.progress > 0 && entry.progress > 1000
}

export function buildReport(compareResult, lists, activeSites) {
  const items = []

  for (const type of ['anime', 'manga']) {
    const r = compareResult[type]
    if (!r) continue

    for (const entry of r.unmapped) {
      items.push({
        type,
        title: bestTitle(entry),
        ids: entry.ids,
        code: 'NO_MAPPING',
        detail: entry.ids,
      })
    }

    for (const site of activeSites) {
      for (const item of r.onlyIn[site] || []) {
        const { missing } = sitePresence(item.entry, activeSites)
        if (missing.length > 0) {
          items.push({
            type,
            title: item.title,
            ids: item.ids,
            code: 'NOT_ON_TARGET',
            detail: { onlyIn: site, missing },
          })
        }
      }
    }

    const seenStatus = new Set()
    for (const item of r.statusDiff) {
      const k = `st:${item.key}`
      if (seenStatus.has(k)) continue
      seenStatus.add(k)
      const values = item.values
      const normalized = Object.values(values)
      const hasRewatching = normalized.some((v) => v === 'rewatching')
      const targets = Object.keys(values)
      if (hasRewatching && targets.length > 1) {
        items.push({
          type,
          title: item.title,
          ids: item.ids,
          code: 'STATUS_UNREPRESENTABLE',
          detail: values,
        })
      } else {
        items.push({
          type,
          title: item.title,
          ids: item.ids,
          code: 'STATUS_UNREPRESENTABLE',
          detail: values,
          soft: true,
        })
      }
    }

    const seenScore = new Set()
    for (const item of r.scoreDiff) {
      const k = `sc:${item.key}`
      if (seenScore.has(k)) continue
      seenScore.add(k)
      const vals = Object.values(item.values).filter((v) => v != null)
      const hasHalf = vals.some((v) => !Number.isInteger(v))
      if (hasHalf) {
        items.push({
          type,
          title: item.title,
          ids: item.ids,
          code: 'SCORE_PRECISION',
          detail: item.values,
        })
      }
    }

    for (const entry of r.unmapped) {
      if (episodeCapIssue(entry)) {
        items.push({
          type,
          title: bestTitle(entry),
          ids: entry.ids,
          code: 'PROGRESS_CAP',
          detail: { progress: entry.progress },
        })
      }
    }

    const totalOnly =
      (r.onlyIn.anilist?.length || 0) +
      (r.onlyIn.mal?.length || 0) +
      (r.onlyIn.kitsu?.length || 0)
    if (totalOnly > 0 && activeSites.length > 1) {
      items.push({
        type,
        title: `— (${totalOnly} entrada(s) só em 1 site)`,
        ids: {},
        code: 'NO_DELETE_VIA_IMPORT',
        detail: {
          anilist: r.onlyIn.anilist?.length || 0,
          mal: r.onlyIn.mal?.length || 0,
          kitsu: r.onlyIn.kitsu?.length || 0,
        },
        aggregate: true,
      })
    }
  }

  const byCode = {}
  for (const code of REASON_CODES) byCode[code] = 0
  for (const it of items) byCode[it.code] = (byCode[it.code] || 0) + 1

  return { items, byCode }
}
