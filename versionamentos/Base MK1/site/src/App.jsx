import { useEffect, useState } from 'react'
import Header from './components/Header'
import Home from './pages/Home'
import Search from './pages/Search'
import MediaDetail from './pages/MediaDetail'
import Sync from './pages/Sync'
import { t } from './i18n'

const THEME_KEY = 'anilink-theme'

function getInitialTheme() {
  const saved = localStorage.getItem(THEME_KEY)
  if (saved === 'light' || saved === 'dark') return saved
  return window.matchMedia?.('(prefers-color-scheme: light)').matches
    ? 'light'
    : 'dark'
}

export default function App() {
  const [view, setView] = useState('home')
  const [mediaId, setMediaId] = useState(null)
  const [theme, setTheme] = useState(getInitialTheme)

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    localStorage.setItem(THEME_KEY, theme)
  }, [theme])

  function navigate(next) {
    setView(next)
    setMediaId(null)
  }

  function openMedia(media) {
    setMediaId(media.id)
    setView('detail')
    window.scrollTo(0, 0)
  }

  return (
    <div className="app">
      <Header
        view={view}
        onNavigate={navigate}
        theme={theme}
        onToggleTheme={() =>
          setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))
        }
      />
      <main className="main">
        {view === 'home' && <Home onOpen={openMedia} />}
        {view === 'search' && <Search onOpen={openMedia} />}
        {view === 'sync' && <Sync />}
        {view === 'detail' && (
          <MediaDetail mediaId={mediaId} onBack={() => navigate('home')} />
        )}
      </main>
      <footer className="footer">
        <p>{t('poweredBy')}</p>
      </footer>
    </div>
  )
}
