export const STATUS = [
  'watching',
  'completed',
  'on_hold',
  'dropped',
  'planning',
  'rewatching',
]

const ANILIST_STATUS = {
  CURRENT: 'watching',
  COMPLETED: 'completed',
  PAUSED: 'on_hold',
  DROPPED: 'dropped',
  PLANNING: 'planning',
  REPEATING: 'rewatching',
}

const MAL_STATUS = {
  watching: 'watching',
  completed: 'completed',
  on_hold: 'on_hold',
  dropped: 'dropped',
  plan_to_watch: 'planning',
}

const KITSU_STATUS = {
  current: 'watching',
  completed: 'completed',
  on_hold: 'on_hold',
  dropped: 'dropped',
  planned: 'planning',
  reconsuming: 'rewatching',
}

const MAL_STATUS_FROM_NUM = {
  1: 'watching',
  2: 'completed',
  3: 'on_hold',
  4: 'dropped',
  5: 'planning',
}

const MAL_STATUS_WORD = {
  watching: 'Watching',
  completed: 'Completed',
  on_hold: 'On-Hold',
  dropped: 'Dropped',
  planning: 'Plan to Watch',
}

const MAL_STATUS_WORD_MANGA = {
  watching: 'Reading',
  completed: 'Completed',
  on_hold: 'On-Hold',
  dropped: 'Dropped',
  planning: 'Plan to Read',
}

const MAL_SERIES_TYPE = {
  TV: 'TV',
  TV_SHORT: 'TV',
  MOVIE: 'Movie',
  SPECIAL: 'Special',
  OVA: 'OVA',
  ONA: 'ONA',
  MUSIC: 'Music',
  tv: 'TV',
  movie: 'Movie',
  ova: 'OVA',
  special: 'Special',
  ona: 'ONA',
  music: 'Music',
  drama: 'TV',
}

export function fromAniListStatus(s) {
  return ANILIST_STATUS[s] ?? null
}

export function fromMalStatus(s) {
  if (typeof s === 'number') return MAL_STATUS_FROM_NUM[s] ?? null
  return MAL_STATUS[s] ?? null
}

export function fromKitsuStatus(s) {
  return KITSU_STATUS[s] ?? null
}

// Status normalizado → palavra do export oficial do MAL
// (watching/rewatching vêm como 'watching'/'rewatching' no espaço normalizado;
//  no MAL, entrada em rewatch fica em Completed + my_rewatching=1).
export function toMalStatusWord(status, type = 'anime') {
  if (status === 'rewatching') return 'Completed'
  const map = type === 'manga' ? MAL_STATUS_WORD_MANGA : MAL_STATUS_WORD
  return map[status] ?? (type === 'manga' ? 'Plan to Read' : 'Plan to Watch')
}

// Formato/typo (AniList format, MAL media_type, Kitsu subtype) →
// series_type em maiúsculas do export oficial do MAL ('' se desconhecido).
export function toMalSeriesType(format) {
  if (!format) return ''
  return MAL_SERIES_TYPE[format] ?? ''
}

export function scoreToTen(value, scale) {
  if (value == null || value === 0) return null
  switch (scale) {
    case 'anilist':
      return Math.round((value / 10) * 10) / 10
    case 'mal':
      return value
    case 'kitsu':
      return Math.round((value / 2) * 10) / 10
    default:
      return value
  }
}

export function fuzzyToDate(obj) {
  if (!obj) return null
  if (!obj.year) return null
  return { y: obj.year, m: obj.month || 1, d: obj.day || 1 }
}

export function dateToIso(d) {
  if (!d) return ''
  const mm = String(d.m).padStart(2, '0')
  const dd = String(d.d).padStart(2, '0')
  return `${d.y}-${mm}-${dd}`
}

export function emptyEntry(type, source) {
  return {
    type,
    ids: { anilist: null, mal: null, kitsu: null },
    titles: { romaji: null, english: null, native: null, synonyms: [] },
    status: null,
    progress: 0,
    progressVolumes: null,
    score: null,
    repeat: null,
    startedAt: null,
    finishedAt: null,
    notes: null,
    format: null,
    episodes: null,
    chapters: null,
    volumes: null,
    source,
  }
}
