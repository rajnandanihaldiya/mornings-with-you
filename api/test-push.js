import { configureWebPush, sendPushPayload } from './_lib/push.js';
import { getSubscriptionByEndpoint, isStoreConfigured } from './_lib/store.js';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed' });
  }

  if (!isStoreConfigured() || !configureWebPush()) {
    return res.status(503).json({
      error: 'Web Push is not configured yet on the server.',
    });
  }

  const body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body || {};
  const endpoint = body.endpoint;
  if (!endpoint || typeof endpoint !== 'string') {
    return res.status(400).json({ error: 'Missing subscription endpoint.' });
  }

  const record = await getSubscriptionByEndpoint(endpoint);
  if (!record || !record.subscription) {
    return res.status(404).json({
      error: 'Subscription not found. Turn Daily reminders off and back on.',
    });
  }

  try {
    await sendPushPayload(record.subscription, {
      title: '365 Mornings With You',
      body: `Test push arrived! Daily reminders are set for ${record.reminderTime}.`,
      tag: 'mornings-test',
      url: '/',
    });
    return res.status(200).json({ ok: true });
  } catch (err) {
    const status = err && err.statusCode ? err.statusCode : 500;
    return res.status(status === 410 || status === 404 ? 410 : 500).json({
      error:
        status === 410 || status === 404
          ? 'Push subscription expired. Re-enable Daily reminders.'
          : err.message || 'Push send failed.',
    });
  }
}
