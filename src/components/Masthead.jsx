import { SongToggleButton } from './BackgroundSong.jsx';
import { ArrowLeftIcon, HeartIcon } from './Icons.jsx';

export function Masthead({
  title = '365 Mornings With You',
  onBack,
  badge,
  hideMusic = false,
}) {
  return (
    <header className="masthead">
      <div className="masthead-row">
        <div className="wordmark">
          {onBack ? (
            <button
              type="button"
              className="wordmark-back"
              onClick={onBack}
              aria-label="Go back"
            >
              <ArrowLeftIcon size={18} />
            </button>
          ) : (
            <span style={{ color: 'var(--text-accent)', display: 'inline-flex' }}>
              <HeartIcon size={18} />
            </span>
          )}
          <span>{title}</span>
        </div>
        {badge ? (
          <span className="edition-badge">{badge}</span>
        ) : !hideMusic ? (
          <SongToggleButton />
        ) : null}
      </div>
    </header>
  );
}
