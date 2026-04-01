import { Link } from 'react-router-dom'

export default function NotFound() {
  return (
    <div className="container" style={{ paddingTop: 30 }}>
      <div className="errorBox">
        <div style={{ fontWeight: 800, marginBottom: 8 }}>Page not found</div>
        <div style={{ color: 'rgba(255,255,255,0.85)' }}>The page you tried to open doesn’t exist.</div>
        <div style={{ marginTop: 14 }}>
          <Link to="/" className="navLink" style={{ display: 'inline-flex' }}>
            Go to Home
          </Link>
        </div>
      </div>
    </div>
  )
}

