import { HeartIcon, LockIcon } from '../components/Icons.jsx';
import { LetterCard } from '../components/LetterCard.jsx';
import { Masthead } from '../components/Masthead.jsx';
import { formatReminderTime } from '../lib/storage.js';

export function Today({
  letter,
  isSaved,
  reminderTime,
  isBeforeStart,
  daysUntilStart,
  onToggleSave,
  onOpenLocked,
}) {
  const padded = String(letter.day).padStart(3, '0');

  return (
    <>
      <Masthead title="365 Mornings With You" />

      <main className="screen-body screen-body--with-nav">
        <div className="page-intro">
          <p className="eyebrow">The daily post / {padded}</p>
          <h1 className="page-title">Today</h1>
          <p className="page-subtitle">A little moment for the two of us.</p>
          {isBeforeStart ? (
            <span className="countdown-pill">
              Previewing Day 01 · Official start 25 Dec 2026
              {daysUntilStart > 0
                ? ` (${daysUntilStart} ${daysUntilStart === 1 ? 'day' : 'days'})`
                : ''}
            </span>
          ) : null}
        </div>

        <LetterCard letter={letter} />

        <div style={{ marginTop: 22 }}>
          <button
            type="button"
            className={`btn ${isSaved ? 'btn-outline' : 'btn-primary'}`}
            onClick={() => onToggleSave(letter.id)}
          >
            <HeartIcon size={18} filled={isSaved} />
            <span>{isSaved ? 'Saved to Memories' : 'Save to Memories'}</span>
          </button>
        </div>

        {letter.day < 365 ? (
          <div style={{ display: 'flex', justifyContent: 'center' }}>
            <button type="button" className="next-letter-link" onClick={onOpenLocked}>
              <LockIcon size={14} />
              <span>Next letter tomorrow at {formatReminderTime(reminderTime)}</span>
            </button>
          </div>
        ) : null}
      </main>
    </>
  );
}
