import { useEffect, useMemo, useState } from 'react';
import { BottomNav } from './components/BottomNav.jsx';
import { TimePickerModal } from './components/TimePickerModal.jsx';
import { ALL_LETTERS, getScheduleInfo } from './data/letters.js';
import {
  getNotificationPermission,
  loadAppState,
  saveAppState,
} from './lib/storage.js';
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
    setScreen('loading');
    window.setTimeout(() => {
      setScreen('today');
    }, 650);
  };

  const handleRequestNotifications = async (fromSettings = false) => {
    const permission = getNotificationPermission();
    if (permission === 'unsupported') {
      if (fromSettings) {
        updateState({ remindersEnabled: !appState.remindersEnabled });
      } else {
        handleFinishOnboarding(true);
      }
      return;
    }

    if (permission === 'denied') {
      setScreen('blocked');
      return;
    }

    try {
      const result = await Notification.requestPermission();
      if (result === 'granted') {
        if (fromSettings) {
          updateState({ remindersEnabled: true });
        } else {
          handleFinishOnboarding(true);
        }
      } else if (result === 'denied') {
        setScreen('blocked');
      }
    } catch {
      if (!fromSettings) handleFinishOnboarding(false);
    }
  };

  const handleToggleRemindersInSettings = () => {
    if (appState.remindersEnabled) {
      updateState({ remindersEnabled: false });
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
            onBack={() => setScreen('welcome')}
            onEditTime={() => setTimePickerOpen(true)}
            onEnable={() => handleRequestNotifications(false)}
            onSkip={() => handleFinishOnboarding(false)}
          />
        );
      case 'blocked':
        return (
          <NotificationsBlocked
            onRetry={() => handleRequestNotifications(appState.onboarded)}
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
            hasToken={Boolean(token)}
            onToggleReminders={handleToggleRemindersInSettings}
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
            onSave={(nextTime) => updateState({ reminderTime: nextTime })}
            onClose={() => setTimePickerOpen(false)}
          />
        ) : null}
      </div>
    </div>
  );
}
