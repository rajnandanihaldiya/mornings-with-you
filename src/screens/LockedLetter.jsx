import { ArrowLeftIcon, ClockIcon, LockIcon } from '../components/Icons.jsx';
import { Masthead } from '../components/Masthead.jsx';
import { PostageStamp } from '../components/PostageStamp.jsx';
import { formatReminderTime } from '../lib/storage.js';

export function LockedLetter({ nextLetter, reminderTime, onBackToToday }) {
  const nextDay = nextLetter ? nextLetter.day : 2;
  const padded = String(nextDay).padStart(3, '0');
  const formattedTime = formatReminderTime(reminderTime);

  return (
    <>
      <Masthead title="365 Mornings With You" />

      <main className="screen-body screen-body--with-nav">
        <div className="page-intro">
          <p className="eyebrow">The daily post / {padded}</p>
          <h1 className="page-title page-title--compact">Not quite yet</h1>
          <p className="page-subtitle">You’re all caught up for today.</p>
        </div>

        <article className="letter-card letter-card--sealed" style={{ marginTop: 18 }}>
          <div className="letterhead">
            <div className="letter-meta">
              <p className="eyebrow">
                {nextLetter ? nextLetter.dateLabel : 'Sealed until tomorrow'}
              </p>
              <h2 className="letter-number">No. {padded}</h2>
            </div>
            <PostageStamp label="POST" icon={<LockIcon size={25} />} />
          </div>

          <div className="sealed-body">
            <h3 className="sealed-title">A letter for tomorrow</h3>
            <p className="sealed-text">
              This one stays sealed until {formattedTime} tomorrow, in your local
              time.
            </p>
            <p className="sealed-script">See you in the morning.</p>
          </div>
        </article>

        <div style={{ display: 'flex', justifyContent: 'center', marginTop: 18 }}>
          <p className="meta-caption meta-caption--accent" style={{ margin: 0 }}>
            <ClockIcon size={15} />
            <span>
              {nextLetter ? nextLetter.dateLabel.toUpperCase() : 'TOMORROW'} ·{' '}
              {formattedTime.toUpperCase()}
            </span>
          </p>
        </div>

        <div style={{ marginTop: 'auto', paddingTop: 28 }}>
          <button type="button" className="btn btn-outline" onClick={onBackToToday}>
            <ArrowLeftIcon size={17} />
            <span>Back to today’s letter</span>
          </button>
        </div>
      </main>
    </>
  );
}
