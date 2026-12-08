import {
  fromAniListStatus,
  scoreToTen,
  fuzzyToDate,
  emptyEntry,
} from '../normalize.js'
import { fetchWithRetry } from '../httpRetry.js'

const API_URL = 'https://graphql.anilist.co'

async function query(graphql, variables = {}) {
  const res = await fetchWithRetry(API_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({ query: graphql, variables }),
  })
  if (!res.ok) throw new Error(`AniList API: HTTP ${res.status}`)
  const json = await res.json()
  if (json.errors) throw new Error(json.errors[0]?.message || 'Erro na API')
  return json.data
}

const COLLECTION_QUERY = `
  query ($userName: String, $type: MediaType, $chunk: Int, $perChunk: Int) {
    MediaListCollection(userName: $userName, type: $type, chunk: $chunk, perChunk: $perChunk) {
      hasNextChunk
      lists {
        name
        isCustomList
        entries {
          status
          score
          progress
          progressVolumes
          repeat
          notes
          startedAt { year month day }
          completedAt { year month day }
          media {
            id
            idMal
            episodes
            chapters
            volumes
            format
            title { romaji english native }
            synonyms
          }
        }
      }
    }
  }
`

function toEntry(e, type) {
  const entry = emptyEntry(type, 'anilist')
  entry.ids.anilist = e.media.id
  entry.ids.mal = e.media.idMal ?? null
  entry.titles = {
    romaji: e.media.title.romaji,
    english: e.media.title.english,
    native: e.media.title.native,
    synonyms: e.media.synonyms || [],
  }
  entry.status = fromAniListStatus(e.status)
  entry.progress = e.progress ?? 0
  entry.progressVolumes = e.progressVolumes ?? null
  entry.score = scoreToTen(e.score, 'anilist')
  entry.repeat = e.repeat ?? null
  entry.startedAt = fuzzyToDate(e.startedAt)
  entry.finishedAt = fuzzyToDate(e.completedAt)
  entry.notes = e.notes || null
  entry.format = e.media.format || null
  entry.episodes = e.media.episodes ?? null
  entry.chapters = e.media.chapters ?? null
  entry.volumes = e.media.volumes ?? null
  return entry
}

export async function fetchList(userName, type = 'ANIME', onProgress) {
  const entries = []
  let chunk = 1
  let hasNext = true
  while (hasNext) {
    const data = await query(COLLECTION_QUERY, {
      userName,
      type,
      chunk,
      perChunk: 500,
    })
    const col = data.MediaListCollection
    if (!col) throw new Error(`AniList: usuário "${userName}" não encontrado`)
    for (const list of col.lists || []) {
      for (const e of list.entries || []) {
        entries.push(toEntry(e, type === 'ANIME' ? 'anime' : 'manga'))
      }
    }
    hasNext = !!col.hasNextChunk
    chunk += 1
    if (onProgress) onProgress(entries.length)
    if (chunk > 40) break
  }
  return entries
}
