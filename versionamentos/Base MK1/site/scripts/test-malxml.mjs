// Smoke test do gerador XML no formato do export oficial do MAL.
// Uso: node scripts/test-malxml.mjs
import { buildAnimeXml, buildMangaXml } from '../src/sync/export/malXml.js'

const failures = []
function check(label, ok, detail) {
  console.log(`${ok ? 'OK  ' : 'FAIL'} ${label}${detail ? ` — ${detail}` : ''}`)
  if (!ok) failures.push(label)
}

function entry(over = {}) {
  return {
    type: 'anime',
    ids: { anilist: 1, mal: 100, kitsu: 1 },
    titles: { romaji: 'Test & <Title>', english: null, native: null, synonyms: [] },
    status: 'completed',
    progress: 12,
    progressVolumes: null,
    score: 8.4,
    repeat: 2,
    startedAt: { y: 2024, m: 1, d: 5 },
    finishedAt: { y: 2024, m: 2, d: 10 },
    notes: 'nota & especial',
    format: 'TV',
    episodes: 12,
    chapters: null,
    volumes: null,
    source: 'anilist',
    ...over,
  }
}

// --- Anime ---------------------------------------------------------------

const anime = [
  entry(),
  entry({ ids: { anilist: 2, mal: 101, kitsu: null }, status: 'watching', progress: 3 }),
  entry({ ids: { anilist: 3, mal: 102, kitsu: null }, status: 'on_hold', progress: 5 }),
  entry({ ids: { anilist: 4, mal: 103, kitsu: null }, status: 'dropped', progress: 1 }),
  entry({ ids: { anilist: 5, mal: 104, kitsu: null }, status: 'planning', progress: 0 }),
  entry({
    ids: { anilist: 6, mal: 105, kitsu: null },
    status: 'rewatching',
    progress: 2,
    repeat: 3,
  }),
  entry({ ids: { anilist: 7, mal: null, kitsu: null } }), // sem ID MAL -> fora
  entry({
    ids: { anilist: 8, mal: 106, kitsu: null },
    status: 'watching',
    startedAt: null,
    finishedAt: null,
    notes: null,
    format: null,
    episodes: null,
    score: null,
    repeat: null,
  }),
]
const xmlA = buildAnimeXml(anime)

check('Anime: 7 entradas (sem ID MAL fica de fora)', (xmlA.match(/<anime>/g) || []).length === 7)
check('Anime: sem status numérico', !/<my_status>\d+<\/my_status>/.test(xmlA))
check('Anime: status por palavra (Completed/Watching/On-Hold/Dropped/Plan to Watch)',
  xmlA.includes('<my_status>Completed</my_status>') &&
  xmlA.includes('<my_status>Watching</my_status>') &&
  xmlA.includes('<my_status>On-Hold</my_status>') &&
  xmlA.includes('<my_status>Dropped</my_status>') &&
  xmlA.includes('<my_status>Plan to Watch</my_status>'))
check('Anime: rewatching -> Completed + my_rewatching=1',
  (xmlA.match(/<my_status>Completed<\/my_status>/g) || []).length === 2 &&
  (xmlA.match(/<my_rewatching>1<\/my_rewatching>/g) || []).length === 1)
check('Anime: my_rewatching=0 nas demais', (xmlA.match(/<my_rewatching>0<\/my_rewatching>/g) || []).length === 6)
check('Anime: datas conhecidas em YYYY-MM-DD', xmlA.includes('<my_start_date>2024-01-05</my_start_date>'))
check('Anime: datas vazias viram 0000-00-00', xmlA.includes('<my_start_date>0000-00-00</my_start_date>'))
check('Anime: nenhuma data vazia', !/<my_start_date><\/my_start_date>/.test(xmlA) && !/<my_finish_date><\/my_finish_date>/.test(xmlA))
check('Anime: tags obrigatórias do export',
  ['<my_id>0</my_id>', '<my_rated>', '<my_storage>', '<my_comments>', '<my_times_watched>',
   '<my_rewatch_value>', '<my_priority>', '<my_rewatching_ep>0</my_rewatching_ep>',
   '<my_discuss>default</my_discuss>', '<my_sns>default</my_sns>', '<update_on_import>1</update_on_import>']
    .every((tag) => xmlA.includes(tag)))
