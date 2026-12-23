const LAST_NOTIFIED_KEY = 'mornings_last_notified_date';

export function getNotificationPermission() {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return 'unsupported';
  }
  return Notification.permission;
}

export async function requestNotificationPermission() {
  const current = getNotificationPermission();
  if (current === 'unsupported') return 'unsupported';
  if (current === 'granted' || current === 'denied') return current;

  return new Promise((resolve) => {
    try {
      const maybePromise = Notification.requestPermission((legacyResult) => {
        resolve(legacyResult || getNotificationPermission());
      });
      if (maybePromise && typeof maybePromise.then === 'function') {
        maybePromise
          .then((res) => resolve(res || getNotificationPermission()))
          .catch(() => resolve(getNotificationPermission()));
      }
    } catch {
      resolve(getNotificationPermission());
    }
  });
}

function urlBase64ToUint8Array(base64String) {
  const padding = '='.repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/');
  const raw = window.atob(base64);
  const out = new Uint8Array(raw.length);
  for (let i = 0; i < raw.length; i++) {
    out[i] = raw.charCodeAt(i);
  }
  return out;
}

export function getDeviceTimeZone() {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || 'Asia/Kolkata';
  } catch {
    return 'Asia/Kolkata';
  }
}

export async function getSwRegistration() {
  if (typeof navigator === 'undefined' || !('serviceWorker' in navigator)) {
    return null;
  }
  try {
    const existing = await navigator.serviceWorker.getRegistration('/sw.js');
    if (existing) return existing;
    return await navigator.serviceWorker.register('/sw.js');
  } catch {
    return null;
  }
}

export async function fetchPushConfig() {
  try {
    const res = await fetch('/api/vapid-public-key');
    if (!res.ok) return { configured: false, publicKey: null };
    return await res.json();
  } catch {
    return { configured: false, publicKey: null };
  }
}

export async function subscribeDeviceToPush(reminderTime = '08:00') {
  const cfg = await fetchPushConfig();
  if (!cfg.configured || !cfg.publicKey) {
    return { ok: false, reason: 'not_configured', config: cfg };
  }

  const reg = await getSwRegistration();
  if (!reg || !reg.pushManager) {
    return { ok: false, reason: 'unsupported' };
  }

  try {
    let sub = await reg.pushManager.getSubscription();
    if (!sub) {
      sub = await reg.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: urlBase64ToUint8Array(cfg.publicKey),
      });
    }

    const res = await fetch('/api/subscribe', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        subscription: sub.toJSON(),
        reminderTime,
        timeZone: getDeviceTimeZone(),
      }),
    });

    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      return { ok: false, reason: 'server_error', message: data.error };
    }

    return { ok: true, subscription: sub.toJSON() };
  } catch (err) {
    return { ok: false, reason: 'subscribe_error', message: err.message };
  }
}

export async function syncPushReminderTime(reminderTime) {
  const reg = await getSwRegistration();
  if (!reg || !reg.pushManager) return false;
  try {
    const sub = await reg.pushManager.getSubscription();
    if (!sub) return false;
    const res = await fetch('/api/subscribe', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        subscription: sub.toJSON(),
        reminderTime,
        timeZone: getDeviceTimeZone(),
      }),
    });
    return res.ok;
  } catch {
    return false;
  }
}

export async function unsubscribeDeviceFromPush() {
  const reg = await getSwRegistration();
  if (!reg || !reg.pushManager) return false;
  try {
    const sub = await reg.pushManager.getSubscription();
    if (!sub) return false;
    const endpoint = sub.endpoint;
    await fetch('/api/subscribe', {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ endpoint }),
    }).catch(() => {});
    await sub.unsubscribe().catch(() => {});
    return true;
  } catch {
    return false;
  }
}

export async function sendServerTestPush() {
  const reg = await getSwRegistration();
  if (!reg || !reg.pushManager) {
    return { ok: false, reason: 'unsupported' };
  }
  try {
    const sub = await reg.pushManager.getSubscription();
    if (!sub) {
      return { ok: false, reason: 'no_subscription' };
    }
    const res = await fetch('/api/test-push', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ endpoint: sub.endpoint }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      return { ok: false, reason: 'server_error', message: data.error };
    }
    return { ok: true };
  } catch (err) {
    return { ok: false, reason: 'network_error', message: err.message };
  }
}

export async function showBrowserNotification(title, body, tag = 'mornings-letter') {
  if (getNotificationPermission() !== 'granted') {
    return false;
  }

  const reg = await getSwRegistration();
  if (reg && typeof reg.showNotification === 'function') {
    try {
      await reg.showNotification(title, {
        body,
        tag,
        renotify: true,
      });
      return true;
    } catch {
      // Fall through to window Notification API
    }
  }

  try {
    new Notification(title, { body, tag });
    return true;
  } catch {
    return false;
  }
}

export function getLocalDateKey(now = new Date()) {
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function hasNotifiedToday(now = new Date()) {
  try {
    return window.localStorage.getItem(LAST_NOTIFIED_KEY) === getLocalDateKey(now);
  } catch {
    return false;
  }
}

export function markNotifiedToday(now = new Date()) {
  try {
    window.localStorage.setItem(LAST_NOTIFIED_KEY, getLocalDateKey(now));
  } catch {
    // Ignore storage errors
  }
}

/**
 * Generates and downloads a recurring 365-day calendar reminder (.ics)
 * starting 25 Dec 2026 at the user's chosen local reminder time.
 */
export function downloadDailyReminderICS(reminderTime = '08:00') {
  const [hStr, mStr] = (reminderTime || '08:00').split(':');
  const hh = String(Math.max(0, Math.min(23, Number(hStr) || 8))).padStart(2, '0');
  const mm = String(Math.max(0, Math.min(59, Number(mStr) || 0))).padStart(2, '0');

  const endMinTotal = Number(mm) + 10;
  const endH = String((Number(hh) + Math.floor(endMinTotal / 60)) % 24).padStart(2, '0');
  const endM = String(endMinTotal % 60).padStart(2, '0');

  const now = new Date();
  const stamp = [
    now.getUTCFullYear(),
    String(now.getUTCMonth() + 1).padStart(2, '0'),
    String(now.getUTCDate()).padStart(2, '0'),
    'T',
    String(now.getUTCHours()).padStart(2, '0'),
    String(now.getUTCMinutes()).padStart(2, '0'),
    String(now.getUTCSeconds()).padStart(2, '0'),
    'Z',
  ].join('');

  const pageUrl = typeof window !== 'undefined' ? `${window.location.origin}/` : '';

  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//365 Mornings With You//Morning Reminder//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `UID:365-mornings-reminder-${hh}${mm}@mornings-with-you`,
    `DTSTAMP:${stamp}`,
    `DTSTART:20261225T${hh}${mm}00`,
    `DTEND:20261225T${endH}${endM}00`,
    'RRULE:FREQ=DAILY;COUNT=365',
    'SUMMARY:365 Mornings With You — Open today’s letter',
    `DESCRIPTION:A little letter is waiting for you this morning.${pageUrl ? ` ${pageUrl}` : ''}`,
    'BEGIN:VALARM',
    'ACTION:DISPLAY',
    'DESCRIPTION:Your morning letter is waiting',
    'TRIGGER:PT0M',
    'END:VALARM',
    'END:VEVENT',
    'END:VCALENDAR',
  ];

  const blob = new Blob([lines.join('\r\n')], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = '365-mornings-reminder.ics';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
