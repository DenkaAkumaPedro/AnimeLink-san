function anchorKey(entry) {
  if (entry.ids.mal != null) return `mal:${entry.ids.mal}`
  if (entry.ids.anilist != null) return `al:${entry.ids.anilist}`
  if (entry.ids.kitsu != null) return `kt:${entry.ids.kitsu}`
  return null
}

function groupByType(entries) {
  return {
    anime: entries.filter((e) => e.type === 'anime'),
    manga: entries.filter((e) => e.type === 'manga'),
  }
}

function bestTitle(entry) {
  return (
    entry.titles.english ||
    entry.titles.romaji ||
    entry.titles.native ||
    '(sem título)'
  )
}

function indexByKey(entries) {
  const map = new Map()
  const unmapped = []
  for (const e of entries) {
    const k = anchorKey(e)
    if (!k) {
      unmapped.push(e)
      continue
    }
    if (!map.has(k)) map.set(k, e)
  }
  return { map, unmapped }
}

function diffPair(a, b) {
  const out = {}
  if (!a || !b) return out
  if (a.status !== b.status) {
    out.status = { [a.source]: a.status, [b.source]: b.status }
  }
  if ((a.progress ?? 0) !== (b.progress ?? 0)) {
    out.progress = { [a.source]: a.progress, [b.source]: b.progress }
  }
  const sa = a.score ?? null
  const sb = b.score ?? null
  if (sa !== sb && !(sa == null && sb == null)) {
    out.score = { [a.source]: sa, [b.source]: sb }
  }
  return out
}

function compareType(entriesA, entriesB, entriesC) {
  const sources = [
    ['anilist', entriesA],
    ['mal', entriesB],
    ['kitsu', entriesC],
  ].filter(([, list]) => list != null)

  const maps = {}
  const unmappedAll = []
  for (const [name, list] of sources) {
    const { map, unmapped } = indexByKey(list)
    maps[name] = map
    for (const e of unmapped) unmappedAll.push(e)
  }

  const allKeys = new Set()
  for (const name of Object.keys(maps)) {
    for (const k of maps[name].keys()) allKeys.add(k)
  }

  const onlyIn = { anilist: [], mal: [], kitsu: [] }
  const statusDiff = []
  const progressDiff = []
  const scoreDiff = []
  const twoSite = {}
  let identical = 0

  for (const key of allKeys) {
    const present = {}
    for (const name of Object.keys(maps)) {
      if (maps[name].has(key)) present[name] = maps[name].get(key)
    }
    const names = Object.keys(present)
    const ref = present[names[0]]

    if (names.length === 1) {
      const only = names[0]
      onlyIn[only].push({
        key,
        type: ref.type,
        title: bestTitle(ref),
        ids: ref.ids,
        entry: ref,
      })
      continue
    }

    let diverges = false
    for (let i = 1; i < names.length; i++) {
      const a = present[names[0]]
      const b = present[names[i]]
      const d = diffPair(a, b)
      if (d.status) {
        statusDiff.push({
          key,
          type: ref.type,
          title: bestTitle(ref),
          ids: ref.ids,
          values: d.status,
        })
        diverges = true
      }
      if (d.progress) {
        progressDiff.push({
          key,
          type: ref.type,
          title: bestTitle(ref),
          ids: ref.ids,
          values: d.progress,
        })
        diverges = true
      }
      if (d.score) {
        scoreDiff.push({
          key,
          type: ref.type,
          title: bestTitle(ref),
          ids: ref.ids,
          values: d.score,
        })
        diverges = true
      }
    }
    if (names.length === sources.length) {
      if (!diverges) identical += 1
    } else if (!diverges) {
      const pair = names.join('+')
      twoSite[pair] = (twoSite[pair] || 0) + 1
    }
  }

  return {
    onlyIn,
    statusDiff,
    progressDiff,
    scoreDiff,
    identical,
    twoSite,
    unmapped: unmappedAll,
  }
}

export function compareLists({ anilist, mal, kitsu }) {
  const a = groupByType(anilist || [])
  const m = groupByType(mal || [])
  const k = groupByType(kitsu || [])

  const hasA = (anilist || []).length > 0
  const hasM = (mal || []).length > 0
  const hasK = (kitsu || []).length > 0

  const anime = compareType(
    hasA ? a.anime : null,
    hasM ? m.anime : null,
    hasK ? k.anime : null
  )
  const manga = compareType(
    hasA ? a.manga : null,
    hasM ? m.manga : null,
    hasK ? k.manga : null
  )

  const counts = {
    anilist: (anilist || []).length,
    mal: (mal || []).length,
    kitsu: (kitsu || []).length,
  }

  return { anime, manga, counts }
}
