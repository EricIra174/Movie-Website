import { useEffect, useMemo, useState } from 'react'
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { loadFavorites } from '../services/favorites.js'

export default function Navbar() {
  const location = useLocation()
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()

  const paramQ = searchParams.get('q') || ''
  const [q, setQ] = useState(paramQ)

  const autoNav = useMemo(() => location.pathname === '/' || location.pathname.startsWith('/search'), [location.pathname])
  const isDetails = /^\/movie\/\d+/.test(location.pathname)

  const [favCount, setFavCount] = useState(0)

  useEffect(() => {
    const sync = () => setFavCount(loadFavorites().length)
    sync()

    // Keep navbar in sync across tab changes.
    window.addEventListener('movieFavoritesChanged', sync)
    window.addEventListener('storage', sync)
    return () => {
      window.removeEventListener('movieFavoritesChanged', sync)
      window.removeEventListener('storage', sync)
    }
  }, [])

  useEffect(() => {
    setQ(paramQ)
  }, [paramQ])

  // Lightweight "dynamic search" UX: after a short pause while on Home/Search, sync URL.
  useEffect(() => {
    if (!autoNav) return
    if (isDetails) return

    const normalized = q.trim()
    const t = window.setTimeout(() => {
      if (normalized.length >= 2) {
        navigate(`/search?q=${encodeURIComponent(normalized)}`)
      } else if (location.pathname.startsWith('/search')) {
        navigate('/')
      }
    }, 500)

    return () => window.clearTimeout(t)
  }, [q, autoNav, isDetails, navigate, location.pathname])

  function onSubmit(e) {
    e.preventDefault()
    const normalized = q.trim()
    if (normalized.length >= 2) navigate(`/search?q=${encodeURIComponent(normalized)}`)
    else navigate('/')
  }

  return (
    <header className="navBar">
      <div className="container navInner">
        <div className="brand">
          <Link to="/" className="navLink" style={{ padding: 0, border: 'none', background: 'transparent', color: 'inherit' }}>
            <span className="brandMark">BR</span>
          </Link>
          <Link to="/" className="navLink" style={{ padding: '10px 12px' }}>
            BLACK<span style={{ color: 'var(--accent)' }}>RHINO MOVIES</span>
          </Link>
        </div>

        <nav className="navLinks" aria-label="Primary">
          <Link to="/" className="navLink">
            Home
          </Link>
          <Link to="/favorites" className="navLink">
            Favorites ({favCount})
          </Link>
        </nav>

        <div className="searchWrap">
          <form className="searchForm" onSubmit={onSubmit} role="search" aria-label="Search movies">
            <input
              className="searchInput"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search movies..."
              aria-label="Search movies"
            />
            <button className="btn btnPrimary" type="submit">
              Search
            </button>
          </form>
        </div>
      </div>
    </header>
  )
}

