import Redis from 'ioredis';

const REDIS_URL = process.env.REDIS_URL as string;

export const redis = new Redis(REDIS_URL, {
  tls: REDIS_URL.startsWith('rediss') ? {} : undefined,
  maxRetriesPerRequest: 3,
});

redis.on('connect', () => console.log('Redis connected'));
redis.on('error', (err) => console.error('Redis error:', err.message));
