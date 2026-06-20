'use client';
import { EventRecord } from '../lib/api';

interface Props {
  events: EventRecord[];
}

function formatTime(iso: string): string {
  return new Date(iso).toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
}

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  });
}

export default function EventTimeline({ events }: Props) {
  if (!events.length) {
    return (
      <div className="empty-state">
        <div className="icon">🔍</div>
        <h3>No events found</h3>
        <p>This session has no recorded events.</p>
      </div>
    );
  }

  const grouped: Record<string, EventRecord[]> = {};
  events.forEach((e) => {
    const key = e.page_url;
    if (!grouped[key]) grouped[key] = [];
    grouped[key].push(e);
  });

  return (
    <div>
      {Object.entries(grouped).map(([url, evts]) => (
        <div key={url} style={{ marginBottom: '24px' }}>
          <div
            style={{
              fontSize: '11px',
              fontWeight: 600,
              color: 'var(--accent)',
              marginBottom: '12px',
              padding: '6px 10px',
              background: 'var(--accent-soft)',
              borderRadius: 'var(--radius-sm)',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
            }}
          >
            📄 {url}
          </div>
          {evts.map((e, i) => (
            <div key={i} className="timeline-item">
              <div className={`timeline-icon ${e.event_type === 'page_view' ? 'view' : 'click'}`}>
                {e.event_type === 'page_view' ? '👁' : '🖱'}
              </div>
              <div className="timeline-content">
                <div className="timeline-url">
                  <span className={`badge ${e.event_type === 'page_view' ? 'badge-view' : 'badge-click'}`}>
                    {e.event_type}
                  </span>
                </div>
                {e.coordinates && (
                  <div className="timeline-meta">
                    ({e.coordinates.x}, {e.coordinates.y}) — viewport {e.coordinates.viewport_width}×{e.coordinates.viewport_height}
                  </div>
                )}
              </div>
              <div className="timeline-time" title={e.timestamp}>
                {formatTime(e.timestamp)}
              </div>
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}
