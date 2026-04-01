import { useEffect, useMemo, useRef, useState } from 'react'
import MovieCard from '../components/MovieCard.jsx'
import Loader from '../components/Loader.jsx'
import ErrorMessage from '../components/ErrorMessage.jsx'
import { searchMovies } from '../services/tmdb.js'
import { useSearchParams } from 'react-router-dom'

export default function Search() {
  const [searchParams] = useSearchParams()
  const q = searchParams.get('q') || ''

  const [results, setResults] = useState([])
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)

  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const sentinelRef = useRef(null)

  const hasMore = page < totalPages

  useEffect(() => {
    setResults([])
    setPage(1)
    setTotalPages(1)
  }, [q])

  useEffect(() => {
    if (!q.trim()) return

    const ac = new AbortController()

    async function run() {
      setLoading(true)
      setError(null)
      try {
        const res = await searchMovies(q.trim(), page, { signal: ac.signal })
        const next = Array.isArray(res?.results) ? res.results : []
        setTotalPages(typeof res?.total_pages === 'number' ? res.total_pages : 1)
        setResults((prev) => (page === 1 ? next : [...prev, ...next]))
      } catch (e) {
        if (ac.signal.aborted) return
        setError(e?.message || 'Search failed')
      } finally {
        if (!ac.signal.aborted) setLoading(false)
      }
    }

    run()
    return () => ac.abort()
  }, [q, page])

  useEffect(() => {
    if (!sentinelRef.current) return
    if (loading) return
    if (!hasMore) return
    if (!q.trim()) return

    const obs = new IntersectionObserver(
      (entries) => {
        const first = entries[0]
        if (first?.isIntersecting) setPage((p) => p + 1)
      },
      { rootMargin: '500px' }
    )

    obs.observe(sentinelRef.current)
    return () => obs.disconnect()
  }, [loading, hasMore, q])

  const title = useMemo(() => {
    const normalized = q.trim()
    return normalized ? `Search results for "${normalized}"` : 'Search'
  }, [q])

  return (
    <div className="container">
      <div className="sectionHead">
        <div>
          <h2 className="pageTitle">{title}</h2>
          <p className="sectionSub">{!q.trim() ? 'Type a movie name in the navbar.' : 'Showing matching movies from TMDB.'}</p>
        </div>
      </div>

      {error ? <ErrorMessage message={error} /> : null}
      {loading && results.length === 0 && q.trim() ? <Loader label="Searching…" /> : null}

      {!error && results.length > 0 ? (
        <div className="movieGrid" role="list" aria-label="Search results">
          {results.map((m) => (
            <MovieCard key={m.id} movie={m} />
          ))}
        </div>
      ) : null}

      {!error && results.length > 0 && hasMore ? <div ref={sentinelRef} style={{ height: 1, marginTop: 20 }} /> : null}

      {!error && results.length > 0 && !loading && !hasMore ? (
        <div className="sectionSub" style={{ marginTop: 18 }}>
          That’s everything we found.
        </div>
      ) : null}
    </div>
  )
}

