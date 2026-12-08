import { toMalStatusNum, dateToIso } from '../normalize.js'

function esc(s) {
  return String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

function countByStatus(entries) {
  const c = { watching: 0, completed: 0, on_hold: 0, dropped: 0, planning: 0 }
  for (const e of entries) {
    const s = e.status === 'rewatching' ? 'watching' : e.status
    if (c[s] != null) c[s] += 1
  }
  return c
}

function animeXml(entries) {
  const c = countByStatus(entries)
  const rows = entries
    .filter((e) => e.ids.mal != null)
    .map((e) => {
      return `  <anime>
    <series_animedb_id>${e.ids.mal}</series_animedb_id>
    <series_title>${esc(e.titles.romaji || e.titles.english || '')}</series_title>
    <series_type>1</series_type>
    <series_episodes></series_episodes>
    <my_watched_episodes>${e.progress ?? 0}</my_watched_episodes>
    <my_start_date>${dateToIso(e.startedAt)}</my_start_date>
    <my_finish_date>${dateToIso(e.finishedAt)}</my_finish_date>
    <my_score>${e.score != null ? Math.round(e.score) : 0}</my_score>
    <my_status>${toMalStatusNum(e.status)}</my_status>
    <my_last_updated>${new Date().toISOString().slice(0, 10)}</my_last_updated>
    <my_tags>${esc(e.notes || '')}</my_tags>
    <update_on_import>1</update_on_import>
  </anime>`
    })
    .join('\n')

  return `<?xml version="1.0" encoding="UTF-8"?>
<myanimelist>
  <myinfo>
    <user_id>0</user_id>
    <user_name>AnimeLink</user_name>
    <user_watching>${c.watching}</user_watching>
    <user_completed>${c.completed}</user_completed>
    <user_onhold>${c.on_hold}</user_onhold>
    <user_dropped>${c.dropped}</user_dropped>
    <user_plantowatch>${c.planning}</user_plantowatch>
    <user_days_spent_watching>0</user_days_spent_watching>
  </myinfo>
${rows}
</myanimelist>
`
}

function mangaXml(entries) {
  const c = countByStatus(entries)
  const rows = entries
    .filter((e) => e.ids.mal != null)
    .map(
      (e) => `  <manga>
    <series_mangadb_id>${e.ids.mal}</series_mangadb_id>
    <series_title>${esc(e.titles.romaji || e.titles.english || '')}</series_title>
    <series_type>1</series_type>
    <series_chapters></series_chapters>
    <my_read_chapters>${e.progress ?? 0}</my_read_chapters>
    <my_read_volumes>${e.progressVolumes ?? 0}</my_read_volumes>
    <my_start_date>${dateToIso(e.startedAt)}</my_start_date>
    <my_finish_date>${dateToIso(e.finishedAt)}</my_finish_date>
    <my_score>${e.score != null ? Math.round(e.score) : 0}</my_score>
    <my_status>${toMalStatusNum(e.status)}</my_status>
    <my_last_updated>${new Date().toISOString().slice(0, 10)}</my_last_updated>
    <my_tags>${esc(e.notes || '')}</my_tags>
    <update_on_import>1</update_on_import>
  </manga>`
    )
    .join('\n')

  return `<?xml version="1.0" encoding="UTF-8"?>
<myanimelist>
  <myinfo>
    <user_id>0</user_id>
    <user_name>AnimeLink</user_name>
    <user_watching>${c.watching}</user_watching>
    <user_completed>${c.completed}</user_completed>
    <user_onhold>${c.on_hold}</user_onhold>
    <user_dropped>${c.dropped}</user_dropped>
    <user_plantowatch>${c.planning}</user_plantowatch>
    <user_days_spent_watching>0</user_days_spent_watching>
  </myinfo>
${rows}
</myanimelist>
`
}

export function buildAnimeXml(entries) {
  return animeXml(entries)
}

export function buildMangaXml(entries) {
  return mangaXml(entries)
}

export function downloadBlob(filename, blob) {
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

export function downloadText(filename, text, mime = 'application/xml') {
  downloadBlob(filename, new Blob([text], { type: `${mime};charset=utf-8` }))
}
