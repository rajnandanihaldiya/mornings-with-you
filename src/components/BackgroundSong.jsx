import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';

const START_TIME = 0;
const END_TIME = 60; // 1:00
const FADE_OUT_SECONDS = 3;
const TARGET_VOLUME = 0.3; // 30% volume

const SongContext = createContext({
  isPlaying: false,
  toggle: () => {},
});

export function useSong() {
  return useContext(SongContext);
}

export function SongProvider({ children }) {
  const audioRef = useRef(null);
  const userPausedRef = useRef(false);
  const finishedRef = useRef(false);
  const [isPlaying, setIsPlaying] = useState(false);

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
      if (t >= END_TIME) {
        audio.pause();
        audio.currentTime = START_TIME;
        audio.volume = TARGET_VOLUME;
        finishedRef.current = true;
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
    <SongContext.Provider value={{ isPlaying, toggle }}>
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
