import { Schema, model, Document } from 'mongoose';

export interface ISession extends Document {
  _id: string;
  first_seen: Date;
  last_seen: Date;
  event_count: number;
  page_views: number;
  clicks: number;
  pages_visited: string[];
  user_agent: string;
}

const SessionSchema = new Schema<ISession>(
  {
    _id: { type: String },
    first_seen: { type: Date, required: true },
    last_seen: { type: Date, required: true },
    event_count: { type: Number, default: 0 },
    page_views: { type: Number, default: 0 },
    clicks: { type: Number, default: 0 },
    pages_visited: { type: [String], default: [] },
    user_agent: { type: String, default: '' },
  },
  { collection: 'sessions', _id: false }
);

SessionSchema.index({ last_seen: -1 });

export const SessionModel = model<ISession>('Session', SessionSchema);
