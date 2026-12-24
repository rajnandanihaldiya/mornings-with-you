import { useEffect, useMemo, useState } from 'react';
import { SongProvider } from './components/BackgroundSong.jsx';
import { BottomNav } from './components/BottomNav.jsx';
import { TimePickerModal } from './components/TimePickerModal.jsx';
import { ALL_LETTERS, getScheduleInfo } from './data/letters.js';
import {
  downloadDailyReminderICS,
  getNotificationPermission,
  hasNotifiedToday,
  markNotifiedToday,
  requestNotificationPermission,
  sendServerTestPush,
  showBrowserNotification,
  subscribeDeviceToPush,
  syncPushReminderTime,
  unsubscribeDeviceFromPush,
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
import { WaitingTeaser } from './screens/WaitingTeaser.jsx';
import { Welcome } from './screens/Welcome.jsx';

export default function App() {
  const devPreview = useMemo(() => {
    if (!import.meta.env.DEV) return { day: null, screen: null };
    const params = new URLSearchParams(window.location.search);
    const rawDay = Number(params.get('day'));
    const day =
      Number.isInteger(rawDay) && rawDay >= 1 && rawDay <= ALL_LETTERS.length
        ? rawDay
        : null;
    const screenParam = params.get('screen');
    return { day, screen: screenParam || null };
  }, []);

  const [nowTick, setNowTick] = useState(() => Date.now());
  const schedule = useMemo(() => getScheduleInfo(new Date(nowTick)), [nowTick]);
  const effectiveDay = devPreview.day ?? schedule.currentDay;
  const effectiveUnlocked = devPreview.day ?? schedule.unlockedCount;

  const [token, setToken] = useState(() => resolveInitialToken());
  const [appState, setAppState] = useState(() => loadAppState());
  const [screen, setScreen] = useState(() => {
    if (devPreview.screen) return devPreview.screen;
    if (devPreview.day) return devPreview.day === 365 ? 'day365' : 'today';
    return loadAppState().onboarded ? 'today' : 'welcome';
  });
  const [timePickerOpen, setTimePickerOpen] = useState(false);
  const [setupNotice, setSetupNotice] = useState('');
  const [reminderStatus, setReminderStatus] = useState('');

  const showTeaser =
    devPreview.screen === 'teaser' ||
    (!devPreview.day && !devPreview.screen && schedule.isBeforeStart);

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

  // Foreground daily notification fallback (if tab happens to be open at reminderTime)
  useEffect(() => {
    if (!token || showTeaser || !appState.remindersEnabled) return undefined;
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
  }, [token, showTeaser, appState.remindersEnabled, appState.reminderTime]);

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
    const pushTest = await sendServerTestPush();
    if (pushTest.ok) {
      setReminderStatus('Test background push sent via server! It should arrive in a moment.');
      return;
    }

    const localOk = await showBrowserNotification(
      '365 Mornings With You',
      `Test alert! Your daily reminder is set for ${formatReminderTime(appState.reminderTime)}.`,
      'mornings-test'
    );
    if (localOk) {
      setReminderStatus(
        pushTest.reason === 'no_subscription'
          ? 'Local test alert sent. (Background push server keys aren’t configured on Vercel yet.)'
          : 'Local test alert sent.'
      );
    } else {
      setReminderStatus(
        pushTest.message ||
          'Your browser did not display the notification. Check permissions or use the Calendar reminder instead.'
      );
    }
  };

  const handleRequestNotifications = async (fromSettings = false) => {
    setSetupNotice('');
    setReminderStatus('');

    const permission = getNotificationPermission();
    if (permission === 'unsupported') {
      const msg =
        'This browser doesn’t support web push notifications. On iPhone, add this site to Home Screen or use “Add daily reminder to Calendar (.ics)”.';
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

      const pushRes = await subscribeDeviceToPush(appState.reminderTime);
      let statusMsg = `Background push reminders active for ${formatReminderTime(appState.reminderTime)} — alerts arrive even when closed.`;

      if (!pushRes.ok) {
        statusMsg =
          pushRes.reason === 'not_configured'
            ? `Browser reminders enabled for ${formatReminderTime(appState.reminderTime)}. Add VAPID keys + Upstash Redis in Vercel to enable closed-browser push.`
            : `Reminders enabled locally (${pushRes.message || 'push registration pending'}).`;
      }

      await showBrowserNotification(
        'Morning reminders are on',
        pushRes.ok
          ? `You’ll get a daily push at ${formatReminderTime(appState.reminderTime)}, even when the browser is closed.`
          : `We’ll remind you at ${formatReminderTime(appState.reminderTime)} when this page is open.`,
        'mornings-enabled'
      );

      if (fromSettings) {
        setReminderStatus(statusMsg);
      } else {
        setReminderStatus(statusMsg);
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

  const handleToggleRemindersInSettings = async () => {
    if (appState.remindersEnabled) {
      updateState({ remindersEnabled: false });
      await unsubscribeDeviceFromPush();
      setReminderStatus('Daily push reminders turned off for this device.');
    } else {
      handleRequestNotifications(true);
    }
  };

  const handleUpdateReminderTime = async (nextTime) => {
    updateState({ reminderTime: nextTime });
    if (appState.remindersEnabled) {
      const synced = await syncPushReminderTime(nextTime);
      setReminderStatus(
        synced
          ? `Reminder time updated to ${formatReminderTime(nextTime)} (synced for push).`
          : `Reminder time updated to ${formatReminderTime(nextTime)}.`
      );
    } else {
      setReminderStatus(`Reminder time updated to ${formatReminderTime(nextTime)}.`);
    }
  };

  const unlockedCount = effectiveUnlocked;
  const visibleLetters = ALL_LETTERS.slice(0, unlockedCount);
  const currentLetter = ALL_LETTERS[effectiveDay - 1] || ALL_LETTERS[0];
  const nextLetter =
    currentLetter.day < ALL_LETTERS.length
      ? ALL_LETTERS[currentLetter.day]
      : null;

  const showBottomNav =
    token &&
    !showTeaser &&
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

    if (showTeaser) {
      return <WaitingTeaser onUnlock={() => setNowTick(Date.now())} />;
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
        return <Memories letters={visibleLetters} />;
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
            reminderTime={appState.reminderTime}
            isBeforeStart={schedule.isBeforeStart && currentLetter.day === 1}
            daysUntilStart={schedule.daysUntilStart}
            onOpenLocked={() => setScreen('locked')}
          />
        );
    }
  };

  return (
    <SongProvider>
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
              onSave={handleUpdateReminderTime}
              onClose={() => setTimePickerOpen(false)}
            />
          ) : null}
        </div>
      </div>
    </SongProvider>
  );
}
