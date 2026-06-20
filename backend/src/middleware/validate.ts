import { Request, Response, NextFunction } from 'express';
import { z } from 'zod';

const EventSchema = z.object({
  session_id: z.string().uuid(),
  event_type: z.enum(['page_view', 'click']),
  page_url: z.string().url().max(2048),
  timestamp: z.string().datetime(),
  coordinates: z
    .object({
      x: z.number().int().nonnegative(),
      y: z.number().int().nonnegative(),
      viewport_width: z.number().int().positive(),
      viewport_height: z.number().int().positive(),
    })
    .optional(),
});

export type ValidatedEvent = z.infer<typeof EventSchema>;

export function validateEvent(req: Request, res: Response, next: NextFunction): void {
  const result = EventSchema.safeParse(req.body);
  if (!result.success) {
    console.warn(`[Validation Failed] Body:`, JSON.stringify(req.body), `Error:`, JSON.stringify(result.error.flatten()));
    res.status(400).json({ error: 'Validation failed', details: result.error.flatten() });
    return;
  }
  res.locals.validatedEvent = result.data;
  next();
}
