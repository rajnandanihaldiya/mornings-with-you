import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';

const START_TIME = 0;
const END_TIME = 60; // 1:00
const FADE_OUT_SECONDS = 3;
const TARGET_VOLUME = 0.3; // 30% volume

const SongContext = createContext({
  isPlaying: false,
  currentTime: 0,
  duration: END_TIME,
  toggle: () => {},
});

export function useSong() {
  return useContext(SongContext);
}

function formatClock(sec) {
  const clamped = Math.max(0, Math.min(END_TIME, Math.floor(sec || 0)));
  const m = Math.floor(clamped / 60);
  const s = clamped % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

export function SongProvider({ children }) {
  const audioRef = useRef(null);
  const userPausedRef = useRef(false);
  const finishedRef = useRef(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);

  const attemptPlay = useCallback(async () => {
    const audio = audioRef.current;
    if (!audio || userPausedRef.current || finishedRef.current) return false;
    if (!audio.paused) return true;

    try {
      if (audio.currentTime >= END_TIME) {
        audio.currentTime = START_TIME;
      }
      audio.volume = TARGET_VOLUME;
      await audio.play();
      setIsPlaying(true);
      return true;
    } catch {
      return false;
    }
  }, []);

  // Populate OS lock-screen / media controls with their photo
  useEffect(() => {
    if (typeof navigator === 'undefined' || !('mediaSession' in navigator)) return;
    try {
      const origin = window.location.origin;
      navigator.mediaSession.metadata = new MediaMetadata({
        title: '365 Mornings With You',
        artist: 'Our morning song',
        album: '25 Dec 2026 – 24 Dec 2027',
        artwork: [
          {
            src: `${origin}/song-cover.jpg`,
            sizes: '512x512',
            type: 'image/jpeg',
          },
        ],
      });
    } catch {
      // Ignore if MediaMetadata unavailable
    }
  }, []);

  // Try to start automatically on load, and fall back to the very first tap/key
  // anywhere on the page if the browser blocks unmuted autoplay.
  useEffect(() => {
    attemptPlay();

    const onFirstGesture = () => {
      if (userPausedRef.current || finishedRef.current) return;
      attemptPlay();
    };

    const events = ['pointerdown', 'touchstart', 'click', 'keydown'];
    events.forEach((evt) =>
      window.addEventListener(evt, onFirstGesture, { passive: true })
    );

    return () => {
      events.forEach((evt) => window.removeEventListener(evt, onFirstGesture));
    };
  }, [attemptPlay]);

  // Enforce 0:00 -> 1:00 window, smooth 3s fade-out, and exact 30% max volume
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return undefined;

    const handleTimeUpdate = () => {
      const t = audio.currentTime;
      setCurrentTime(Math.min(t, END_TIME));

      if (t >= END_TIME) {
        audio.pause();
        audio.currentTime = START_TIME;
        audio.volume = TARGET_VOLUME;
        finishedRef.current = true;
        setCurrentTime(0);
        setIsPlaying(false);
        return;
      }

      const remaining = END_TIME - t;
      if (remaining < FADE_OUT_SECONDS) {
        audio.volume = Math.max(0, (remaining / FADE_OUT_SECONDS) * TARGET_VOLUME);
      } else {
        audio.volume = TARGET_VOLUME;
      }
    };

    const handlePlay = () => setIsPlaying(true);
    const handlePause = () => setIsPlaying(false);
    const handleEnded = () => {
      finishedRef.current = true;
      setCurrentTime(0);
      setIsPlaying(false);
    };

    audio.addEventListener('timeupdate', handleTimeUpdate);
    audio.addEventListener('play', handlePlay);
    audio.addEventListener('pause', handlePause);
    audio.addEventListener('ended', handleEnded);

    return () => {
      audio.removeEventListener('timeupdate', handleTimeUpdate);
      audio.removeEventListener('play', handlePlay);
      audio.removeEventListener('pause', handlePause);
      audio.removeEventListener('ended', handleEnded);
    };
  }, []);

  const toggle = useCallback(async () => {
    const audio = audioRef.current;
    if (!audio) return;

    if (!audio.paused) {
      userPausedRef.current = true;
      audio.pause();
      setIsPlaying(false);
    } else {
      userPausedRef.current = false;
      finishedRef.current = false;
      if (audio.currentTime >= END_TIME - 0.5) {
        audio.currentTime = START_TIME;
        setCurrentTime(0);
      }
      audio.volume = TARGET_VOLUME;
      try {
        await audio.play();
        setIsPlaying(true);
      } catch {
        // Ignore playback rejection
      }
    }
  }, []);

  return (
    <SongContext.Provider
      value={{ isPlaying, currentTime, duration: END_TIME, toggle }}
    >
      <audio
        ref={audioRef}
        src="/song.mp3"
        preload="auto"
        playsInline
        aria-hidden="true"
      />
      {children}
    </SongContext.Provider>
  );
}

export function SongToggleButton() {
  const { isPlaying, toggle } = useSong();

  return (
    <button
      type="button"
      className={`song-toggle-pill ${isPlaying ? 'song-toggle-pill--playing' : ''}`}
      onClick={(e) => {
        e.stopPropagation();
        toggle();
      }}
      aria-label={isPlaying ? 'Pause song' : 'Play song'}
      aria-pressed={isPlaying}
    >
      <span className="song-bars" aria-hidden="true">
        <span className="song-bar" />
        <span className="song-bar" />
        <span className="song-bar" />
      </span>
      <span>{isPlaying ? 'Playing' : 'Play'}</span>
    </button>
  );
}

export function SongCard({ subtle = false }) {
  const { isPlaying, currentTime, duration, toggle } = useSong();
  const pct = Math.min(100, (currentTime / duration) * 100);

  return (
    <section
      className={`song-card ${subtle ? 'song-card--subtle' : ''}`}
      aria-label="Our morning song"
    >
      <img
        src="/song-cover.jpg"
        alt="Us together"
        className="song-cover"
      />

      <div className="song-card-info">
        <p className="song-card-title">Our morning song</p>
        <div className="song-progress-track" aria-hidden="true">
          <div className="song-progress-fill" style={{ width: `${pct}%` }} />
        </div>
        <div className="song-time-row">
          <span>{formatClock(currentTime)}</span>
          <span>{formatClock(duration)}</span>
        </div>
      </div>

      <button
        type="button"
        className="song-play-btn"
        onClick={(e) => {
          e.stopPropagation();
          toggle();
        }}
        aria-label={isPlaying ? 'Pause song' : 'Play song'}
        aria-pressed={isPlaying}
      >
        {isPlaying ? (
          <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <rect x="6" y="5" width="4.5" height="14" rx="1.2" />
            <rect x="13.5" y="5" width="4.5" height="14" rx="1.2" />
          </svg>
        ) : (
          <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" style={{ marginLeft: 2 }}>
            <path d="M7 5.5v13l11-6.5L7 5.5Z" />
          </svg>
        )}
      </button>
    </section>
  );
}
