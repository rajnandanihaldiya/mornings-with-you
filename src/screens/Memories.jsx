import { useState } from 'react';
import { SongCard } from '../components/BackgroundSong.jsx';
import { ChevronRightIcon, CloseIcon } from '../components/Icons.jsx';
import { LetterCard } from '../components/LetterCard.jsx';
import { Masthead } from '../components/Masthead.jsx';

const PAGE_SIZE = 20;

export function Memories({ letters }) {
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [selectedLetter, setSelectedLetter] = useState(null);

  const ordered = [...letters].sort((a, b) => b.day - a.day);
  const visible = ordered.slice(0, visibleCount);
  const hasMore = ordered.length > visibleCount;

  return (
    <>
      <Masthead title="365 Mornings With You" />

      <main className="screen-body screen-body--with-nav">
        <div className="page-intro">
          <p className="eyebrow">The keepsake box</p>
          <h1 className="page-title">Memories</h1>
          <p className="page-subtitle">
            Every opened letter is saved here so you can come back anytime.
          </p>
        </div>

        <div className="list-meta-row">
          <p className="eyebrow">
            All letters · {ordered.length}
          </p>
          <span className="list-meta-right">Newest first</span>
        </div>

        <div className="memory-list">
          {visible.map((letter) => (
            <button
              key={letter.id}
              type="button"
              className="memory-row"
              onClick={() => setSelectedLetter(letter)}
            >
              <div className="memory-day-badge" aria-hidden="true">
                <span className="memory-day-label">DAY</span>
                <span className="memory-day-num">
                  {String(letter.day).padStart(2, '0')}
                </span>
              </div>
              <div className="memory-content">
                <h2 className="memory-title">{letter.dateLabel}</h2>
                <p className="memory-excerpt">{letter.excerpt}</p>
              </div>
              <span className="memory-action-icon" aria-hidden="true">
                <ChevronRightIcon size={17} />
              </span>
            </button>
          ))}
        </div>

        <div className="memories-footer">
          {hasMore ? (
            <button
              type="button"
              className="btn btn-outline"
              onClick={() => setVisibleCount((c) => c + PAGE_SIZE)}
            >
              See older letters ({ordered.length - visibleCount} more)
            </button>
          ) : null}
          <p className="hand-footer">Some words are worth keeping.</p>
        </div>
      </main>

      {selectedLetter ? (
        <div
          className="sheet-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label={`Letter for ${selectedLetter.dateLabel}`}
          onClick={(e) => {
            if (e.target === e.currentTarget) setSelectedLetter(null);
          }}
        >
          <div className="sheet-panel">
            <div className="sheet-header">
              <h2 className="sheet-title">{selectedLetter.dateLabel}</h2>
              <button
                type="button"
                className="sheet-close"
                aria-label="Close letter"
                onClick={() => setSelectedLetter(null)}
              >
                <CloseIcon size={17} />
              </button>
            </div>

            <LetterCard
              letter={selectedLetter}
              variant={selectedLetter.day === 365 ? 'final' : 'default'}
            />

            <SongCard subtle />
          </div>
        </div>
      ) : null}
    </>
  );
}
