function csvCell(v) {
  const s = v == null ? '' : String(v)
  if (/[",\n\r]/.test(s)) return `"${s.replace(/"/g, '""')}"`
  return s
}

function row(cells) {
  return cells.map(csvCell).join(',')
}

export function buildDiffCsv(result) {
  const lines = [
    row(['type', 'category', 'key', 'mal_id', 'title', 'field', 'anilist', 'mal', 'kitsu']),
  ]

  for (const type of ['anime', 'manga']) {
    const r = result[type]
    if (!r) continue

    for (const item of r.onlyIn.anilist) {
      lines.push(
        row([type, 'only_anilist', item.key, item.ids.mal, item.title, 'present', 'sim', 'nao', 'nao'])
      )
    }
    for (const item of r.onlyIn.mal) {
      lines.push(
        row([type, 'only_mal', item.key, item.ids.mal, item.title, 'present', 'nao', 'sim', 'nao'])
      )
    }
    for (const item of r.onlyIn.kitsu) {
      lines.push(
        row([type, 'only_kitsu', item.key, item.ids.mal, item.title, 'present', 'nao', 'nao', 'sim'])
      )
    }

    // item.values = { anilist: valor, mal: valor, ... } (só os sites divergentes)
    const pushDiff = (category, list, field) => {
      for (const item of list) {
        lines.push(
          row([
            type,
            category,
            item.key,
            item.ids?.mal,
            item.title,
            field,
            item.values?.anilist ?? '',
            item.values?.mal ?? '',
            item.values?.kitsu ?? '',
          ])
        )
      }
    }
    pushDiff('status_diff', r.statusDiff, 'status')
    pushDiff('progress_diff', r.progressDiff, 'progress')
    pushDiff('score_diff', r.scoreDiff, 'score')
  }

  return lines.join('\r\n')
}
