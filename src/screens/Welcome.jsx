import { ArrowRightIcon } from '../components/Icons.jsx';
import { Masthead } from '../components/Masthead.jsx';

export function Welcome({ onStart }) {
  return (
    <>
      <Masthead title="Mornings With You" />

      <main className="screen-body screen-body--welcome">
        <div>
          <h1 className="page-title page-title--welcome">
            Mornings
            <br />
            With You
          </h1>
          <p className="welcome-tagline">One little letter, every morning.</p>
        </div>

        <div className="welcome-letter">
          <p className="welcome-salutation">My love,</p>
          <p className="welcome-note">
            Come back each morning for a note just for you. By the end, we’ll have a
            whole year of little things worth keeping.
          </p>
        </div>
      </main>

      <div className="bottom-actions">
        <button type="button" className="btn btn-primary" onClick={onStart}>
          <span>Open the first letter</span>
          <ArrowRightIcon size={17} />
        </button>
        <p className="meta-caption" style={{ margin: 0 }}>
          DAY 01 OF 365 · THE BEGINNING
        </p>
      </div>
    </>
  );
}
