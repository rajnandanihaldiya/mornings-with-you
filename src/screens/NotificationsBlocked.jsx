import { ArrowRightIcon, BellOffIcon } from '../components/Icons.jsx';
import { Masthead } from '../components/Masthead.jsx';
import { PostageStamp } from '../components/PostageStamp.jsx';

export function NotificationsBlocked({ onRetry, onAddCalendar, onContinue }) {
  return (
    <>
      <Masthead title="365 Mornings With You" badge="REMINDERS" />

      <main className="screen-body">
        <div className="delivery-banner">
          <PostageStamp
            variant="large"
            label="365"
            icon={<BellOffIcon size={30} />}
          />
          <p className="delivery-script">a little detour</p>
        </div>

        <div className="page-intro">
          <p className="eyebrow">Delivery notice</p>
          <h1 className="page-title page-title--compact">
            Notifications
            <br />
            are blocked
          </h1>
          <p className="page-subtitle">
            Your browser isn’t allowing reminders. Your letters will still be here
            every morning.
          </p>
        </div>

        <section className="notice-card" aria-label="How to turn notifications back on">
          <p className="eyebrow">How to turn them back on</p>
          <ol className="notice-steps">
            <li>Open this site’s permissions in your browser.</li>
            <li>Set Notifications to Allow, then return here.</li>
          </ol>
        </section>
      </main>

      <div className="bottom-actions">
        <button type="button" className="btn btn-primary" onClick={onRetry}>
          <span>I’ve updated my permissions</span>
          <ArrowRightIcon size={17} />
        </button>
        <button type="button" className="btn btn-outline" onClick={onAddCalendar}>
          Use daily Calendar reminder (.ics)
        </button>
        <button type="button" className="btn btn-ghost" onClick={onContinue}>
          Continue without reminders
        </button>
      </div>
    </>
  );
}
