const SPOTIFY_EMBED_URL =
  'https://open.spotify.com/embed/track/2mt3QHYbKBMdSTIfzSFsYH?utm_source=generator';

export function SongPlayer({ subtle = false }) {
  return (
    <section
      className={subtle ? 'song-player song-player--subtle' : 'song-player'}
      aria-label="Play song while reading"
    >
      <p className="eyebrow song-player-label">Play while you read</p>
      <div className="song-player-frame">
        <iframe
          title="Morning song on Spotify"
          src={SPOTIFY_EMBED_URL}
          width="100%"
          height="80"
          frameBorder="0"
          allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
          loading="lazy"
        />
      </div>
    </section>
  );
}
