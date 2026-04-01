import { useEffect, useMemo, useRef, useState } from 'react'
import MovieCard from '../components/MovieCard.jsx'
import Loader from '../components/Loader.jsx'
import ErrorMessage from '../components/ErrorMessage.jsx'
import { discoverMoviesByGenre, getGenres, getPopularMovies } from '../services/tmdb.js'

export default function Home() {
  const [movies, setMovies] = useState([])
  const [genres, setGenres] = useState([])
  const [genreId, setGenreId] = useState(null) // null => All

  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)

  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const sentinelRef = useRef(null)

  useEffect(() => {
    const ac = new AbortController()
    async function loadGenres() {
      try {
        const res = await getGenres({ signal: ac.signal })
        setGenres(Array.isArray(res?.genres) ? res.genres : [])
      } catch (e) {
        // Genre list is "nice to have"; don't block movie browsing.
        // eslint-disable-next-line no-console
        console.warn('Failed to load genres:', e?.message || e)
      }
    }
    loadGenres()
    return () => ac.abort()
  }, [])

  useEffect(() => {
    const ac = new AbortController()

    async function loadMovies() {
      setLoading(true)
      setError(null)
      try {
        const res = genreId
          ? await discoverMoviesByGenre(genreId, page, { signal: ac.signal })
          : await getPopularMovies(page, { signal: ac.signal })

        const results = Array.isArray(res?.results) ? res.results : []
        setTotalPages(typeof res?.total_pages === 'number' ? res.total_pages : 1)
        setMovies((prev) => (page === 1 ? results : [...prev, ...results]))
      } catch (e) {
        if (ac.signal.aborted) return
        setError(e?.message || 'Failed to load movies')
      } finally {
        if (!ac.signal.aborted) setLoading(false)
      }
    }

    loadMovies()
    return () => ac.abort()
  }, [genreId, page])

  const hasMore = page < totalPages

  useEffect(() => {
    if (!sentinelRef.current) return
    if (loading) return
    if (!hasMore) return

    const obs = new IntersectionObserver(
      (entries) => {
        const first = entries[0]
        if (first?.isIntersecting) setPage((p) => p + 1)
      },
      { rootMargin: '500px' }
    )

    obs.observe(sentinelRef.current)
    return () => obs.disconnect()
  }, [loading, hasMore])

  const topGenres = useMemo(() => genres.slice(0, 12), [genres])

  return (
    <div className="container">
      <div className="sectionHead">
        <div>
          <h2 className="pageTitle">Trending & Popular</h2>
          <p className="sectionSub">Find something to watch right now.</p>
        </div>
        <div className="sectionSub">{loading && movies.length > 0 ? 'Loading more…' : ''}</div>
      </div>

      <div className="chipRow" aria-label="Filter by genre">
        <button
          type="button"
          className={`chip ${genreId === null ? 'chipActive' : ''}`}
          onClick={() => {
            setGenreId(null)
            setPage(1)
            setMovies([])
            setTotalPages(1)
          }}
        >
          All
        </button>

        {topGenres.map((g) => (
          <button
            key={g.id}
            type="button"
            className={`chip ${String(genreId) === String(g.id) ? 'chipActive' : ''}`}
            onClick={() => {
              setGenreId(g.id)
              setPage(1)
              setMovies([])
              setTotalPages(1)
            }}
          >
            {g.name}
          </button>
        ))}
      </div>

      {error ? <ErrorMessage message={error} /> : null}
      {loading && movies.length === 0 ? <Loader label="Loading movies…" /> : null}

      {!error && movies.length > 0 ? (
        <div className="movieGrid" role="list" aria-label="Movies">
          {movies.map((m) => (
            <MovieCard key={m.id} movie={m} />
          ))}
        </div>
      ) : null}

      {!error && movies.length > 0 && hasMore ? (
        <div ref={sentinelRef} style={{ height: 1, marginTop: 20 }} />
      ) : null}

      {!error && movies.length > 0 && !loading && !hasMore ? (
        <div className="sectionSub" style={{ marginTop: 18 }}>
          You’ve reached the end of the list.
        </div>
      ) : null}
    </div>
  )
}

