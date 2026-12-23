import {
  configureWebPush,
  getDayNumberForLocalDate,
  getLocalNowParts,
  parseTimeToMinutes,
  sendPushPayload,
} from './_lib/push.js';
import {
  isStoreConfigured,
  listSubscriptions,
  removeSubscriptionById,
  saveSubscription,
} from './_lib/store.js';

function isAuthorized(req) {
  const secret = (process.env.CRON_SECRET || '').trim();
  if (!secret) {
    // Allow Vercel cron header only if secret is intentionally unset
    return req.headers['x-vercel-cron'] === '1';
  }
  const auth = req.headers.authorization || '';
  if (auth === `Bearer ${secret}`) return true;
  const querySecret = req.query && req.query.secret ? String(req.query.secret) : '';
  return querySecret === secret;
}

export default async function handler(req, res) {
  if (req.method !== 'GET' && req.method !== 'POST') {
    res.setHeader('Allow', 'GET, POST');
    return res.status(405).json({ error: 'Method not allowed' });
  }

  if (!isAuthorized(req)) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  if (!isStoreConfigured() || !configureWebPush()) {
    return res.status(503).json({
      error: 'Web Push or Redis storage is not configured.',
    });
  }

  const force = req.query && req.query.force === '1';
  const now = new Date();
  const subs = await listSubscriptions();

  let sent = 0;
  let skipped = 0;
  let removed = 0;
  let failed = 0;

  for (const record of subs) {
    const local = getLocalNowParts(record.timeZone, now);
    const targetMinutes = parseTimeToMinutes(record.reminderTime);
    const dayInfo = getDayNumberForLocalDate(local);

    if (!force) {
      if (record.lastSentDate === local.dateISO) {
        skipped++;
        continue;
      }
      if (dayInfo.afterEnd) {
        skipped++;
        continue;
      }
      if (local.minutesOfDay < targetMinutes) {
        skipped++;
        continue;
      }
    }

    const padded = String(dayInfo.day).padStart(3, '0');
    const payload = {
      title: `365 Mornings · No. ${padded}`,
      body: dayInfo.beforeStart
        ? 'Your first morning letter arrives 25 Dec 2026.'
        : 'Today’s morning letter is waiting for you. ❤️',
      tag: `mornings-day-${padded}`,
      url: '/',
    };

    try {
      await sendPushPayload(record.subscription, payload);
      await saveSubscription({
        subscription: record.subscription,
        reminderTime: record.reminderTime,
        timeZone: record.timeZone,
        lastSentDate: local.dateISO,
        updatedAt: new Date().toISOString(),
      });
      sent++;
    } catch (err) {
      const status = err && err.statusCode;
      if (status === 404 || status === 410) {
        await removeSubscriptionById(record.id);
        removed++;
      } else {
        failed++;
      }
    }
  }

  return res.status(200).json({
    ok: true,
    total: subs.length,
    sent,
    skipped,
    removed,
    failed,
  });
}