check('Anime: sem my_last_updated (não existe no oficial)', !xmlA.includes('my_last_updated'))
check('Anime: series_type em maiúsculas (TV/Movie)', xmlA.includes('<series_type>TV</series_type>'))
check('Anime: series_episodes preenchido', xmlA.includes('<series_episodes>12</series_episodes>'))
check('Anime: my_times_watched = repeat', xmlA.includes('<my_times_watched>2</my_times_watched>'))
check('Anime: my_comments com notas escapadas', xmlA.includes('<my_comments>nota &amp; especial</my_comments>'))
check('Anime: título escapado', xmlA.includes('<series_title>Test &amp; &lt;Title&gt;</series_title>'))
check('Anime: myinfo oficial',
  xmlA.includes('<user_export_type>1</user_export_type>') &&
  xmlA.includes('<user_total_anime>7</user_total_anime>') &&
  xmlA.includes('<user_total_completed>2</user_total_completed>') &&
  xmlA.includes('<user_total_watching>2</user_total_watching>') &&
  xmlA.includes('<user_total_plantowatch>1</user_total_plantowatch>') &&
  !xmlA.includes('user_watching>'))
check('Anime: tags balanceadas (abertura/fechamento)',
  (xmlA.match(/<anime>/g) || []).length === (xmlA.match(/<\/anime>/g) || []).length &&
  (xmlA.match(/<myanimelist>/g) || []).length === (xmlA.match(/<\/myanimelist>/g) || []).length)
check('Anime: my_score inteiro (8)', xmlA.includes('<my_score>8</my_score>'))
check('Anime: score desconhecido vira 0', xmlA.includes('<my_score>0</my_score>'))

// --- Mangá ---------------------------------------------------------------

const manga = [
  entry({
    type: 'manga',
    ids: { anilist: 11, mal: 201, kitsu: 301 },
    status: 'watching',
    progress: 40,
    progressVolumes: 3,
    format: 'manga',
    chapters: 100,
    volumes: 10,
    startedAt: null,
    finishedAt: null,
  }),
  entry({
    type: 'manga',
    ids: { anilist: 12, mal: 202, kitsu: null },
    status: 'planning',
    progress: 0,
    chapters: null,
    volumes: null,
  }),
  entry({
    type: 'manga',
    ids: { anilist: 13, mal: 203, kitsu: null },
    status: 'rewatching',
    progress: 10,
    repeat: 1,
  }),
]
const xmlM = buildMangaXml(manga)

check('Mangá: 3 entradas', (xmlM.match(/<manga>/g) || []).length === 3)
check('Mangá: tags manga_mangadb_id/manga_title (não series_*)',
  xmlM.includes('<manga_mangadb_id>201</manga_mangadb_id>') &&
  xmlM.includes('<manga_title>') &&
  !xmlM.includes('series_mangadb_id') &&
  !xmlM.includes('series_title'))
check('Mangá: manga_volumes/manga_chapters', xmlM.includes('<manga_volumes>10</manga_volumes>') && xmlM.includes('<manga_chapters>100</manga_chapters>'))
check('Mangá: status por palavra (Reading/Plan to Read)',
  xmlM.includes('<my_status>Reading</my_status>') && xmlM.includes('<my_status>Plan to Read</my_status>'))
check('Mangá: rereading YES/NO', xmlM.includes('<my_rereading>YES</my_rereading>') && (xmlM.match(/<my_rereading>NO<\/my_rereading>/g) || []).length === 2)
check('Mangá: tags oficiais',
  ['<my_times_read>', '<my_scanslation_group>', '<my_retail_volumes>', '<my_priority>',
   '<my_reread_value>', '<my_discuss>YES</my_discuss>', '<my_sns>default</my_sns>', '<update_on_import>1</update_on_import>']
    .every((tag) => xmlM.includes(tag)))
check('Mangá: datas 0000-00-00', xmlM.includes('<my_start_date>0000-00-00</my_start_date>') && !/<my_start_date><\/my_start_date>/.test(xmlM))
check('Mangá: myinfo oficial',
  xmlM.includes('<user_export_type>2</user_export_type>') &&
  xmlM.includes('<user_total_manga>3</user_total_manga>') &&
  xmlM.includes('<user_total_reading>1</user_total_reading>') &&
  xmlM.includes('<user_total_plantoread>1</user_total_plantoread>') &&
  !xmlM.includes('user_plantowatch>'))
check('Mangá: sem my_last_updated', !xmlM.includes('my_last_updated'))

// --- Formato de tipo -----------------------------------------------------

const typeXml = buildAnimeXml([
  entry({ ids: { anilist: 1, mal: 1, kitsu: null }, format: 'MOVIE' }),
  entry({ ids: { anilist: 2, mal: 2, kitsu: null }, format: null, episodes: null }),
])
check('Anime: format MOVIE -> Movie', typeXml.includes('<series_type>Movie</series_type>'))
check('Anime: format desconhecido -> tag vazia', typeXml.includes('<series_type></series_type>'))

if (failures.length) {
  console.error(`\n${failures.length} check(s) falharam.`)
  process.exit(1)
}
console.log('\nTodos os checks passaram.')
