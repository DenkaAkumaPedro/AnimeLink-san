const API_URL = 'https://graphql.anilist.co'

async function query(graphql, variables = {}) {
  const res = await fetch(API_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({ query: graphql, variables }),
  })
  if (!res.ok) throw new Error(`AniList API: HTTP ${res.status}`)
  const json = await res.json()
  if (json.errors) throw new Error(json.errors[0]?.message || 'Erro na API')
  return json.data
}

const HOME_MEDIA_FRAGMENT = `
  id
  type
  format
  status
  description(asHtml: false)
  episodes
  chapters
  averageScore
  genres
  startDate { year month day }
  title { romaji english native userPreferred }
  coverImage { large medium }
  bannerImage
`

export async function fetchHomeData() {
  const now = new Date()
  const season = ['WINTER', 'SPRING', 'SUMMER', 'FALL'][Math.floor(now.getMonth() / 3)]
  const data = await query(
    `
    query ($season: MediaSeason, $seasonYear: Int) {
      trendingAnime: Page(page: 1, perPage: 10) {
        media(type: ANIME, sort: [TRENDING_DESC], isAdult: false) {
          ${HOME_MEDIA_FRAGMENT}
        }
      }
      trendingManga: Page(page: 1, perPage: 10) {
        media(type: MANGA, sort: [TRENDING_DESC], isAdult: false) {
          ${HOME_MEDIA_FRAGMENT}
        }
      }
      seasonalAnime: Page(page: 1, perPage: 10) {
        media(type: ANIME, sort: [TRENDING_DESC], season: $season, seasonYear: $seasonYear, isAdult: false) {
          ${HOME_MEDIA_FRAGMENT}
        }
      }
    }
    `,
    { season, seasonYear: now.getFullYear() }
  )
  return {
    trendingAnime: data.trendingAnime.media,
    trendingManga: data.trendingManga.media,
    seasonalAnime: data.seasonalAnime.media,
  }
}

export async function searchMedia(search, type = 'ANIME', page = 1) {
  const data = await query(
    `
    query ($search: String, $type: MediaType, $page: Int) {
      Page(page: $page, perPage: 20) {
        pageInfo { currentPage lastPage hasNextPage }
        media(search: $search, type: $type, sort: [SEARCH_MATCH], isAdult: false) {
          ${HOME_MEDIA_FRAGMENT}
        }
      }
    }
    `,
    { search, type, page }
  )
  return data.Page
}

export async function fetchMediaDetail(id) {
  const data = await query(
    `
    query ($id: Int) {
      Media(id: $id) {
        ${HOME_MEDIA_FRAGMENT}
        meanScore
        popularity
        favourites
        source
        season
        seasonYear
        duration
        volumes
        status(version: 2)
        studios(isMain: true) { edges { node { name } } }
        genres
        synonyms
        nextAiringEpisode { episode airingAt }
      }
    }
    `,
    { id }
  )
  return data.Media
}
