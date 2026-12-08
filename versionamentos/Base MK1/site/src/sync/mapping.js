const KITSU_API = 'https://kitsu.io/api/edge'

const BUNDLE_URL =
  'https://raw.githubusercontent.com/Fribb/anime-lists/master/anime-list-mini.json'

const EXTERNAL_SITE = {
  mal_anime: 'myanimelist/anime',
  mal_manga: 'myanimelist/manga',
  anilist_anime: 'anilist/anime',
  anilist_manga: 'anilist/manga',
}

const KITSU_HEADERS = {
  Accept: 'application/vnd.api+json',
  'Content-Type': 'application/vnd.api+json',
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
    const res = await fetch(url, { headers: KITSU_HEADERS })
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

async function reverseMappings(kitsuId, type) {
  const k = keyOf('kitsu', kitsuId, type)
  if (cache.has(k)) return cache.get(k)
  const url = `${KITSU_API}/${type}/${kitsuId}/mappings`
  try {
    const res = await fetch(url, { headers: KITSU_HEADERS })
    if (!res.ok) {
      cache.set(k, null)
      return null
    }
    const json = await res.json()
    const out = { mal: null, anilist: null }
    for (const row of json?.data || []) {
      const site = row?.attributes?.externalSite
      const extId = row?.attributes?.externalId
      if (extId == null) continue
      if (site === `myanimelist/${type}`) out.mal = Number(extId)
      else if (site === `anilist/${type}`) out.anilist = Number(extId)
    }
    const result = out.mal != null || out.anilist != null ? out : null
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
      const res = await fetch(BUNDLE_URL)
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
  if (!bundle || type !== 'anime') return null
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
  // Com o kitsu em mãos, completa mal/anilist que faltarem (essencial no mangá,
  // onde o bundle de anime não cobre).
  if (ids.kitsu != null && (ids.mal == null || ids.anilist == null)) {
    const m = await reverseMappings(ids.kitsu, type)
    if (m) {
      if (ids.mal == null && m.mal != null) ids.mal = m.mal
      if (ids.anilist == null && m.anilist != null) ids.anilist = m.anilist
    }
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

export async function resolveIdsBatch(entries, onProgress, concurrency = 5) {
  const out = new Array(entries.length)
  let next = 0
  let done = 0

  async function worker() {
    for (;;) {
      const i = next++
      if (i >= entries.length) return
      out[i] = { ...entries[i], ids: await resolveIds(entries[i]) }
      done += 1
      if (onProgress && done % 10 === 0) onProgress(done, entries.length)
    }
  }

  const workers = []
  const n = Math.min(concurrency, entries.length)
  for (let i = 0; i < n; i++) workers.push(worker())
  await Promise.all(workers)
  if (onProgress) onProgress(entries.length, entries.length)
  return out
}
