import * as webpush from 'web-push';

export function getVapidConfig() {
  const publicKey = (process.env.VAPID_PUBLIC_KEY || '').trim();
  const privateKey = (process.env.VAPID_PRIVATE_KEY || '').trim();
  const subject = (
    process.env.VAPID_SUBJECT || 'mailto:mornings@example.com'
  ).trim();

  if (!publicKey || !privateKey) return null;
  return { publicKey, privateKey, subject };
}

export function configureWebPush() {
  const vapid = getVapidConfig();
  if (!vapid) return false;
  webpush.setVapidDetails(vapid.subject, vapid.publicKey, vapid.privateKey);
  return true;
}

export async function sendPushPayload(subscription, payload) {
  return webpush.sendNotification(subscription, JSON.stringify(payload));
}

export function getLocalNowParts(timeZone = 'Asia/Kolkata', now = new Date()) {
  let safeTz = timeZone || 'Asia/Kolkata';
  try {
    new Intl.DateTimeFormat('en-US', { timeZone: safeTz }).format(now);
  } catch {
    safeTz = 'Asia/Kolkata';
  }

  const formatter = new Intl.DateTimeFormat('en-CA', {
    timeZone: safeTz,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  });

  const parts = {};
  for (const p of formatter.formatToParts(now)) {
    parts[p.type] = p.value;
  }

  const year = Number(parts.year);
  const month = Number(parts.month);
  const day = Number(parts.day);
  const hour = Number(parts.hour);
  const minute = Number(parts.minute);
  const dateISO = `${parts.year}-${parts.month}-${parts.day}`;

  return {
    timeZone: safeTz,
    year,
    month,
    day,
    hour,
    minute,
    dateISO,
    minutesOfDay: hour * 60 + minute,
  };
}

export function parseTimeToMinutes(time24 = '08:00') {
  const [hStr, mStr] = String(time24 || '08:00').split(':');
  const h = Number(hStr);
  const m = Number(mStr);
  if (Number.isNaN(h) || Number.isNaN(m)) return 8 * 60;
  return h * 60 + m;
}

export function getDayNumberForLocalDate(localParts) {
  const startUtc = Date.UTC(2026, 11, 25); // 25 Dec 2026
  const todayUtc = Date.UTC(localParts.year, localParts.month - 1, localParts.day);
  const diff = Math.floor((todayUtc - startUtc) / 86400000);
  if (diff < 0) return { day: 1, beforeStart: true, afterEnd: false };
  if (diff >= 364) return { day: 365, beforeStart: false, afterEnd: diff > 364 };
  return { day: diff + 1, beforeStart: false, afterEnd: false };
}
