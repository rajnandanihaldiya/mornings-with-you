import { useEffect, useMemo, useState } from 'react';
import { BottomNav } from './components/BottomNav.jsx';
import { TimePickerModal } from './components/TimePickerModal.jsx';
import { ALL_LETTERS, getScheduleInfo } from './data/letters.js';
import {
  downloadDailyReminderICS,
  getNotificationPermission,
  hasNotifiedToday,
  markNotifiedToday,
  requestNotificationPermission,
  showBrowserNotification,
} from './lib/notifications.js';
import { formatReminderTime, loadAppState, saveAppState } from './lib/storage.js';
import { resolveInitialToken, saveToken } from './lib/token.js';
import { Day365 } from './screens/Day365.jsx';
import { Journey } from './screens/Journey.jsx';
import { Loading } from './screens/Loading.jsx';
import { LockedLetter } from './screens/LockedLetter.jsx';
import { Memories } from './screens/Memories.jsx';
import { NotificationsBlocked } from './screens/NotificationsBlocked.jsx';
import { NotificationSetup } from './screens/NotificationSetup.jsx';
import { PrivateLinkGate } from './screens/PrivateLinkGate.jsx';
import { Settings } from './screens/Settings.jsx';
import { Today } from './screens/Today.jsx';
import { Welcome } from './screens/Welcome.jsx';

