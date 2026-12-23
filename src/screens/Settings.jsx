import { useState } from 'react';
import {
  BellIcon,
  ChevronRightIcon,
  ClockIcon,
  CloseIcon,
  GlobeIcon,
  InfoIcon,
} from '../components/Icons.jsx';
import { Masthead } from '../components/Masthead.jsx';
import { formatReminderTime } from '../lib/storage.js';

export function Settings({
  remindersEnabled,
  reminderTime,
  reminderStatus,
  hasToken,
  onToggleReminders,
  onSendTestNotification,
  onAddCalendar,
  onEditTime,
}) {
  const [aboutOpen, setAboutOpen] = useState(false);

  return (
    <>
      <Masthead title="365 Mornings With You" />

      <main className="screen-body screen-body--with-nav">
        <div className="page-intro">
          <p className="eyebrow">Make it yours</p>
          <h1 className="page-title">Settings</h1>
          <p className="page-subtitle">A few ways to make these mornings yours.</p>
        </div>

        <section className="settings-group" aria-label="Morning reminders">
          <p className="eyebrow">Morning reminders</p>
          <div className="settings-card">
            <div className="setting-row">
              <span className="setting-icon" aria-hidden="true">
                <BellIcon size={19} />
              </span>
              <div className="setting-text">
                <p className="setting-title">Daily reminders</p>
                <p className="setting-sub">
                  {remindersEnabled
                    ? 'On · one reminder per morning'
                    : 'Off · open anytime you like'}
                </p>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={remindersEnabled}
                aria-label="Toggle daily reminders"
                className="switch"
                onClick={onToggleReminders}
              >
                <span className="switch-thumb" />
              </button>
            </div>

            <button
              type="button"
              className="setting-row setting-row--interactive"
              onClick={onEditTime}
            >
              <span className="setting-icon" aria-hidden="true">
                <ClockIcon size={19} />
              </span>
              <div className="setting-text">
                <p className="setting-title">Reminder time</p>
                <p className="setting-sub">{formatReminderTime(reminderTime)}</p>
              </div>
              <span className="setting-chevron" aria-hidden="true">
                <ChevronRightIcon size={17} />
              </span>
            </button>

            <button
              type="button"
              className="setting-row setting-row--interactive"
              onClick={onAddCalendar}
            >
              <span className="setting-icon" aria-hidden="true">
                <ClockIcon size={19} />
              </span>
              <div className="setting-text">
                <p className="setting-title">Add to phone calendar</p>
                <p className="setting-sub">
                  Most reliable · rings even when closed
                </p>
              </div>
              <span className="setting-chevron" aria-hidden="true">
                <ChevronRightIcon size={17} />
              </span>
            </button>

            {remindersEnabled ? (
              <button
                type="button"
                className="setting-row setting-row--interactive"
                onClick={onSendTestNotification}
              >
                <span className="setting-icon" aria-hidden="true">
                  <BellIcon size={19} />
                </span>
                <div className="setting-text">
                  <p className="setting-title">Send test notification</p>
                  <p className="setting-sub">Check that alerts show up now</p>
                </div>
                <span className="setting-chevron" aria-hidden="true">
                  <ChevronRightIcon size={17} />
                </span>
              </button>
            ) : null}

            <div className="setting-row">
              <span className="setting-icon" aria-hidden="true">
                <GlobeIcon size={19} />
              </span>
              <div className="setting-text">
                <p className="setting-title">Time zone</p>
                <p className="setting-sub">Use device time</p>
              </div>
            </div>
          </div>

          {reminderStatus ? (
            <p className="inline-feedback">{reminderStatus}</p>
          ) : (
            <p className="setting-helper-note">
              Background push sends a daily alert even when the browser is closed
              (requires server keys in Vercel). On iPhone, add the site to your
              Home Screen or use <strong>Add to phone calendar</strong>.
            </p>
          )}
        </section>

        <section className="settings-group" aria-label="About">
          <p className="eyebrow">About</p>
          <div className="settings-card">
            <button
              type="button"
              className="setting-row setting-row--interactive"
              onClick={() => setAboutOpen(true)}
            >
              <span className="setting-icon" aria-hidden="true">
                <InfoIcon size={19} />
              </span>
              <div className="setting-text">
                <p className="setting-title">About this site</p>
                <p className="setting-sub">25 Dec 2026 – 24 Dec 2027 · 365 letters</p>
              </div>
              <span className="setting-chevron" aria-hidden="true">
                <ChevronRightIcon size={17} />
              </span>
            </button>
          </div>
        </section>

        <section className="signoff-card">
          <p className="signoff-title">With love, always</p>
          <p className="signoff-text">
            Your letters are here whether reminders are on or off.
          </p>
        </section>
      </main>

      {aboutOpen ? (
        <div
          className="sheet-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="about-sheet-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) setAboutOpen(false);
          }}
        >
          <div className="sheet-panel">
            <div className="sheet-header">
              <h2 id="about-sheet-title" className="sheet-title">
                About this site
              </h2>
              <button
                type="button"
                className="sheet-close"
                aria-label="Close"
                onClick={() => setAboutOpen(false)}
              >
                <CloseIcon size={17} />
              </button>
            </div>

            <p className="page-subtitle" style={{ marginBottom: 10 }}>
              365 thoughts to inspire you, and 365 little reminders that you are
              loved — one new letter every morning from 25 December 2026 to
              24 December 2027.
            </p>
            <p className="page-subtitle" style={{ marginBottom: 18 }}>
              Private link status:{' '}
              <strong style={{ color: 'var(--text-accent)' }}>
                {hasToken ? 'Saved on this device' : 'Not saved'}
              </strong>
            </p>

            <p className="signoff-title" style={{ margin: 0 }}>
              Made just for you.
            </p>
          </div>
        </div>
      ) : null}
    </>
  );
}
