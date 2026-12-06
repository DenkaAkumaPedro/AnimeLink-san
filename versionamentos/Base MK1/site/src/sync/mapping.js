const KITSU_API = 'https://kitsu.io/api/edge'

const EXTERNAL_SITE = {
  mal_anime: 'myanimelist/anime',
  mal_manga: 'myanimelist/manga',
  anilist_anime: 'anilist/anime',
  anilist_manga: 'anilist/manga',
}

const cache = new Map()

function keyOf(site, id, type) {
  return `${site}:${type}:${id}`
}

async function kitsuMappings(siteKey, id, type) {
  const k = keyOf(siteKey, id, type)
  if (cache.has(k)) return cache.get(k)
  const externalSite = EXTERNAL_SITE[`${siteKey}_${type}`]
  if (!externalSite) return null
  const url =
    `${KITSU_API}/mappings?filter[external_site]=${externalSite}` +
    `&filter[external_id]=${id}&include=item`
  try {
    const res = await fetch(url, {
      headers: {
        Accept: 'application/vnd.api+json',
        'Content-Type': 'application/vnd.api+json',
      },
    })
    if (!res.ok) {
      cache.set(k, null)
      return null
    }
    const json = await res.json()
    const row = json?.data?.[0]
    if (!row) {
      cache.set(k, null)
      return null
    }
    const itemRel = row.relationships?.item?.data
    const result = itemRel ? { kitsu: Number(itemRel.id) } : null
    cache.set(k, result)
    return result
  } catch {
    cache.set(k, null)
    return null
  }
}

let bundlePromise = null

async function loadBundle() {
  if (bundlePromise) return bundlePromise
  bundlePromise = (async () => {
    try {
      const res = await fetch(
        'https://raw.githubusercontent.com/Fribb/anime-lists/master/anime-list-reduced.json'
      )
      if (!res.ok) return null
      const rows = await res.json()
      const byMal = new Map()
      const byAnilist = new Map()
      const byKitsu = new Map()
      for (const r of rows) {
        if (r.mal_id != null) byMal.set(r.mal_id, r)
        if (r.anilist_id != null) byAnilist.set(r.anilist_id, r)
        if (r.kitsu_id != null) byKitsu.set(r.kitsu_id, r)
      }
      return { byMal, byAnilist, byKitsu }
    } catch {
      return null
    }
  })()
  return bundlePromise
}

function fromBundle(bundle, ids, type) {
  if (!bundle) return null
  const row =
    (ids.mal != null && bundle.byMal.get(ids.mal)) ||
    (ids.anilist != null && bundle.byAnilist.get(ids.anilist)) ||
    (ids.kitsu != null && bundle.byKitsu.get(ids.kitsu)) ||
    null
  if (!row) return null
  const out = { mal: null, anilist: null, kitsu: null }
  if (row.mal_id != null) out.mal = row.mal_id
  if (row.anilist_id != null) out.anilist = row.anilist_id
  if (row.kitsu_id != null) out.kitsu = row.kitsu_id
  return out
}

export async function resolveIds(entry) {
  const type = entry.type
  const ids = { ...entry.ids }

  if (ids.mal != null && ids.kitsu == null) {
    const m = await kitsuMappings('mal', ids.mal, type)
    if (m?.kitsu != null) ids.kitsu = m.kitsu
  }
  if (ids.anilist != null && ids.kitsu == null) {
    const m = await kitsuMappings('anilist', ids.anilist, type)
    if (m?.kitsu != null) ids.kitsu = m.kitsu
  }
  if (ids.kitsu != null && (ids.mal == null || ids.anilist == null)) {
    const m = await kitsuMappings('kitsu', ids.kitsu, type).catch(() => null)
    if (m) Object.assign(ids, m)
  }

  if (ids.mal == null || ids.anilist == null || ids.kitsu == null) {
    const bundle = await loadBundle()
    const b = fromBundle(bundle, ids, type)
    if (b) {
      if (ids.mal == null) ids.mal = b.mal
      if (ids.anilist == null) ids.anilist = b.anilist
      if (ids.kitsu == null) ids.kitsu = b.kitsu
    }
  }

  return ids
}

export async function resolveIdsBatch(entries, onProgress) {
  const out = []
  for (let i = 0; i < entries.length; i++) {
    const ids = await resolveIds(entries[i])
    out.push({ ...entries[i], ids })
    if (onProgress && i % 10 === 0) onProgress(i + 1, entries.length)
  }
  return out
}
