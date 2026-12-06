import { t } from '../i18n'

export default function Header({ view, onNavigate, theme, onToggleTheme }) {
  return (
    <header className="header">
      <div className="header-brand" onClick={() => onNavigate('home')}>
        <span className="header-logo">AL</span>
        <span className="header-title">AnimeLink-san</span>
      </div>
      <nav className="header-nav">
        <button
          className={view === 'home' ? 'active' : ''}
          onClick={() => onNavigate('home')}
        >
          {t('home')}
        </button>
        <button
          className={view === 'search' ? 'active' : ''}
          onClick={() => onNavigate('search')}
        >
          {t('search')}
        </button>
        <button
          className={view === 'sync' ? 'active' : ''}
          onClick={() => onNavigate('sync')}
        >
          {t('sync')}
        </button>
      </nav>
      <button className="theme-toggle" onClick={onToggleTheme} title="Tema">
        {theme === 'dark' ? '☀️' : '🌙'}
      </button>
    </header>
  )
}
