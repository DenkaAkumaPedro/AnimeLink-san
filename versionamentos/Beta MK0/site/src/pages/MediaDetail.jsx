import { useEffect, useState } from 'react'
import { fetchMediaDetail } from '../api/anilist'
import { t } from '../i18n'

const STATUS_LABELS = {
  RELEASING: 'statusReleasing',
  FINISHED: 'statusFinished',
  NOT_YET_RELEASED: 'statusNotYetReleased',
  CANCELLED: 'statusCancelled',
  HIATUS: 'statusHiatus',
}

export default function MediaDetail({ mediaId, onBack }) {
  const [media, setMedia] = useState(null)
  const [error, setError] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    setLoading(true)
    setError(null)
    fetchMediaDetail(mediaId)
      .then(setMedia)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false))
  }, [mediaId])

  if (loading) return <p className="status-msg">{t('loading')}</p>
  if (error) return <p className="status-msg error">{t('somethingWentWrong')}</p>
  if (!media) return null

  const title = media.title.userPreferred || media.title.romaji
  const studios = (media.studios?.edges || []).map((e) => e.node.name)

  return (
    <article className="detail">
      <button className="detail-back" onClick={onBack}>
        ← {t('back')}
      </button>

      {media.bannerImage && (
        <div
          className="detail-banner"
          style={{ backgroundImage: `url(${media.bannerImage})` }}
        />
      )}

      <div className="detail-header">
        <img
          className="detail-cover"
          src={media.coverImage?.large}
          alt={title}
        />
        <div className="detail-header-info">
          <h1>{title}</h1>
          {media.title.romaji !== title && (
            <p className="detail-romaji">{media.title.romaji}</p>
          )}
          <div className="detail-meta">
            {media.averageScore != null && (
              <span>★ {media.averageScore}%</span>
            )}
            {media.format && <span>{media.format}</span>}
            {media.status && <span>{t(STATUS_LABELS[media.status] || 'status')}</span>}
            {media.type === 'ANIME' && media.episodes != null && (
              <span>
                {t('episodes')}: {media.episodes}
              </span>
            )}
            {media.type === 'MANGA' && media.chapters != null && (
              <span>
                {t('chapters')}: {media.chapters}
              </span>
            )}
          </div>
          <div className="detail-tags">
            {media.genres?.map((g) => (
              <span key={g} className="detail-tag">
                {g}
              </span>
            ))}
          </div>
        </div>
      </div>

      <section className="detail-section">
        <h2>{t('synopsis')}</h2>
        <p className="detail-synopsis">
          {media.description?.replace(/<[^>]+>/g, '') || '—'}
        </p>
      </section>

      <section className="detail-section detail-facts">
        {studios.length > 0 && (
          <div>
            <h3>{t('studios')}</h3>
            <p>{studios.join(', ')}</p>
          </div>
        )}
        {media.source && (
          <div>
            <h3>{t('source')}</h3>
            <p>{media.source.replace(/_/g, ' ')}</p>
          </div>
        )}
        {media.season && media.seasonYear && (
          <div>
            <h3>{t('seasonLabel')}</h3>
            <p>
              {t(media.season.toLowerCase())} {media.seasonYear}
            </p>
          </div>
        )}
        {media.type === 'MANGA' && media.volumes != null && (
          <div>
            <h3>{t('volumes')}</h3>
            <p>{media.volumes}</p>
          </div>
        )}
      </section>
    </article>
  )
}
