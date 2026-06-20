import { Schema, model, Document } from 'mongoose';

interface ICoordinates {
  x: number;
  y: number;
  viewport_width: number;
  viewport_height: number;
  x_pct: number;
  y_pct: number;
}

export interface IEvent extends Document {
  session_id: string;
  event_type: 'page_view' | 'click';
  page_url: string;
  timestamp: Date;
  coordinates?: ICoordinates;
  user_agent: string;
  referrer: string;
  created_at: Date;
}

const CoordinatesSchema = new Schema<ICoordinates>(
  {
    x: { type: Number, required: true },
    y: { type: Number, required: true },
    viewport_width: { type: Number, required: true },
    viewport_height: { type: Number, required: true },
    x_pct: { type: Number, required: true },
    y_pct: { type: Number, required: true },
  },
  { _id: false }
);

const EventSchema = new Schema<IEvent>(
  {
    session_id: { type: String, required: true, index: true },
    event_type: { type: String, enum: ['page_view', 'click'], required: true },
    page_url: { type: String, required: true },
    timestamp: { type: Date, required: true },
    coordinates: { type: CoordinatesSchema, required: false },
    user_agent: { type: String, default: '' },
    referrer: { type: String, default: '' },
    created_at: { type: Date, default: Date.now },
  },
  { collection: 'events' }
);

EventSchema.index({ session_id: 1, timestamp: 1 });
EventSchema.index({ page_url: 1, event_type: 1, timestamp: -1 });
EventSchema.index({ created_at: 1 }, { expireAfterSeconds: 7776000 });

export const EventModel = model<IEvent>('Event', EventSchema);
