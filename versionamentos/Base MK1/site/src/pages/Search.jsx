import { useEffect, useRef, useState } from 'react'
import { searchMedia } from '../api/anilist'
import { t } from '../i18n'
import MediaCard from '../components/MediaCard'

export default function Search({ onOpen }) {
  const [term, setTerm] = useState('')
  const [type, setType] = useState('ANIME')
  const [results, setResults] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const timerRef = useRef(null)

  useEffect(() => {
    if (!term.trim()) {
      setResults([])
      return
    }
    clearTimeout(timerRef.current)
    timerRef.current = setTimeout(() => {
      setLoading(true)
      setError(null)
      searchMedia(term.trim(), type)
        .then((page) => setResults(page.media || []))
        .catch((e) => setError(e.message))
        .finally(() => setLoading(false))
    }, 400)
    return () => clearTimeout(timerRef.current)
  }, [term, type])

  return (
    <div className="search">
      <div className="search-controls">
        <input
          className="search-input"
          type="search"
          value={term}
          onChange={(e) => setTerm(e.target.value)}
          placeholder={t('searchPlaceholder')}
          autoFocus
        />
        <div className="search-type">
          <button
            className={type === 'ANIME' ? 'active' : ''}
            onClick={() => setType('ANIME')}
          >
            {t('anime')}
          </button>
          <button
            className={type === 'MANGA' ? 'active' : ''}
            onClick={() => setType('MANGA')}
          >
            {t('manga')}
          </button>
        </div>
      </div>

      {loading && <p className="status-msg">{t('loading')}</p>}
      {error && <p className="status-msg error">{t('somethingWentWrong')}</p>}

      <div className="search-results">
        {results.map((m) => (
          <MediaCard key={m.id} media={m} onOpen={onOpen} />
        ))}
      </div>

      {!loading && !error && term.trim() && results.length === 0 && (
        <p className="status-msg">{t('noResults')}</p>
      )}
    </div>
  )
}
