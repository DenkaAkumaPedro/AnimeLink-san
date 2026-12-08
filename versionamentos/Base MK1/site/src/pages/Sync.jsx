import { useState } from 'react'
import { t } from '../i18n'
import * as anilist from '../sync/providers/anilist'
import * as mal from '../sync/providers/mal'
import * as kitsu from '../sync/providers/kitsu'
import { resolveIdsBatch } from '../sync/mapping'
import { compareLists } from '../sync/compare'
import { buildReport, reasonKey } from '../sync/report'
import { buildAnimeXml, buildMangaXml, downloadText, downloadBlob } from '../sync/export/malXml'
import { buildDiffCsv } from '../sync/export/diffCsv'
import { buildSpreadsheetCsv, buildSpreadsheetXlsx } from '../sync/export/spreadsheet'

const SITES = ['anilist', 'mal', 'kitsu']

const MAL_CLIENT_ID = (import.meta.env && import.meta.env.VITE_MAL_CLIENT_ID) || ''

function StatusBadge({ label }) {
  return <span className="sync-badge">{label}</span>
}

export default function Sync() {
  const [usernames, setUsernames] = useState({ anilist: '', mal: '', kitsu: '' })
  const [active, setActive] = useState({ anilist: true, mal: true, kitsu: true })
  const [phase, setPhase] = useState('idle') // idle | fetching | mapping | comparing | done | error
  const [progress, setProgress] = useState('')
  const [error, setError] = useState(null)
  const [lists, setLists] = useState(null)
  const [result, setResult] = useState(null)
  const [report, setReport] = useState(null)
  const [tab, setTab] = useState('summary')
  const [exportMsg, setExportMsg] = useState(null)

  function toggleSite(site) {
    setActive((prev) => ({ ...prev, [site]: !prev[site] }))
  }

  function setUsername(site, value) {
    setUsernames((prev) => ({ ...prev, [site]: value }))
  }

  async function run() {
    setError(null)
    setLists(null)
    setResult(null)
    setReport(null)
    setExportMsg(null)
    setTab('summary')

    const enabled = SITES.filter((s) => active[s])
    if (enabled.length < 2) {
      setError(t('syncNeedTwoSites'))
      setPhase('error')
      return
    }
    for (const s of enabled) {
      if (!usernames[s].trim()) {
        setError(t('syncNeedUsername').replace('{site}', t('site_' + s)))
        setPhase('error')
        return
      }
    }

    try {
      setPhase('fetching')
      const fetched = { anilist: [], mal: [], kitsu: [] }

      for (const site of enabled) {
        const user = usernames[site].trim()
        for (const type of ['anime', 'manga']) {
          setProgress(
            t('syncFetching')
              .replace('{site}', t('site_' + site))
              .replace('{type}', t(type))
          )
          const provider =
            site === 'anilist' ? anilist : site === 'mal' ? mal : kitsu
          const listType = site === 'anilist' ? (type === 'anime' ? 'ANIME' : 'MANGA') : type
          let entries
          try {
            entries = await provider.fetchList(user, listType, (n) =>
              setProgress(
                t('syncFetchingCount')
                  .replace('{site}', t('site_' + site))
                  .replace('{type}', t(type))
                  .replace('{n}', String(n))
              )
            )
          } catch (e) {
            const msg =
              e?.message === 'Failed to fetch'
                ? t('syncNetworkError').replace('{site}', t('site_' + site))
                : `${t('site_' + site)}: ${e.message}`
            throw new Error(msg)
          }
          fetched[site] = fetched[site].concat(entries)
        }
      }

      setPhase('mapping')
      for (const site of enabled) {
        setProgress(
          t('syncMapping').replace('{site}', t('site_' + site))
        )
        fetched[site] = await resolveIdsBatch(fetched[site], (i, total) =>
          setProgress(
            t('syncMappingCount')
              .replace('{site}', t('site_' + site))
              .replace('{i}', String(i))
              .replace('{total}', String(total))
          )
        )
      }

      setPhase('comparing')
      setProgress(t('syncComparing'))
      const cmp = compareLists({
        anilist: active.anilist ? fetched.anilist : null,
        mal: active.mal ? fetched.mal : null,
        kitsu: active.kitsu ? fetched.kitsu : null,
      })
      const rep = buildReport(cmp, fetched, enabled)

      setLists(fetched)
      setResult(cmp)
      setReport(rep)
      setPhase('done')
      setProgress('')
    } catch (e) {
      setError(
        `${e.message || String(e)} ${t('syncTryAgain')}`.trim()
      )
      setPhase('error')
      setProgress('')
    }
  }

  function mergedWithMalId() {
    const entries = [
      ...(lists.anilist || []),
      ...(lists.mal || []),
      ...(lists.kitsu || []),
    ]
    const seen = new Set()
    const merged = []
    for (const e of entries) {
      if (e.ids.mal == null) continue
      const k = `mal:${e.ids.mal}`
      if (seen.has(k)) continue
      seen.add(k)
      merged.push(e)
    }
    return merged
  }

  function saveText(name, mime, builder) {
    try {
      downloadText(name, builder(), mime)
      setExportMsg({ type: 'ok', text: t('syncDownloadOk').replace('{name}', name) })
    } catch (e) {
      setExportMsg({
        type: 'error',
        text: t('syncDownloadError').replace('{msg}', e?.message || String(e)),
      })
    }
  }

  async function saveBlob(name, builder) {
    try {
      downloadBlob(name, await builder())
      setExportMsg({ type: 'ok', text: t('syncDownloadOk').replace('{name}', name) })
    } catch (e) {
      setExportMsg({
        type: 'error',
        text: t('syncDownloadError').replace('{msg}', e?.message || String(e)),
      })
    }
  }

  function downloadAnimeXml() {
    const merged = mergedWithMalId()
    saveText('animelink-anime.xml', 'application/xml', () =>
      buildAnimeXml(merged.filter((e) => e.type === 'anime'))
    )
  }

  function downloadMangaXml() {
    const merged = mergedWithMalId()
    saveText('animelink-manga.xml', 'application/xml', () =>
      buildMangaXml(merged.filter((e) => e.type === 'manga'))
    )
  }

  function downloadDiff() {
    saveText('animelink-diff.csv', 'text/csv', () => buildDiffCsv(result))
  }

  function downloadSpreadsheetCsv() {
    saveText('animelink-planilha.csv', 'text/csv', () =>
      buildSpreadsheetCsv(lists, result, report)
    )
  }

  function downloadSpreadsheetXlsx() {
    saveBlob('animelink-planilha.xlsx', () => buildSpreadsheetXlsx(lists, result, report))
  }

  const busy = phase === 'fetching' || phase === 'mapping' || phase === 'comparing'

  return (
    <div className="sync">
      <h1>{t('syncTitle')}</h1>
      <p className="sync-intro">{t('syncIntro')}</p>

      <div className="sync-form">
        {SITES.map((site) => (
          <div className="sync-site" key={site}>
            <label className="sync-site-toggle">
              <input
                type="checkbox"
                checked={active[site]}
                onChange={() => toggleSite(site)}
              />
              <span>{t('site_' + site)}</span>
            </label>
            <input
              className="search-input"
              type="text"
              placeholder={t('syncUsernamePlaceholder').replace('{site}', t('site_' + site))}
              value={usernames[site]}
              disabled={!active[site] || busy}
              onChange={(e) => setUsername(site, e.target.value)}
            />
            {site === 'mal' && (
              <div className="sync-mal-help">
                {!MAL_CLIENT_ID && (
                  <p className="sync-mal-warning">{t('syncMalMissing')}</p>
                )}
                <details>
                  <summary>{t('syncMalHelpToggle')}</summary>
                  <ol>
                    <li>{t('syncMalStep1')}</li>
                    <li>{t('syncMalStep2')}</li>
                    <li>{t('syncMalStep3')}</li>
                    <li>{t('syncMalStep4')}</li>
                    <li>{t('syncMalStep5')}</li>
                    <li>{t('syncMalStep6')}</li>
                  </ol>
                  <a href="https://myanimelist.net/apiconfig" target="_blank" rel="noreferrer">
                    myanimelist.net/apiconfig
                  </a>
                </details>
              </div>
            )}
          </div>
        ))}
        <button className="sync-run" onClick={run} disabled={busy}>
          {busy ? t('syncWorking') : t('syncRun')}
        </button>
      </div>

      {progress && <p className="sync-progress">{progress}</p>}
      {error && <p className="status-msg error">{error}</p>}

      {phase === 'done' && result && (
        <div className="sync-results">
          <div className="sync-tabs">
            <button className={tab === 'summary' ? 'active' : ''} onClick={() => setTab('summary')}>
              {t('syncTabSummary')}
            </button>
            <button className={tab === 'diff' ? 'active' : ''} onClick={() => setTab('diff')}>
              {t('syncTabDiff')}
            </button>
            <button className={tab === 'report' ? 'active' : ''} onClick={() => setTab('report')}>
              {t('syncTabReport')}
            </button>
            <button className={tab === 'export' ? 'active' : ''} onClick={() => setTab('export')}>
              {t('syncTabExport')}
            </button>
          </div>

          {tab === 'summary' && (
            <div className="sync-panel">
              <div className="sync-counts">
                {SITES.filter((s) => active[s]).map((s) => (
                  <div className="sync-count" key={s}>
                    <strong>{t('site_' + s)}</strong>
                    <span>{result.counts[s]}</span>
                  </div>
                ))}
              </div>
              {['anime', 'manga'].map((type) => (
                <div className="sync-type-block" key={type}>
                  <h3>{t(type)}</h3>
                  <ul className="sync-summary-list">
                    <li>
                      {t('syncIdentical')}: <strong>{result[type].identical}</strong>
                    </li>
                    {(() => {
                      const two = result[type].twoSite || {}
                      const parts = ['anilist+mal', 'anilist+kitsu', 'mal+kitsu']
                        .filter((p) => two[p])
                        .map(
                          (p) =>
                            `${p
                              .split('+')
                              .map((s) => (s === 'mal' ? 'MAL' : s === 'anilist' ? 'AniList' : 'Kitsu'))
                              .join('+')} ${two[p]}`
                        )
                      if (parts.length === 0) return null
                      return (
                        <li>
                          {t('syncTwoSite')}: <strong>{parts.join(' · ')}</strong>
                        </li>
                      )
                    })()}
                    <li>
                      {t('syncOnlyIn')}:{' '}
                      <strong>
                        AniList {result[type].onlyIn.anilist.length} · MAL{' '}
                        {result[type].onlyIn.mal.length} · Kitsu{' '}
                        {result[type].onlyIn.kitsu.length}
                      </strong>
                    </li>
                    <li>
                      {t('syncStatusDiff')}: <strong>{result[type].statusDiff.length}</strong>
                    </li>
                    <li>
                      {t('syncProgressDiff')}: <strong>{result[type].progressDiff.length}</strong>
                    </li>
                    <li>
                      {t('syncScoreDiff')}: <strong>{result[type].scoreDiff.length}</strong>
                    </li>
                    <li>
                      {t('syncUnmapped')}: <strong>{result[type].unmapped.length}</strong>
                    </li>
                  </ul>
                </div>
              ))}
            </div>
          )}

          {tab === 'diff' && (
            <div className="sync-panel">
              {['anime', 'manga'].map((type) => {
                const r = result[type]
                const rows = [
                  ...r.statusDiff.map((d) => ({ ...d, field: 'status' })),
                  ...r.progressDiff.map((d) => ({ ...d, field: 'progress' })),
                  ...r.scoreDiff.map((d) => ({ ...d, field: 'score' })),
                ]
                return (
                  <div className="sync-type-block" key={type}>
                    <h3>
                      {t(type)} — {rows.length}
                    </h3>
                    {rows.length === 0 ? (
                      <p className="sync-muted">{t('syncNoDiff')}</p>
                    ) : (
                      <table className="sync-table">
                        <thead>
                          <tr>
                            <th>{t('syncField')}</th>
                            <th>{t('syncTitleCol')}</th>
                            <th>AniList</th>
                            <th>MAL</th>
                            <th>Kitsu</th>
                          </tr>
                        </thead>
                        <tbody>
                          {rows.slice(0, 200).map((d, i) => (
                            <tr key={i}>
                              <td>{t('syncField_' + d.field)}</td>
                              <td className="sync-cell-title">{d.title}</td>
                              <td>{d.values.anilist ?? '—'}</td>
                              <td>{d.values.mal ?? '—'}</td>
                              <td>{d.values.kitsu ?? '—'}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    )}
                    {rows.length > 200 && (
                      <p className="sync-muted">{t('syncTruncated').replace('{n}', '200')}</p>
                    )}
                  </div>
                )
              })}
            </div>
          )}

          {tab === 'report' && report && (
            <div className="sync-panel">
              <div className="sync-reason-counts">
                {Object.entries(report.byCode)
                  .filter(([, n]) => n > 0)
                  .map(([code, n]) => (
                    <StatusBadge key={code} label={`${t(reasonKey(code))}: ${n}`} />
                  ))}
              </div>
              {report.items.length === 0 ? (
                <p className="sync-muted">{t('syncReportEmpty')}</p>
              ) : (
                <table className="sync-table">
                  <thead>
                    <tr>
                      <th>{t('syncType')}</th>
                      <th>{t('syncTitleCol')}</th>
                      <th>{t('syncReason')}</th>
                      <th>{t('syncDetail')}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {report.items.slice(0, 300).map((it, i) => (
                      <tr key={i}>
                        <td>{t(it.type)}</td>
                        <td className="sync-cell-title">{it.title}</td>
                        <td>{t(reasonKey(it.code))}</td>
                        <td className="sync-muted">
                          {typeof it.detail === 'object'
                            ? JSON.stringify(it.detail)
                            : String(it.detail ?? '')}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          )}

          {tab === 'export' && (
            <div className="sync-panel">
              <p className="sync-intro">{t('syncExportHelp')}</p>
              <p className="sync-intro">{t('syncExportSpreadsheetHelp')}</p>
              {exportMsg && (
                <p
                  className={
                    'sync-export-msg ' + (exportMsg.type === 'error' ? 'error' : 'ok')
                  }
                >
                  {exportMsg.text}
                </p>
              )}
              <div className="sync-export-actions">
                <button className="sync-run" onClick={downloadAnimeXml}>
                  {t('syncDownloadAnimeXml')}
                </button>
                <button className="sync-run" onClick={downloadMangaXml}>
                  {t('syncDownloadMangaXml')}
                </button>
                <button className="sync-run secondary" onClick={downloadDiff}>
                  {t('syncDownloadDiff')}
                </button>
                <button className="sync-run secondary" onClick={downloadSpreadsheetCsv}>
                  {t('syncDownloadCsv')}
                </button>
                <button className="sync-run secondary" onClick={downloadSpreadsheetXlsx}>
                  {t('syncDownloadXlsx')}
                </button>
              </div>
              <div className="sync-import-links">
                <h3>{t('syncWhereImport')}</h3>
                <ul>
                  <li>
                    <a href="https://myanimelist.net/import.php" target="_blank" rel="noreferrer">
                      MAL
                    </a>
                  </li>
                  <li>
                    <span>AniList → Settings → Import → MyAnimeList</span>
                  </li>
                  <li>
                    <a href="https://kitsu.io/settings/imports" target="_blank" rel="noreferrer">
                      Kitsu
                    </a>
                  </li>
                </ul>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
