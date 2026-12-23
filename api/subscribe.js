import {
  getSubscriptionByEndpoint,
  isStoreConfigured,
  removeSubscriptionByEndpoint,
  saveSubscription,
} from './_lib/store.js';

function isValidSubscription(sub) {
  return (
    sub &&
    typeof sub === 'object' &&
    typeof sub.endpoint === 'string' &&
    sub.endpoint.startsWith('https://') &&
    sub.keys &&
    typeof sub.keys.p256dh === 'string' &&
    typeof sub.keys.auth === 'string'
  );
}

export default async function handler(req, res) {
  if (!isStoreConfigured()) {
    return res.status(503).json({
      error:
        'Push storage not configured yet. Connect Upstash Redis in Vercel Storage.',
    });
  }

  if (req.method === 'POST') {
    const body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body || {};
    const { subscription, reminderTime = '08:00', timeZone = 'Asia/Kolkata' } = body;

    if (!isValidSubscription(subscription)) {
      return res.status(400).json({ error: 'Invalid push subscription object.' });
    }

    const safeTime = /^\d{2}:\d{2}$/.test(reminderTime) ? reminderTime : '08:00';
    const existing = await getSubscriptionByEndpoint(subscription.endpoint);

    const record = {
      subscription,
      reminderTime: safeTime,
      timeZone: typeof timeZone === 'string' && timeZone ? timeZone : 'Asia/Kolkata',
      lastSentDate: existing ? existing.lastSentDate || null : null,
      updatedAt: new Date().toISOString(),
    };

    try {
      const id = await saveSubscription(record);
      return res.status(200).json({ ok: true, id, reminderTime: safeTime });
    } catch (err) {
      return res.status(500).json({ error: err.message || 'Failed to save subscription' });
    }
  }

  if (req.method === 'DELETE') {
    const body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body || {};
    const endpoint = body.endpoint;
    if (!endpoint || typeof endpoint !== 'string') {
      return res.status(400).json({ error: 'Missing endpoint.' });
    }
    try {
      await removeSubscriptionByEndpoint(endpoint);
      return res.status(200).json({ ok: true });
    } catch (err) {
      return res.status(500).json({ error: err.message || 'Failed to remove subscription' });
    }
  }

  res.setHeader('Allow', 'POST, DELETE');
  return res.status(405).json({ error: 'Method not allowed' });
}
