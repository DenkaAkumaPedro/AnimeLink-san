import { t } from '../i18n'

const STATUS_LABELS = {
  RELEASING: 'statusReleasing',
  FINISHED: 'statusFinished',
  NOT_YET_RELEASED: 'statusNotYetReleased',
  CANCELLED: 'statusCancelled',
  HIATUS: 'statusHiatus',
}

export default function MediaCard({ media, onOpen }) {
  const title = media.title.userPreferred || media.title.romaji
  const statusKey = STATUS_LABELS[media.status]

  return (
    <article className="media-card" onClick={() => onOpen(media)}>
      <img
        className="media-card-cover"
        src={media.coverImage?.large || media.coverImage?.medium}
        alt={title}
        loading="lazy"
      />
      <div className="media-card-info">
        <h3 className="media-card-title" title={title}>
          {title}
        </h3>
        <div className="media-card-meta">
          {media.averageScore != null && (
            <span className="media-card-score">★ {media.averageScore}%</span>
          )}
          {media.format && <span className="media-card-format">{media.format}</span>}
          {statusKey && <span className="media-card-status">{t(statusKey)}</span>}
        </div>
      </div>
    </article>
  )
}
