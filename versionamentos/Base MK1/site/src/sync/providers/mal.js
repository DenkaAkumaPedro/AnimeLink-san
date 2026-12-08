import {
  fromMalStatus,
  scoreToTen,
  emptyEntry,
} from '../normalize.js'

// No navegador usa o proxy do Vite (/mal-api); em Node (testes) usa a URL direta.
const API_URL =
  typeof window === 'undefined' ? 'https://api.myanimelist.net/v2' : '/mal-api/v2'

function clientId() {
  const fromVite =
    (import.meta.env && import.meta.env.VITE_MAL_CLIENT_ID) || ''
  const fromNode =
    (typeof process !== 'undefined' &&
      process.env &&
      process.env.VITE_MAL_CLIENT_ID) ||
    ''
  return fromVite || fromNode || ''
}

async function getPaged(path, onProgress) {
  const items = []
  let offset = 0
  const limit = 1000
  for (;;) {
    const url = `${API_URL}${path}${path.includes('?') ? '&' : '?'}limit=${limit}&offset=${offset}&fields=list_status`
    const headers = { Accept: 'application/json' }
    const cid = clientId()
    if (cid) headers['X-MAL-CLIENT-ID'] = cid
    const res = await fetch(url, { headers })
    if (res.status === 401) {
      throw new Error('MAL: client_id inválido ou ausente (VITE_MAL_CLIENT_ID)')
    }
    if (!res.ok) throw new Error(`MAL API: HTTP ${res.status}`)
    const json = await res.json()
    for (const row of json.data || []) {
      items.push(row)
    }
    if (onProgress) onProgress(items.length)
    const next = json.paging?.next
    if (!next) break
    offset += limit
    if (offset > 50000) break
  }
  return items
}

function toEntry(row, type) {
  const node = row.node
  const st = row.list_status || {}
  const entry = emptyEntry(type, 'mal')
  entry.ids.mal = node.id
  entry.titles = {
    romaji: node.title,
    english: node.alternative_titles?.en || null,
    native: node.alternative_titles?.ja || null,
    synonyms: node.alternative_titles?.synonyms || [],
  }
  entry.status = fromMalStatus(st.status)
  entry.progress = st.num_episodes_watched ?? st.num_chapters_read ?? 0
  entry.progressVolumes = st.num_volumes_read ?? null
  entry.score = scoreToTen(st.score, 'mal')
  entry.repeat = st.num_times_rewatched ?? st.num_times_reread ?? null
  entry.notes = st.comments || null
  return entry
}

export async function fetchAnimeList(userName, onProgress) {
  const rows = await getPaged(
    `/users/${encodeURIComponent(userName)}/animelist`,
    onProgress
  )
  return rows.map((r) => toEntry(r, 'anime'))
}

export async function fetchMangaList(userName, onProgress) {
  const rows = await getPaged(
    `/users/${encodeURIComponent(userName)}/mangalist`,
    onProgress
  )
  return rows.map((r) => toEntry(r, 'manga'))
}

export async function fetchList(userName, type = 'anime', onProgress) {
  return type === 'manga'
    ? fetchMangaList(userName, onProgress)
    : fetchAnimeList(userName, onProgress)
}
