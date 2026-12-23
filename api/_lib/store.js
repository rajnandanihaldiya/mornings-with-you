import crypto from 'node:crypto';

const HASH_KEY = 'mornings:push_subs';

function getRedisConfig() {
  const url =
    process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL || '';
  const token =
    process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN || '';
  if (!url || !token) return null;
  return { url: url.replace(/\/$/, ''), token };
}

export function isStoreConfigured() {
  return Boolean(getRedisConfig());
}

async function redisCommand(commandArgs) {
  const cfg = getRedisConfig();
  if (!cfg) {
    throw new Error(
      'Redis storage is not configured. Add Upstash Redis in Vercel Storage (sets UPSTASH_REDIS_REST_URL / UPSTASH_REDIS_REST_TOKEN).'
    );
  }

  const res = await fetch(cfg.url, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${cfg.token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(commandArgs),
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Redis REST error (${res.status}): ${text}`);
  }

  const data = await res.json();
  if (data.error) {
    throw new Error(`Redis command error: ${data.error}`);
  }
  return data.result;
}

export function subscriptionKey(endpoint) {
  return crypto.createHash('sha256').update(endpoint).digest('hex').slice(0, 24);
}

export async function saveSubscription(record) {
  const id = subscriptionKey(record.subscription.endpoint);
  await redisCommand(['HSET', HASH_KEY, id, JSON.stringify(record)]);
  return id;
}

export async function getSubscriptionByEndpoint(endpoint) {
  const id = subscriptionKey(endpoint);
  const raw = await redisCommand(['HGET', HASH_KEY, id]);
  if (!raw) return null;
  try {
    return { id, ...JSON.parse(raw) };
  } catch {
    return null;
  }
}

export async function removeSubscriptionById(id) {
  await redisCommand(['HDEL', HASH_KEY, id]);
}

export async function removeSubscriptionByEndpoint(endpoint) {
  const id = subscriptionKey(endpoint);
  await removeSubscriptionById(id);
}

export async function listSubscriptions() {
  const raw = await redisCommand(['HGETALL', HASH_KEY]);
  if (!raw) return [];

  const entries = [];
  if (Array.isArray(raw)) {
    for (let i = 0; i < raw.length; i += 2) {
      const id = raw[i];
      try {
        entries.push({ id, ...JSON.parse(raw[i + 1]) });
      } catch {
        // Ignore malformed entry
      }
    }
  } else if (typeof raw === 'object') {
    for (const [id, val] of Object.entries(raw)) {
      try {
        entries.push({ id, ...JSON.parse(val) });
      } catch {
        // Ignore malformed entry
      }
    }
  }
  return entries;
}
