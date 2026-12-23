const STATE_KEY = 'mornings_app_state';

export const DEFAULT_STATE = {
  onboarded: false,
  remindersEnabled: false,
  reminderTime: '08:00', // 24h HH:mm
  savedIds: [],
};

export function loadAppState() {
  try {
    const raw = window.localStorage.getItem(STATE_KEY);
    if (!raw) return { ...DEFAULT_STATE };
    const parsed = JSON.parse(raw);
    return {
      ...DEFAULT_STATE,
      onboarded: Boolean(parsed.onboarded),
      remindersEnabled: Boolean(parsed.remindersEnabled),
      reminderTime:
        typeof parsed.reminderTime === 'string'
          ? parsed.reminderTime
          : DEFAULT_STATE.reminderTime,
      savedIds: Array.isArray(parsed.savedIds) ? parsed.savedIds : DEFAULT_STATE.savedIds,
    };
  } catch {
    return { ...DEFAULT_STATE };
  }
}

export function saveAppState(state) {
  try {
    window.localStorage.setItem(STATE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage errors
  }
}

export function formatReminderTime(time24) {
  if (!time24 || !time24.includes(':')) return '8:00 AM';
  const [hStr, mStr] = time24.split(':');
  const h = Number(hStr);
  const m = Number(mStr);
  if (Number.isNaN(h) || Number.isNaN(m)) return '8:00 AM';
  const period = h >= 12 ? 'PM' : 'AM';
  const hour12 = h % 12 === 0 ? 12 : h % 12;
  const min = String(m).padStart(2, '0');
  return `${hour12}:${min} ${period}`;
}

export function getNotificationPermission() {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return 'unsupported';
  }
  return Notification.permission;
}
