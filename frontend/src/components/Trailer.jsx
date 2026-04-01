export default function Trailer({ youtubeEmbedUrl }) {
  if (!youtubeEmbedUrl) return null

  return (
    <div className="trailerBox">
      <h3 style={{ margin: 0, fontSize: 16 }}>Trailer</h3>
      <div className="trailerFrameWrap" style={{ marginTop: 12 }}>
        <iframe
          src={youtubeEmbedUrl}
          title="Movie trailer"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
        />
      </div>
    </div>
  )
}

