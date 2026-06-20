const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';
const PY_URL = process.env.NEXT_PUBLIC_PY_URL || 'http://localhost:8000';

export interface Session {
  session_id: string;
  first_seen: string;
  last_seen: string;
  event_count: number;
  page_views: number;
  clicks: number;
  unique_pages: number;
}

export interface SessionsResponse {
  sessions: Session[];
  total: number;
  page: number;
  limit: number;
}

export interface EventRecord {
  session_id: string;
  event_type: 'page_view' | 'click';
  page_url: string;
  timestamp: string;
  coordinates?: {
    x: number;
    y: number;
    viewport_width: number;
    viewport_height: number;
    x_pct: number;
    y_pct: number;
  };
  user_agent: string;
  referrer: string;
}

export interface ClickPoint {
  x: number;
  y: number;
  x_pct: number;
  y_pct: number;
}

export interface HeatmapResponse {
  page_url: string;
  total_clicks: number;
  points: ClickPoint[];
}

async function fetchJSON<T>(url: string): Promise<T> {
  const res = await fetch(url, { cache: 'no-store' });
  if (!res.ok) throw new Error(`HTTP ${res.status}: ${url}`);
  return res.json() as Promise<T>;
}

export function getSessions(page = 1, limit = 20): Promise<SessionsResponse> {
  return fetchJSON<SessionsResponse>(`${PY_URL}/api/py/sessions?page=${page}&limit=${limit}`);
}

export function getSessionEvents(sessionId: string): Promise<{ session_id: string; events: EventRecord[] }> {
  return fetchJSON(`${PY_URL}/api/py/sessions/${sessionId}/events`);
}

export function getHeatmap(pageUrl: string, from?: string, to?: string): Promise<HeatmapResponse> {
  const params = new URLSearchParams({ page_url: pageUrl });
  if (from) params.set('from', from);
  if (to) params.set('to', to);
  return fetchJSON<HeatmapResponse>(`${PY_URL}/api/py/heatmap?${params.toString()}`);
}
