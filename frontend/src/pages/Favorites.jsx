import { useEffect, useState } from 'react'
import MovieCard from '../components/MovieCard.jsx'
import Loader from '../components/Loader.jsx'
import ErrorMessage from '../components/ErrorMessage.jsx'
import { loadFavorites, removeFavorite } from '../services/favorites.js'

export default function Favorites() {
  const [favorites, setFavorites] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    try {
      setFavorites(loadFavorites())
      setLoading(false)
    } catch (e) {
      setError(e?.message || 'Failed to load favorites')
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    const sync = () => setFavorites(loadFavorites())
    window.addEventListener('movieFavoritesChanged', sync)
    window.addEventListener('storage', sync)
    return () => {
      window.removeEventListener('movieFavoritesChanged', sync)
      window.removeEventListener('storage', sync)
    }
  }, [])

  function onRemove(movie) {
    try {
      const next = removeFavorite(movie.id)
      setFavorites(next)
    } catch (e) {
      setError(e?.message || 'Failed to remove favorite')
    }
  }

  return (
    <div className="container">
      <div className="sectionHead">
        <div>
          <h2 className="pageTitle">Your Favorites</h2>
          <p className="sectionSub">{favorites.length > 0 ? 'Saved movies you can revisit anytime.' : 'Save movies to see them here.'}</p>
        </div>
      </div>

      {error ? <ErrorMessage message={error} /> : null}
      {loading ? <Loader label="Loading favorites…" /> : null}

      {!loading && !error && favorites.length === 0 ? (
        <div className="pageCenter" style={{ flexDirection: 'column', gap: 12, padding: '30px 0' }}>
          <div style={{ color: 'var(--muted)', fontSize: 16 }}>No favorites yet.</div>
        </div>
      ) : null}

      {!loading && !error && favorites.length > 0 ? (
        <div className="movieGrid" role="list" aria-label="Favorite movies">
          {favorites.map((m) => (
            <MovieCard key={m.id} movie={m} onRemove={onRemove} />
          ))}
        </div>
      ) : null}
    </div>
  )
}

