const TMDB_BASE_URL = 'https://api.themoviedb.org/3'

function getApiKey() {
  // Vite exposes env vars prefixed with VITE_
  return import.meta.env.VITE_TMDB_API_KEY
}

async function tmdbFetch(endpoint, { params = {}, signal } = {}) {
  const apiKey = getApiKey()
  if (!apiKey) {
    throw new Error(
      'Missing TMDB API key. Create a `.env` file in `frontend/` with `VITE_TMDB_API_KEY=...`.'
    )
  }

  const url = new URL(TMDB_BASE_URL + endpoint)
  url.searchParams.set('api_key', apiKey)

  Object.entries(params).forEach(([k, v]) => {
    if (v === undefined || v === null || v === '') return
    url.searchParams.set(k, String(v))
  })

  const res = await fetch(url, { signal })

  if (!res.ok) {
    let details = ''
    try {
      const data = await res.json()
      details = data?.status_message || JSON.stringify(data)
    } catch {
      details = await res.text().catch(() => '')
    }
    throw new Error(`TMDB request failed (${res.status}). ${details}`.trim())
  }

  return res.json()
}

export async function getPopularMovies(page = 1, { signal } = {}) {
  return tmdbFetch('/movie/popular', { params: { page }, signal })
}

export async function discoverMoviesByGenre(genreId, page = 1, { signal } = {}) {
  return tmdbFetch('/discover/movie', {
    params: {
      with_genres: genreId,
      sort_by: 'popularity.desc',
      page,
    },
    signal,
  })
}

export async function getMovieDetails(movieId, { signal } = {}) {
  return tmdbFetch(`/movie/${movieId}`, { signal })
}

export async function getGenres({ signal } = {}) {
  return tmdbFetch('/genre/movie/list', { signal })
}

export async function searchMovies(query, page = 1, { signal } = {}) {
  return tmdbFetch('/search/movie', {
    params: { query, page, include_adult: false },
    signal,
  })
}

export async function getMovieVideos(movieId, { signal } = {}) {
  return tmdbFetch(`/movie/${movieId}/videos`, { signal })
}

export async function getMovieWatchProviders(movieId, { signal } = {}) {
  return tmdbFetch(`/movie/${movieId}/watch/providers`, { signal })
}

export function pickYouTubeTrailer(videosResponse) {
  const results = videosResponse?.results || []
  // Prefer official trailers
  const yt = results.filter((v) => v.site === 'YouTube')
  const trailer =
    yt.find((v) => v.type === 'Trailer') ||
    yt.find((v) => v.type === 'Teaser') ||
    yt[0]

  return trailer?.key ? `https://www.youtube.com/embed/${trailer.key}` : null
}

