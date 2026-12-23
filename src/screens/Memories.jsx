import { useState } from 'react';
import { ChevronRightIcon, CloseIcon, HeartIcon } from '../components/Icons.jsx';
import { LetterCard } from '../components/LetterCard.jsx';
import { Masthead } from '../components/Masthead.jsx';

const PAGE_SIZE = 20;

export function Memories({ letters, savedIds, onToggleSave }) {
  const [filter, setFilter] = useState('all');
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [selectedLetter, setSelectedLetter] = useState(null);

  const ordered = [...letters].sort((a, b) => b.day - a.day);
  const savedLetters = ordered.filter((l) => savedIds.includes(l.id));
  const pool = filter === 'saved' ? savedLetters : ordered;
  const visible = pool.slice(0, visibleCount);
  const hasMore = pool.length > visibleCount;

  const handleFilterChange = (next) => {
    setFilter(next);
    setVisibleCount(PAGE_SIZE);
  };

  return (
    <>
      <Masthead title="365 Mornings With You" />

      <main className="screen-body screen-body--with-nav">
        <div className="page-intro">
          <p className="eyebrow">The keepsake box</p>
          <h1 className="page-title">Memories</h1>
          <p className="page-subtitle">Letters you can come back to anytime.</p>
        </div>

        <div className="segmented" role="tablist" aria-label="Filter letters">
          <button
            type="button"
            role="tab"
            className="segmented-tab"
            aria-selected={filter === 'all'}
            onClick={() => handleFilterChange('all')}
          >
            All letters · {ordered.length}
          </button>
          <button
            type="button"
            role="tab"
            className="segmented-tab"
            aria-selected={filter === 'saved'}
            onClick={() => handleFilterChange('saved')}
          >
            Saved · {savedLetters.length}
          </button>
        </div>

        <div className="list-meta-row">
          <p className="eyebrow">
            {filter === 'saved' ? 'Saved letters' : 'Recent letters'}
          </p>
          <span className="list-meta-right">Newest first</span>
        </div>

        {visible.length === 0 ? (
          <div className="memories-empty">
            <p className="memories-empty-script">Nothing saved yet.</p>
            <p className="page-subtitle">
              Tap “Save to Memories” on any letter to keep it right here.
            </p>
          </div>
        ) : (
          <div className="memory-list">
            {visible.map((letter) => {
              const isSaved = savedIds.includes(letter.id);
              return (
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
                    {isSaved ? (
                      <HeartIcon size={17} filled />
                    ) : (
                      <ChevronRightIcon size={17} />
                    )}
                  </span>
                </button>
              );
            })}
          </div>
        )}

        <div className="memories-footer">
          {hasMore ? (
            <button
              type="button"
              className="btn btn-outline"
              onClick={() => setVisibleCount((c) => c + PAGE_SIZE)}
            >
              See older letters ({pool.length - visibleCount} more)
            </button>
          ) : filter === 'saved' && ordered.length > 0 ? (
            <button
              type="button"
              className="btn btn-outline"
              onClick={() => handleFilterChange('all')}
            >
              See all letters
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

            <LetterCard letter={selectedLetter} />

            <div style={{ marginTop: 14 }}>
              <button
                type="button"
                className={`btn ${savedIds.includes(selectedLetter.id) ? 'btn-outline' : 'btn-primary'}`}
                onClick={() => onToggleSave(selectedLetter.id)}
              >
                <HeartIcon size={18} filled={savedIds.includes(selectedLetter.id)} />
                <span>
                  {savedIds.includes(selectedLetter.id)
                    ? 'Remove from Saved'
                    : 'Save to Memories'}
                </span>
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
