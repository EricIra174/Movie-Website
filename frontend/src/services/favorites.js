const STORAGE_KEY = 'movieFavorites_v1'

function readRaw() {
  try {
    return localStorage.getItem(STORAGE_KEY)
  } catch {
    return null
  }
}

export function loadFavorites() {
  const raw = readRaw()
  if (!raw) return []
  try {
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

export function saveFavorites(favorites) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(favorites))
    window.dispatchEvent(new Event('movieFavoritesChanged'))
  } catch {
    // ignore write errors (incognito/quota/etc)
  }
}

export function isFavorite(movieId) {
  const favorites = loadFavorites()
  return favorites.some((m) => String(m.id) === String(movieId))
}

export function addFavorite(movie) {
  const favorites = loadFavorites()
  const id = String(movie.id)
  const exists = favorites.some((m) => String(m.id) === id)
  if (exists) return favorites

  const next = [movie, ...favorites]
  saveFavorites(next)
  return next
}

export function removeFavorite(movieId) {
  const favorites = loadFavorites()
  const id = String(movieId)
  const next = favorites.filter((m) => String(m.id) !== id)
  saveFavorites(next)
  return next
}

export function toggleFavorite(movie) {
  const favorites = loadFavorites()
  const id = String(movie.id)
  const exists = favorites.some((m) => String(m.id) === id)
  if (exists) return removeFavorite(id)
  return addFavorite(movie)
}

