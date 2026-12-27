import React, { useEffect, useMemo, useState } from 'react';

const RELEASES_URL = 'https://api.github.com/repos/MilPol-Simulations/MilPol-Simulations/releases?per_page=100';
const GITHUB_RELEASES_URL = 'https://github.com/MilPol-Simulations/MilPol-Simulations/releases';

const copy = {
  en: {
    eyebrow: 'MILPOL / COMMUNITY DOWNLOADS',
    title: 'FREE DOWNLOADS.',
    lead: 'A central place for free tools and community resources published by MilPol Simulations. Files are delivered directly through GitHub Releases.',
    note: 'These downloads are separate from the MilPol W-3 aircraft products.',
    search: 'Search downloads…',
    prerelease: 'Show pre-releases',
    loading: 'Loading published downloads…',
    errorTitle: 'Downloads could not be loaded',
    retry: 'Try again',
    emptyTitle: 'No downloads published yet',
    emptyText: 'When a free tool or resource is released, its files will appear here automatically.',
    github: 'View releases on GitHub',
    release: 'RELEASE',
    prereleaseTag: 'PRE-RELEASE',
    assets: 'FILES',
    download: 'DOWNLOAD',
    noAssets: 'No downloadable files are attached to this release.',
    published: 'Published',
    size: 'Size',
    releaseNotes: 'Release notes',
    noMatch: 'No downloads match that search.',
    language: 'Language',
    english: 'English',
    polish: 'Polski'
  },
  pl: {
    eyebrow: 'MILPOL / PLIKI DLA SPOŁECZNOŚCI',
    title: 'DARMOWE PLIKI.',
    lead: 'Jedno miejsce na bezpłatne narzędzia i materiały społeczności publikowane przez MilPol Simulations. Pliki są udostępniane bezpośrednio przez GitHub Releases.',
    note: 'Te pliki są niezależne od płatnych produktów lotniczych MilPol W-3.',
    search: 'Szukaj plików…',
    prerelease: 'Pokaż wersje przedpremierowe',
    loading: 'Wczytywanie opublikowanych plików…',
    errorTitle: 'Nie udało się wczytać plików',
    retry: 'Spróbuj ponownie',
    emptyTitle: 'Nie opublikowano jeszcze plików',
    emptyText: 'Gdy pojawi się bezpłatne narzędzie lub materiał, jego pliki automatycznie pojawią się tutaj.',
    github: 'Zobacz wydania na GitHub',
    release: 'WYDANIE',
    prereleaseTag: 'WERSJA PRZEDPREMIEROWA',
    assets: 'PLIKI',
    download: 'POBIERZ',
    noAssets: 'Do tego wydania nie dołączono plików do pobrania.',
    published: 'Opublikowano',
    size: 'Rozmiar',
    releaseNotes: 'Informacje o wydaniu',
    noMatch: 'Brak plików pasujących do wyszukiwania.',
    language: 'Język',
    english: 'English',
    polish: 'Polski'
  }
};

function formatSize(bytes, lang) {
  if (!Number.isFinite(bytes) || bytes < 0) return '';
  const units = ['B', 'KB', 'MB', 'GB'];
  let value = bytes;
  let unit = 0;
  while (value >= 1024 && unit < units.length - 1) {
    value /= 1024;
    unit += 1;
  }
  return `${value.toFixed(unit === 0 ? 0 : 1)} ${units[unit]}`;
}

function formatDate(value, lang) {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  return new Intl.DateTimeFormat(lang === 'pl' ? 'pl-PL' : 'en-GB', { dateStyle: 'medium' }).format(date);
}

