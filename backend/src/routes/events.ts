import { Router, Request, Response } from 'express';
import { validateEvent } from '../middleware/validate';
import { rateLimiter } from '../middleware/rateLimit';
import { EventModel } from '../models/Event';
import { SessionModel } from '../models/Session';
import { redis } from '../config/redis';
import { ValidatedEvent } from '../middleware/validate';

const router = Router();

router.post('/', rateLimiter, validateEvent, async (req: Request, res: Response): Promise<void> => {
  const event: ValidatedEvent = res.locals.validatedEvent;
  const userAgent = req.headers['user-agent'] || '';
  const referrer = req.headers['referer'] || req.headers['referrer'] || '';

  const coords = event.coordinates
    ? {
        ...event.coordinates,
        x_pct: event.coordinates.x / event.coordinates.viewport_width,
        y_pct: event.coordinates.y / event.coordinates.viewport_height,
      }
    : undefined;

  const eventDoc = {
    session_id: event.session_id,
    event_type: event.event_type,
    page_url: event.page_url,
    timestamp: new Date(event.timestamp),
    coordinates: coords,
    user_agent: userAgent,
    referrer: referrer as string,
    created_at: new Date(),
  };

  const countField = event.event_type === 'page_view' ? 'page_views' : 'clicks';
  const now = new Date();

  try {
    await Promise.all([
      EventModel.create(eventDoc),
      SessionModel.findByIdAndUpdate(
        event.session_id,
        {
          $inc: { event_count: 1, [countField]: 1 },
          $set: { last_seen: now, user_agent: userAgent },
          $setOnInsert: { first_seen: now },
          $addToSet: { pages_visited: event.page_url },
        },
        { upsert: true, new: true }
      ),
      redis.publish('events:live', JSON.stringify({ ...event, user_agent: userAgent })),
    ]);

    console.log(`[Success] Stored ${event.event_type} event for session: ${event.session_id}`);
    res.status(201).json({ status: 'ok' });
  } catch (error: any) {
    console.error(`[Database Error] Failed to process event:`, error.message);
    res.status(500).json({ error: 'Database write failed', details: error.message });
  }
});

export default router;
