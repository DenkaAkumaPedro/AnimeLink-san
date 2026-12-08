import {
  fromKitsuStatus,
  scoreToTen,
  fuzzyToDate,
  emptyEntry,
} from '../normalize.js'
import { fetchWithRetry } from '../httpRetry.js'

const API_URL = 'https://kitsu.io/api/edge'

const HEADERS = {
  Accept: 'application/vnd.api+json',
  'Content-Type': 'application/vnd.api+json',
}

async function getJson(url) {
  const res = await fetchWithRetry(url, { headers: HEADERS })
  if (res.status === 404) return null
  if (!res.ok) throw new Error(`Kitsu API: HTTP ${res.status}`)
  return res.json()
}

export async function resolveUserId(userName) {
  const url = `${API_URL}/users?filter[name]=${encodeURIComponent(userName)}`
  const json = await getJson(url)
  const row = json?.data?.[0]
  if (!row) throw new Error(`Kitsu: usuário "${userName}" não encontrado`)
  return row.id
}

function parseDate(s) {
  if (!s) return null
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(s)
  if (!m) return null
  return { y: +m[1], m: +m[2], d: +m[3] }
}

function buildIndex(json) {
  const map = new Map()
  for (const inc of json?.included || []) {
    if (inc.type === 'anime' || inc.type === 'manga') {
      map.set(`${inc.type}:${inc.id}`, inc)
    }
  }
  return map
}

function toEntry(row, included, type) {
  const a = row.attributes || {}
  const mediaRelId = row.relationships?.[type]?.data?.id
  const media = included.get(`${type}:${mediaRelId}`)
  const mediaAttrs = media?.attributes || {}
  const entry = emptyEntry(type, 'kitsu')
  entry.ids.kitsu = mediaRelId != null ? Number(mediaRelId) : null
  const t = mediaAttrs.titles || {}
  entry.titles = {
    romaji: mediaAttrs.canonicalTitle || t.en_jp || t.ja_jp || null,
    english: t.en || null,
    native: t.ja_jp || null,
    synonyms: [],
  }
  entry.status = fromKitsuStatus(a.status)
  entry.progress = a.progress ?? 0
  entry.progressVolumes = a.volumesOwned ?? null
  entry.score = scoreToTen(a.ratingTwenty, 'kitsu')
  entry.repeat = a.reconsumeCount ?? null
  entry.startedAt = parseDate(a.startedAt)
  entry.finishedAt = parseDate(a.finishedAt)
  entry.notes = a.notes || null
  entry.format = mediaAttrs.subtype || null
  entry.episodes = mediaAttrs.episodeCount ?? null
  entry.chapters = mediaAttrs.chapterCount ?? null
  entry.volumes = mediaAttrs.volumeCount ?? null
  return entry
}

async function fetchLibrary(userId, type, onProgress) {
  const filterType = type === 'manga' ? 'manga' : 'anime'
  let url =
    `${API_URL}/library-entries` +
    `?filter[user_id]=${userId}&filter[kind]=${filterType}` +
    `&include=${type}&page[limit]=500`
  const entries = []
  for (;;) {
    const json = await getJson(url)
    if (!json) break
    const included = buildIndex(json)
    for (const row of json.data || []) {
      entries.push(toEntry(row, included, type))
    }
    if (onProgress) onProgress(entries.length)
    const next = json.links?.next
    if (!next) break
    url = next
    if (entries.length > 50000) break
  }
  return entries
}

export async function fetchList(userName, type = 'anime', onProgress) {
  const userId = await resolveUserId(userName)
  return fetchLibrary(userId, type, onProgress)
}
