import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import Loader from '../components/Loader.jsx'
import ErrorMessage from '../components/ErrorMessage.jsx'
import Trailer from '../components/Trailer.jsx'
import {
  getMovieDetails,
  getMovieVideos,
  getMovieWatchProviders,
  pickYouTubeTrailer,
} from '../services/tmdb.js'
import { isFavorite, toggleFavorite } from '../services/favorites.js'

function resolveWatchProviderData(results) {
  if (!results || typeof results !== 'object') return null
  const preferred = ['US', 'GB', 'IN']

  for (const region of preferred) {
    if (results[region]) return results[region]
  }

  const firstKey = Object.keys(results)[0]
  return firstKey ? results[firstKey] : null
}

export default function MovieDetails() {
  const { id } = useParams()

  const [movie, setMovie] = useState(null)
  const [youtubeEmbedUrl, setYoutubeEmbedUrl] = useState(null)
  const [watchProviderData, setWatchProviderData] = useState(null)
  const [activeTab, setActiveTab] = useState('trailer')

  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const [favorite, setFavorite] = useState(false)

  useEffect(() => {
    const ac = new AbortController()

    async function load() {
      setLoading(true)
      setError(null)
      setYoutubeEmbedUrl(null)
      setWatchProviderData(null)
      try {
        const [details, videos, providers] = await Promise.all([
          getMovieDetails(id, { signal: ac.signal }),
          getMovieVideos(id, { signal: ac.signal }),
          getMovieWatchProviders(id, { signal: ac.signal }),
        ])

        setMovie(details)
        setYoutubeEmbedUrl(pickYouTubeTrailer(videos))
        setWatchProviderData(resolveWatchProviderData(providers?.results))
        setFavorite(isFavorite(details?.id ?? id))
      } catch (e) {
        if (ac.signal.aborted) return
        setError(e?.message || 'Failed to load movie details')
      } finally {
        if (!ac.signal.aborted) setLoading(false)
      }
    }

    load()
    return () => ac.abort()
  }, [id])

  useEffect(() => {
    const sync = () => setFavorite(isFavorite(id))
    window.addEventListener('movieFavoritesChanged', sync)
    window.addEventListener('storage', sync)
    return () => {
      window.removeEventListener('movieFavoritesChanged', sync)
      window.removeEventListener('storage', sync)
    }
  }, [id])

  const posterUrl = movie?.poster_path ? `https://image.tmdb.org/t/p/w500${movie.poster_path}` : null

  async function onToggleFavorite() {
    if (!movie) return
    toggleFavorite(movie)
    setFavorite(isFavorite(movie.id))
  }

  return (
    <div className="container">
      <div style={{ margin: '10px 0 14px' }}>
        <Link className="navLink" to="/" style={{ display: 'inline-flex', alignItems: 'center' }}>
          ← Back to Home
        </Link>
      </div>

      {error ? <ErrorMessage message={error} /> : null}
      {loading && !movie ? <Loader label="Loading movie details…" /> : null}

      {movie ? (
        <div className="detailsLayout" aria-label="Movie details">
          <div className="detailsPoster">
            {posterUrl ? <img src={posterUrl} alt={movie.title} /> : null}
          </div>

          <div className="detailsInfo">
            <div className="titleRow">
              <div>
                <h2 className="detailsTitle">{movie.title}</h2>
                <div className="ratingLine">
                  {movie.release_date ? movie.release_date : 'Release date unknown'} • Rating:{' '}
                  {typeof movie.vote_average === 'number' ? movie.vote_average.toFixed(1) : '-'}
                </div>
              </div>

              <button
                type="button"
                className={`btn ${favorite ? 'btnDanger' : 'btnPrimary'}`}
                onClick={onToggleFavorite}
              >
                {favorite ? 'Remove from Favorites' : 'Add to Favorites'}
              </button>
            </div>

            {movie.overview ? <p className="overview">{movie.overview}</p> : null}

            <div className="detailsRow" aria-label="Extra details">
              {Array.isArray(movie.genres) && movie.genres.length > 0 ? (
                <div>
                  <b>Genres:</b> {movie.genres.map((g) => g.name).join(', ')}
                </div>
              ) : null}
              {movie.original_language ? (
                <div>
                  <b>Language:</b> {movie.original_language}
                </div>
              ) : null}
            </div>
            <div className="detailsTabs">
              <button
                type="button"
                className={`tabBtn ${activeTab === 'trailer' ? 'tabBtnActive' : ''}`}
                onClick={() => setActiveTab('trailer')}
              >
                Trailer
              </button>
              <button
                type="button"
                className={`tabBtn ${activeTab === 'watch' ? 'tabBtnActive' : ''}`}
                onClick={() => setActiveTab('watch')}
              >
                Where to Watch
              </button>
            </div>

            {activeTab === 'trailer' ? <Trailer youtubeEmbedUrl={youtubeEmbedUrl} /> : null}

            {activeTab === 'watch' ? (
              <div className="trailerBox">
                <h3 style={{ margin: 0, fontSize: 16 }}>Official Streaming Options</h3>
                {watchProviderData ? (
                  <>
                    <div className="providerGroup">
                      {Array.isArray(watchProviderData.flatrate) && watchProviderData.flatrate.length > 0 ? (
                        <div>
                          <div className="providerTitle">Stream</div>
                          <div className="providerChips">
                            {watchProviderData.flatrate.map((p) => (
                              <span key={`f-${p.provider_id}`} className="providerChip">
                                {p.provider_name}
                              </span>
                            ))}
                          </div>
                        </div>
                      ) : null}

                      {Array.isArray(watchProviderData.rent) && watchProviderData.rent.length > 0 ? (
                        <div>
                          <div className="providerTitle">Rent</div>
                          <div className="providerChips">
                            {watchProviderData.rent.map((p) => (
                              <span key={`r-${p.provider_id}`} className="providerChip">
                                {p.provider_name}
                              </span>
                            ))}
                          </div>
                        </div>
                      ) : null}

                      {Array.isArray(watchProviderData.buy) && watchProviderData.buy.length > 0 ? (
                        <div>
                          <div className="providerTitle">Buy</div>
                          <div className="providerChips">
                            {watchProviderData.buy.map((p) => (
                              <span key={`b-${p.provider_id}`} className="providerChip">
                                {p.provider_name}
                              </span>
                            ))}
                          </div>
                        </div>
                      ) : null}
                    </div>

                    {watchProviderData.link ? (
                      <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginTop: 12 }}>
                        <a className="btn btnPrimary" href={watchProviderData.link} target="_blank" rel="noreferrer">
                          Watch Now
                        </a>
                        <a
                          className="btn"
                          href={watchProviderData.link}
                          target="_blank"
                          rel="noreferrer"
                          title="Open legal providers to see offline download availability"
                        >
                          Download for Offline
                        </a>
                      </div>
                    ) : null}
                  </>
                ) : (
                  <p className="sectionSub" style={{ marginTop: 10 }}>
                    No provider data available for this movie in your region yet.
                  </p>
                )}
              </div>
            ) : null}
          </div>
        </div>
      ) : null}
    </div>
  )
}

