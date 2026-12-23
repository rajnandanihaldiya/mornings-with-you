import { BellIcon, ChevronRightIcon, ClockIcon } from '../components/Icons.jsx';
import { Masthead } from '../components/Masthead.jsx';
import { PostageStamp } from '../components/PostageStamp.jsx';
import { formatReminderTime } from '../lib/storage.js';

export function NotificationSetup({
  reminderTime,
  notice,
  onBack,
  onEditTime,
  onEnable,
  onAddCalendar,
  onSkip,
}) {
  return (
    <>
      <Masthead title="Mornings With You" onBack={onBack} />

      <main className="screen-body">
        <div className="delivery-banner">
          <PostageStamp
            variant="large"
            label="365"
            icon={<BellIcon size={30} />}
          />
          <p className="delivery-script">special delivery</p>
        </div>

        <div className="page-intro">
          <p className="eyebrow">The morning post</p>
          <h1 className="page-title page-title--compact">
            A little nudge
            <br />
            in the morning
          </h1>
          <p className="page-subtitle">
            Set a reminder, and I’ll let you know when there’s a new letter waiting
            for you.
          </p>
        </div>

        <button type="button" className="time-card" onClick={onEditTime}>
          <span className="eyebrow">Remind me at</span>
          <div className="time-card-row">
            <span className="time-card-left">
              <ClockIcon size={20} />
              <span className="time-card-value">{formatReminderTime(reminderTime)}</span>
            </span>
            <span className="time-card-right">
              <span>Local time</span>
              <ChevronRightIcon size={16} />
            </span>
          </div>
        </button>

        {notice ? <p className="inline-feedback">{notice}</p> : null}
      </main>

      <div className="bottom-actions">
        <button type="button" className="btn btn-primary" onClick={onEnable}>
          <span>Enable reminders</span>
          <BellIcon size={17} />
        </button>
        <button type="button" className="btn btn-outline" onClick={onAddCalendar}>
          Add daily reminder to Calendar (.ics)
        </button>
        <button type="button" className="btn btn-ghost" onClick={onSkip}>
          Maybe later
        </button>
      </div>
    </>
  );
}
