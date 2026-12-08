import { toMalStatusWord, toMalSeriesType, dateToIso } from '../normalize.js'

function esc(s) {
  return String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

function isoOrZero(d) {
  return dateToIso(d) || '0000-00-00'
}

function countByStatus(entries) {
  const c = { watching: 0, completed: 0, on_hold: 0, dropped: 0, planning: 0 }
  for (const e of entries) {
    // No MAL, entrada em rewatch/reread fica em Completed + flag (my_rewatching/my_rereading)
    const s = e.status === 'rewatching' ? 'completed' : e.status
    if (c[s] != null) c[s] += 1
  }
  return c
}

function animeXml(entries) {
  const rows = entries.filter((e) => e.ids.mal != null)
  const c = countByStatus(rows)
  const rowsXml = rows
    .map((e) => {
      const rewatching = e.status === 'rewatching' ? 1 : 0
      return `  <anime>
    <series_animedb_id>${e.ids.mal}</series_animedb_id>
    <series_title>${esc(e.titles.romaji || e.titles.english || '')}</series_title>
    <series_type>${esc(toMalSeriesType(e.format))}</series_type>
    <series_episodes>${e.episodes ?? ''}</series_episodes>
    <my_id>0</my_id>
    <my_watched_episodes>${e.progress ?? 0}</my_watched_episodes>
    <my_start_date>${isoOrZero(e.startedAt)}</my_start_date>
    <my_finish_date>${isoOrZero(e.finishedAt)}</my_finish_date>
    <my_rated></my_rated>
    <my_score>${e.score != null ? Math.round(e.score) : 0}</my_score>
    <my_storage></my_storage>
    <my_status>${toMalStatusWord(e.status, 'anime')}</my_status>
    <my_comments>${esc(e.notes || '')}</my_comments>
    <my_times_watched>${e.repeat ?? 0}</my_times_watched>
    <my_rewatch_value></my_rewatch_value>
    <my_priority></my_priority>
    <my_tags></my_tags>
    <my_rewatching>${rewatching}</my_rewatching>
    <my_rewatching_ep>0</my_rewatching_ep>
    <my_discuss>default</my_discuss>
    <my_sns>default</my_sns>
    <update_on_import>1</update_on_import>
  </anime>`
    })
    .join('\n')

  return `<?xml version="1.0" encoding="UTF-8"?>
<myanimelist>
  <myinfo>
    <user_id>0</user_id>
    <user_name>AnimeLink</user_name>
    <user_export_type>1</user_export_type>
    <user_total_anime>${rows.length}</user_total_anime>
    <user_total_watching>${c.watching}</user_total_watching>
    <user_total_completed>${c.completed}</user_total_completed>
    <user_total_onhold>${c.on_hold}</user_total_onhold>
    <user_total_dropped>${c.dropped}</user_total_dropped>
    <user_total_plantowatch>${c.planning}</user_total_plantowatch>
  </myinfo>
${rowsXml}
</myanimelist>
`
}

function mangaXml(entries) {
  const rows = entries.filter((e) => e.ids.mal != null)
  const c = countByStatus(rows)
  const rowsXml = rows
    .map((e) => {
      const rereading = e.status === 'rewatching' ? 'YES' : 'NO'
      return `  <manga>
    <manga_mangadb_id>${e.ids.mal}</manga_mangadb_id>
    <manga_title>${esc(e.titles.romaji || e.titles.english || '')}</manga_title>
    <manga_volumes>${e.volumes ?? ''}</manga_volumes>
    <manga_chapters>${e.chapters ?? ''}</manga_chapters>
    <my_id>0</my_id>
    <my_read_volumes>${e.progressVolumes ?? 0}</my_read_volumes>
    <my_read_chapters>${e.progress ?? 0}</my_read_chapters>
    <my_start_date>${isoOrZero(e.startedAt)}</my_start_date>
    <my_finish_date>${isoOrZero(e.finishedAt)}</my_finish_date>
    <my_scanslation_group></my_scanslation_group>
    <my_score>${e.score != null ? Math.round(e.score) : 0}</my_score>
    <my_storage></my_storage>
    <my_retail_volumes></my_retail_volumes>
    <my_status>${toMalStatusWord(e.status, 'manga')}</my_status>
    <my_comments>${esc(e.notes || '')}</my_comments>
    <my_times_read>${e.repeat ?? 0}</my_times_read>
    <my_tags></my_tags>
    <my_priority></my_priority>
    <my_reread_value></my_reread_value>
    <my_rereading>${rereading}</my_rereading>
    <my_discuss>YES</my_discuss>
    <my_sns>default</my_sns>
    <update_on_import>1</update_on_import>
  </manga>`
    })
    .join('\n')

  return `<?xml version="1.0" encoding="UTF-8"?>
<myanimelist>
  <myinfo>
    <user_id>0</user_id>
    <user_name>AnimeLink</user_name>
    <user_export_type>2</user_export_type>
    <user_total_manga>${rows.length}</user_total_manga>
    <user_total_reading>${c.watching}</user_total_reading>
    <user_total_completed>${c.completed}</user_total_completed>
    <user_total_onhold>${c.on_hold}</user_total_onhold>
    <user_total_dropped>${c.dropped}</user_total_dropped>
    <user_total_plantoread>${c.planning}</user_total_plantoread>
  </myinfo>
${rowsXml}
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