export default function App() {
  const schedule = useMemo(() => getScheduleInfo(), []);
  const [token, setToken] = useState(() => resolveInitialToken());
  const [appState, setAppState] = useState(() => loadAppState());
  const [screen, setScreen] = useState(() =>
    loadAppState().onboarded ? 'today' : 'welcome'
  );
  const [timePickerOpen, setTimePickerOpen] = useState(false);
  const [setupNotice, setSetupNotice] = useState('');
  const [reminderStatus, setReminderStatus] = useState('');

  // Sync URL hash changes (e.g. navigating to /#k=TOKEN while tab is open)
  useEffect(() => {
    const onHashChange = () => {
      const nextToken = resolveInitialToken();
      if (nextToken) {
        setToken(nextToken);
      }
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  // Persist app state to localStorage
  useEffect(() => {
    saveAppState(appState);
  }, [appState]);

  // Foreground daily notification scheduler (fires once per day when tab is open)
  useEffect(() => {
    if (!token || !appState.remindersEnabled) return undefined;
    if (getNotificationPermission() !== 'granted') return undefined;

    const checkAndNotify = () => {
      const now = new Date();
      if (hasNotifiedToday(now)) return;
      const [hStr, mStr] = (appState.reminderTime || '08:00').split(':');
      const targetHour = Number(hStr);
      const targetMin = Number(mStr);
      if (Number.isNaN(targetHour) || Number.isNaN(targetMin)) return;

      const nowMinutes = now.getHours() * 60 + now.getMinutes();
      const targetMinutes = targetHour * 60 + targetMin;

      // Fire within the scheduled day once target time has arrived
      if (nowMinutes >= targetMinutes) {
        const info = getScheduleInfo(now);
        const letter = ALL_LETTERS[info.currentDay - 1] || ALL_LETTERS[0];
        markNotifiedToday(now);
        showBrowserNotification(
          `365 Mornings · ${letter.numberLabel}`,
          info.isBeforeStart
            ? 'Your first morning letter arrives 25 Dec 2026.'
            : `${letter.quote} — Open today’s letter.`
        );
      }
    };

    checkAndNotify();
    const interval = window.setInterval(checkAndNotify, 30000);
    return () => window.clearInterval(interval);
  }, [token, appState.remindersEnabled, appState.reminderTime]);

  const updateState = (patch) => {
    setAppState((prev) => ({
      ...prev,
      ...(typeof patch === 'function' ? patch(prev) : patch),
    }));
  };

  const handleUnlockWithToken = (rawToken) => {
    const saved = saveToken(rawToken);
    if (saved) setToken(saved);
  };

  const handleFinishOnboarding = (remindersEnabled) => {
    updateState({ onboarded: true, remindersEnabled });
    setSetupNotice('');
    setScreen('loading');
    window.setTimeout(() => {
      setScreen('today');
    }, 650);
  };

  const handleAddCalendar = () => {
    downloadDailyReminderICS(appState.reminderTime);
    const msg = `Downloaded daily ${formatReminderTime(appState.reminderTime)} calendar reminder (.ics). Open it to add it to your Calendar.`;
    if (screen === 'settings') {
      setReminderStatus(msg);
    } else {
      setSetupNotice(msg);
    }
  };

  const handleSendTestNotification = async () => {
    const ok = await showBrowserNotification(
      '365 Mornings With You',
      `Test alert! Your daily reminder is set for ${formatReminderTime(appState.reminderTime)}.`,
      'mornings-test'
    );
    if (ok) {
      setReminderStatus('Test notification sent.');
    } else {
      setReminderStatus(
        'Your browser did not display the notification. Check site permissions or use the Calendar reminder instead.'
      );
    }
  };

  const handleRequestNotifications = async (fromSettings = false) => {
    setSetupNotice('');
    setReminderStatus('');

    const permission = getNotificationPermission();
    if (permission === 'unsupported') {
      const msg =
        'This browser doesn’t support web notifications. Use “Add daily reminder to Calendar (.ics)” so your phone still reminds you every morning.';
      if (fromSettings) {
        setReminderStatus(msg);
      } else {
        setSetupNotice(msg);
      }
      return;
    }

    if (permission === 'denied') {
      setScreen('blocked');
      return;
    }

    const result = await requestNotificationPermission();
    if (result === 'granted') {
      updateState({ remindersEnabled: true });
      await showBrowserNotification(
        'Morning reminders are on',
        `We’ll remind you at ${formatReminderTime(appState.reminderTime)} when this page is open. Add the Calendar reminder for alerts even when closed.`,
        'mornings-enabled'
      );
      if (fromSettings) {
        setReminderStatus(
          `Reminders enabled for ${formatReminderTime(appState.reminderTime)}.`
        );
      } else {
        handleFinishOnboarding(true);
      }
    } else if (result === 'denied') {
      setScreen('blocked');
    } else {
      const msg =
        'Permission prompt was dismissed. Tap “Enable reminders” again or use the Calendar reminder (.ics) below.';
      if (fromSettings) {
        setReminderStatus(msg);
      } else {
        setSetupNotice(msg);
      }
    }
  };

  const handleToggleRemindersInSettings = () => {
    if (appState.remindersEnabled) {
      updateState({ remindersEnabled: false });
      setReminderStatus('Daily browser reminders turned off.');
    } else {
      handleRequestNotifications(true);
    }
  };

  const handleToggleSave = (letterId) => {
    updateState((prev) => {
      const exists = prev.savedIds.includes(letterId);
      return {
        savedIds: exists
          ? prev.savedIds.filter((id) => id !== letterId)
          : [...prev.savedIds, letterId],
      };
    });
  };

  const unlockedCount = schedule.unlockedCount;
  const visibleLetters = ALL_LETTERS.slice(0, unlockedCount);
  const currentLetter = ALL_LETTERS[schedule.currentDay - 1] || ALL_LETTERS[0];
  const nextLetter =
    currentLetter.day < ALL_LETTERS.length
      ? ALL_LETTERS[currentLetter.day]
      : null;

  const showBottomNav =
    token &&
    ['today', 'memories', 'journey', 'settings', 'locked', 'loading', 'day365'].includes(
      screen
    );

  const activeTab =
    screen === 'locked' || screen === 'loading' || screen === 'day365'
      ? 'today'
      : screen;

  const renderScreen = () => {
    if (!token) {
      return <PrivateLinkGate onUnlock={handleUnlockWithToken} />;
    }

    switch (screen) {
      case 'welcome':
        return <Welcome onStart={() => setScreen('notifications')} />;
      case 'notifications':
        return (
          <NotificationSetup
            reminderTime={appState.reminderTime}
            notice={setupNotice}
            onBack={() => setScreen('welcome')}
            onEditTime={() => setTimePickerOpen(true)}
            onEnable={() => handleRequestNotifications(false)}
            onAddCalendar={handleAddCalendar}
            onSkip={() => handleFinishOnboarding(false)}
          />
        );
      case 'blocked':
        return (
          <NotificationsBlocked
            onRetry={() => handleRequestNotifications(appState.onboarded)}
            onAddCalendar={handleAddCalendar}
            onContinue={() => handleFinishOnboarding(false)}
          />
        );
      case 'loading':
        return <Loading />;
      case 'locked':
        return (
          <LockedLetter
            nextLetter={nextLetter}
            reminderTime={appState.reminderTime}
            onBackToToday={() => setScreen('today')}
          />
        );
      case 'day365':
        return <Day365 onRevisit={() => setScreen('memories')} />;
      case 'memories':
        return (
          <Memories
            letters={visibleLetters}
            savedIds={appState.savedIds}
            onToggleSave={handleToggleSave}
          />
        );
      case 'journey':
        return <Journey openedCount={unlockedCount} />;
      case 'settings':
        return (
          <Settings
            remindersEnabled={appState.remindersEnabled}
            reminderTime={appState.reminderTime}
            reminderStatus={reminderStatus}
            hasToken={Boolean(token)}
            onToggleReminders={handleToggleRemindersInSettings}
            onSendTestNotification={handleSendTestNotification}
            onAddCalendar={handleAddCalendar}
            onEditTime={() => setTimePickerOpen(true)}
          />
        );
      case 'today':
      default:
        if (currentLetter.day === 365) {
          return <Day365 onRevisit={() => setScreen('memories')} />;
        }
        return (
          <Today
            letter={currentLetter}
            isSaved={appState.savedIds.includes(currentLetter.id)}
            reminderTime={appState.reminderTime}
            isBeforeStart={schedule.isBeforeStart && currentLetter.day === 1}
            daysUntilStart={schedule.daysUntilStart}
            onToggleSave={handleToggleSave}
            onOpenLocked={() => setScreen('locked')}
          />
        );
    }
  };

  return (
    <div className="viewport-backdrop">
      <div className="app-shell">
        {renderScreen()}

        {showBottomNav ? (
          <BottomNav
            activeTab={activeTab}
            onNavigate={(tab) => setScreen(tab)}
          />
        ) : null}

        {timePickerOpen ? (
          <TimePickerModal
            value={appState.reminderTime}
            onSave={(nextTime) => {
              updateState({ reminderTime: nextTime });
              setReminderStatus(`Reminder time updated to ${formatReminderTime(nextTime)}.`);
            }}
            onClose={() => setTimePickerOpen(false)}
          />
        ) : null}
      </div>
    </div>
  );
}
