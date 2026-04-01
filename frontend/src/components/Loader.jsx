export default function Loader({ label }) {
  return (
    <div className="pageCenter" aria-busy="true" aria-live="polite">
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12 }}>
        <div className="loader" />
        {label ? <div style={{ color: 'var(--muted)', fontSize: 14 }}>{label}</div> : null}
      </div>
    </div>
  )
}