export default function Downloads() {
  const [lang, setLang] = useState(() => {
    try { return window.localStorage.getItem('milpol-language') === 'pl' ? 'pl' : 'en'; }
    catch { return 'en'; }
  });
  const [releases, setReleases] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [query, setQuery] = useState('');
  const [showPrereleases, setShowPrereleases] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);
  const t = copy[lang];

  useEffect(() => {
    document.title = (lang === 'pl' ? 'Darmowe pliki' : 'Free Downloads') + ' · MilPol Simulations';
    try { window.localStorage.setItem('milpol-language', lang); } catch { /* Storage is optional. */ }
  }, [lang]);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError('');
    fetch(RELEASES_URL, {
      headers: { Accept: 'application/vnd.github+json' },
      signal: controller.signal
    })
      .then(async response => {
        if (!response.ok) {
          if (response.status === 403 || response.status === 429) throw new Error('GitHub is temporarily limiting requests. Please try again shortly.');
          throw new Error(`GitHub returned HTTP ${response.status}.`);
        }
        return response.json();
      })
      .then(data => {
        if (!Array.isArray(data)) throw new Error('GitHub returned an unexpected response.');
        setReleases(data.filter(release => !release.draft));
        setLoading(false);
      })
      .catch(err => {
        if (err.name !== 'AbortError') {
          setError(err.message || 'An unexpected error occurred.');
          setLoading(false);
        }
      });
    return () => controller.abort();
  }, [refreshKey]);

  const visibleReleases = useMemo(() => {
    const term = query.trim().toLowerCase();
    return releases.filter(release => {
      if (!showPrereleases && release.prerelease) return false;
      if (!term) return true;
      const haystack = [
        release.name, release.tag_name, release.body,
        ...(release.assets || []).map(asset => asset.name)
      ].filter(Boolean).join(' ').toLowerCase();
      return haystack.includes(term);
    });
  }, [releases, query, showPrereleases]);

  return (
    <main className="mp-downloads mp-modern-main">
      <header className="mp-downloads-hero">
        <div>
          <div className="mp-kicker">{t.eyebrow}</div>
          <h1>{t.title}</h1>
          <p className="mp-lead">{t.lead}</p>
          <p className="mp-downloads-note">{t.note}</p>
        </div>
        <div className="mp-downloads-language" aria-label={t.language}>
          <span>{t.language}</span>
          <button type="button" className={lang === 'en' ? 'is-active' : ''} aria-pressed={lang === 'en'} onClick={() => setLang('en')}>{t.english}</button>
          <button type="button" className={lang === 'pl' ? 'is-active' : ''} aria-pressed={lang === 'pl'} onClick={() => setLang('pl')}>{t.polish}</button>
        </div>
      </header>

      <section className="mp-downloads-section" aria-label={t.eyebrow}>
        <div className="mp-downloads-toolbar">
          <label className="mp-downloads-search">
            <span className="mp-sr-only">{t.search}</span>
            <input type="search" value={query} onChange={event => setQuery(event.target.value)} placeholder={t.search}/>
          </label>
          <label className="mp-downloads-prerelease">
            <input type="checkbox" checked={showPrereleases} onChange={event => setShowPrereleases(event.target.checked)}/>
            <span>{t.prerelease}</span>
          </label>
        </div>

        {loading && <div className="mp-downloads-state" role="status">{t.loading}</div>}

        {!loading && error && (
          <div className="mp-downloads-state mp-downloads-error" role="alert">
            <h2>{t.errorTitle}</h2>
            <p>{error}</p>
            <button type="button" onClick={() => setRefreshKey(value => value + 1)}>{t.retry}</button>
          </div>
        )}

        {!loading && !error && releases.length === 0 && (
          <div className="mp-downloads-state">
            <h2>{t.emptyTitle}</h2>
            <p>{t.emptyText}</p>
            <a className="mp-downloads-secondary-link" href={GITHUB_RELEASES_URL} target="_blank" rel="noreferrer">{t.github}</a>
          </div>
        )}

        {!loading && !error && releases.length > 0 && visibleReleases.length === 0 && (
          <div className="mp-downloads-state"><p>{t.noMatch}</p></div>
        )}

        {!loading && !error && visibleReleases.length > 0 && (
          <div className="mp-downloads-grid">
            {visibleReleases.map(release => (
              <article className="mp-download-card" key={release.id}>
                <div className="mp-download-card-top">
                  <span className="mp-download-tag">{release.prerelease ? t.prereleaseTag : t.release}</span>
                  <span className="mp-download-version">{release.tag_name}</span>
                </div>
                <h2>{release.name || release.tag_name}</h2>
                <div className="mp-download-meta">
                  {release.published_at && <span>{t.published}: {formatDate(release.published_at, lang)}</span>}
                  <a href={release.html_url} target="_blank" rel="noreferrer">{t.releaseNotes}</a>
                </div>
                {release.body && <p className="mp-download-description">{release.body}</p>}
                <div className="mp-download-assets">
                  <div className="mp-download-assets-heading">{t.assets} <span>{release.assets?.length || 0}</span></div>
                  {release.assets?.length ? release.assets.map(asset => (
                    <div className="mp-download-asset" key={asset.id}>
                      <div className="mp-download-file">
                        <strong>{asset.name}</strong>
                        <span>{t.size}: {formatSize(asset.size, lang)}</span>
                      </div>
                      <a className="mp-download-button" href={asset.browser_download_url} target="_blank" rel="noreferrer">{t.download}</a>
                    </div>
                  )) : <p className="mp-muted">{t.noAssets}</p>}
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
      <div className="mp-downloads-footer-link">
        <a href={GITHUB_RELEASES_URL} target="_blank" rel="noreferrer">{t.github} ↗</a>
      </div>
    </main>
  );
}
