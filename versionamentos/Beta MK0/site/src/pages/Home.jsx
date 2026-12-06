import { useEffect, useState } from 'react'
import { fetchHomeData } from '../api/anilist'
import { t } from '../i18n'
import MediaCard from '../components/MediaCard'

function MediaRow({ title, items, onOpen }) {
  if (!items?.length) return null
  return (
    <section className="media-row">
      <h2>{title}</h2>
      <div className="media-row-cards">
        {items.map((m) => (
          <MediaCard key={m.id} media={m} onOpen={onOpen} />
        ))}
      </div>
    </section>
  )
}

export default function Home({ onOpen }) {
  const [data, setData] = useState(null)
  const [error, setError] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchHomeData()
      .then(setData)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false))
  }, [])

  if (loading) return <p className="status-msg">{t('loading')}</p>
  if (error) return <p className="status-msg error">{t('somethingWentWrong')}</p>

  return (
    <div className="home">
      <MediaRow title={t('trendingAnimeRightNow')} items={data.trendingAnime} onOpen={onOpen} />
      <MediaRow title={t('trendingMangaRightNow')} items={data.trendingManga} onOpen={onOpen} />
      <MediaRow title={`${t('seasonal')} — ${t('anime')}`} items={data.seasonalAnime} onOpen={onOpen} />
    </div>
  )
}
