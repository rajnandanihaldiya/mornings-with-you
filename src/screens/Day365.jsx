import { CheckIcon, HeartIcon } from '../components/Icons.jsx';
import { LetterCard } from '../components/LetterCard.jsx';
import { Masthead } from '../components/Masthead.jsx';
import { SongPlayer } from '../components/SongPlayer.jsx';
import { FINAL_LETTER } from '../data/letters.js';

export function Day365({ onRevisit }) {
  return (
    <>
      <Masthead title="365 Mornings With You" />

      <main className="screen-body screen-body--with-nav">
        <div className="page-intro">
          <h1 className="page-title">Day 365</h1>
          <p className="page-subtitle">We made it to the last letter.</p>
        </div>

        <LetterCard letter={FINAL_LETTER} variant="final" />

        <SongPlayer />

        <div style={{ marginTop: 22 }}>
          <button type="button" className="btn btn-outline" onClick={onRevisit}>
            <HeartIcon size={18} />
            <span>Revisit our letters</span>
          </button>
        </div>

        <div style={{ display: 'flex', justifyContent: 'center', marginTop: 16 }}>
          <p className="meta-caption meta-caption--accent" style={{ margin: 0 }}>
            <CheckIcon size={15} />
            <span>365 OF 365 LETTERS OPENED</span>
          </p>
        </div>
      </main>
    </>
  );
}
