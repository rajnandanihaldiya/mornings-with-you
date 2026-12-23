import { CheckIcon, LockIcon, SunIcon } from '../components/Icons.jsx';
import { Masthead } from '../components/Masthead.jsx';
import { PostageStamp } from '../components/PostageStamp.jsx';
import { MILESTONES, TOTAL_DAYS } from '../data/letters.js';

export function Journey({ openedCount }) {
  const pct = Math.round((openedCount / TOTAL_DAYS) * 100);
  const barWidth = openedCount === 0 ? 0 : Math.max(4, (openedCount / TOTAL_DAYS) * 100);
  const remaining = Math.max(0, TOTAL_DAYS - openedCount);

  return (
    <>
      <Masthead title="365 Mornings With You" />

      <main className="screen-body screen-body--with-nav">
        <div className="page-intro">
          <p className="eyebrow">A year in letters</p>
          <h1 className="page-title">Journey</h1>
          <p className="page-subtitle">One morning at a time.</p>
        </div>

        <section className="journey-card" aria-label="Reading progress">
          <div className="journey-top">
            <div>
              <p className="eyebrow">Letters opened</p>
              <p className="journey-count">
                {openedCount} of {TOTAL_DAYS}
              </p>
            </div>
            <PostageStamp label="POST" icon={<SunIcon size={26} />} />
          </div>

          <div
            className="progress-track"
            role="progressbar"
            aria-valuemin={0}
            aria-valuemax={TOTAL_DAYS}
            aria-valuenow={openedCount}
            aria-label="Letters opened progress"
          >
            <div className="progress-fill" style={{ width: `${barWidth}%` }} />
          </div>

          <div className="journey-meta">
            <span className="eyebrow">{pct}% complete</span>
            <span className="journey-meta-right">
              {remaining} {remaining === 1 ? 'morning' : 'mornings'} to go
            </span>
          </div>
        </section>

        <section aria-label="Milestones">
          <p className="eyebrow">Milestones</p>
          <div className="milestone-list">
            {MILESTONES.map((milestone) => {
              const unlocked = openedCount >= milestone.day;
              return (
                <div className="milestone-row" key={milestone.day}>
                  <span className="milestone-emblem" aria-hidden="true">
                    {unlocked ? <CheckIcon size={17} /> : <LockIcon size={16} />}
                  </span>
                  <span className="milestone-title">{milestone.title}</span>
                  <span
                    className={`milestone-day ${unlocked ? 'milestone-day--unlocked' : ''}`}
                  >
                    Day {String(milestone.day).padStart(2, '0')}
                  </span>
                </div>
              );
            })}
          </div>
        </section>

        <div className="journey-footer">
          <p className="hand-footer">Look how far we’ve come.</p>
        </div>
      </main>
    </>
  );
}
