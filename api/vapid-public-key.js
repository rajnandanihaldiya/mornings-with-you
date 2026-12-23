import { getVapidConfig } from './_lib/push.js';
import { isStoreConfigured } from './_lib/store.js';

export default function handler(req, res) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const vapid = getVapidConfig();
  const storeReady = isStoreConfigured();
  const configured = Boolean(vapid && storeReady);

  return res.status(200).json({
    configured,
    hasVapid: Boolean(vapid),
    hasStore: storeReady,
    publicKey: vapid ? vapid.publicKey : null,
  });
}
