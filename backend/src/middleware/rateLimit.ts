import { Request, Response, NextFunction } from 'express';
import { redis } from '../config/redis';

const WINDOW_MS = 60 * 1000;
const MAX_REQUESTS = 100;

export async function rateLimiter(req: Request, res: Response, next: NextFunction): Promise<void> {
  const ip = req.ip || req.socket.remoteAddress || 'unknown';
  const key = `rl:${ip}`;
  const now = Date.now();
  const windowStart = now - WINDOW_MS;

  const pipeline = redis.pipeline();
  pipeline.zremrangebyscore(key, 0, windowStart);
  pipeline.zadd(key, now, `${now}-${Math.random()}`);
  pipeline.zcard(key);
  pipeline.pexpire(key, WINDOW_MS);

  const results = await pipeline.exec();
  const count = results?.[2]?.[1] as number;

  if (count > MAX_REQUESTS) {
    res.status(429).set('Retry-After', '60').json({ error: 'Rate limit exceeded' });
    return;
  }

  next();
}
