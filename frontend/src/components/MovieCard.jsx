import { Link } from 'react-router-dom'

export default function MovieCard({ movie, onRemove }) {
  const posterUrl = movie?.poster_path
    ? `https://image.tmdb.org/t/p/w500${movie.poster_path}`
    : null

  return (
    <div className="movieCard" aria-label={`Movie card: ${movie.title}`}>
      <Link to={`/movie/${movie.id}`} className="movieLink" aria-label={`Open ${movie.title}`}>
        <div className="posterWrap">
          {posterUrl ? <img className="posterImg" src={posterUrl} alt={movie.title} /> : null}
          <div className="ratingBadge">
            {typeof movie.vote_average === 'number' ? movie.vote_average.toFixed(1) : '-'}
          </div>
        </div>
        <div className="movieMeta">
          <p className="movieTitle">{movie.title}</p>
        </div>
      </Link>

      {onRemove ? (
        <button
          type="button"
          className="favRemoveBtn"
          onClick={(e) => {
            e.preventDefault()
            e.stopPropagation()
            onRemove(movie)
          }}
          aria-label={`Remove ${movie.title} from favorites`}
        >
          Remove
        </button>
      ) : null}
    </div>
  )
}

