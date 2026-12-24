import { useEffect, useState } from 'react';
import { HeartIcon } from '../components/Icons.jsx';
import { Masthead } from '../components/Masthead.jsx';
import { SongPlayer } from '../components/SongPlayer.jsx';

const TARGET_START = new Date(2026, 11, 25, 0, 0, 0); // 25 Dec 2026 00:00 local

function getRemaining(nowMs) {
  const diff = Math.max(0, TARGET_START.getTime() - nowMs);
  const totalSec = Math.floor(diff / 1000);
  const hours = Math.floor(totalSec / 3600);
  const minutes = Math.floor((totalSec % 3600) / 60);
  const seconds = totalSec % 60;
  return {
    diff,
    hours: String(hours).padStart(2, '0'),
    minutes: String(minutes).padStart(2, '0'),
    seconds: String(seconds).padStart(2, '0'),
  };
}

export function WaitingTeaser({ onUnlock }) {
  const [remaining, setRemaining] = useState(() => getRemaining(Date.now()));

  useEffect(() => {
    const id = window.setInterval(() => {
      const next = getRemaining(Date.now());
      setRemaining(next);
      if (next.diff === 0 && onUnlock) {
        onUnlock();
      }
    }, 1000);
    return () => window.clearInterval(id);
  }, [onUnlock]);

  return (
    <>
      <Masthead title="Mornings With You" />

      <main className="screen-body screen-body--teaser">
        <div className="teaser-emblem" aria-hidden="true">
          <HeartIcon size={24} />
        </div>

        <p className="teaser-script">just a little longer</p>

        <article className="teaser-card">
          <p className="eyebrow">25 December 2026</p>
          <p className="teaser-message">
            Something special is going to happen for you my darling. Just wait
            till tomorrow morning. It will be worth it.
          </p>
          <div className="teaser-rule" aria-hidden="true" />
          <p className="teaser-signoff">See you in the morning.</p>
        </article>

        <div style={{ width: '100%' }}>
          <SongPlayer subtle />
        </div>

        <div className="teaser-countdown" aria-label="Time until 25 December 2026">
          <p className="eyebrow">Unlocks at midnight</p>
          <div className="teaser-timer">
            <div className="teaser-unit">
              <span className="teaser-num">{remaining.hours}</span>
              <span className="teaser-label">hrs</span>
            </div>
            <span className="teaser-colon" aria-hidden="true">:</span>
            <div className="teaser-unit">
              <span className="teaser-num">{remaining.minutes}</span>
              <span className="teaser-label">min</span>
            </div>
            <span className="teaser-colon" aria-hidden="true">:</span>
            <div className="teaser-unit">
              <span className="teaser-num">{remaining.seconds}</span>
              <span className="teaser-label">sec</span>
            </div>
          </div>
        </div>
      </main>
    </>
  );
}
