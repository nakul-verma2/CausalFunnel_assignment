'use client';
import { useRealtimeFeed } from '../hooks/useRealtimeFeed';

function timeAgo(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime();
  const secs = Math.floor(diff / 1000);
  if (secs < 60) return `${secs}s ago`;
  return `${Math.floor(secs / 60)}m ago`;
}

export default function LiveFeed() {
  const { feed, connected } = useRealtimeFeed();

  return (
    <div className="card">
      <div className="card-header">
        <span className="card-title">Live Event Feed</span>
        <div className={`live-badge ${connected ? '' : 'disconnected'}`} style={!connected ? { background: 'rgba(239,68,68,0.1)', borderColor: 'rgba(239,68,68,0.2)', color: '#fca5a5' } : {}}>
          <div className="live-dot" style={!connected ? { background: '#ef4444', animation: 'none' } : {}} />
          {connected ? 'Connected' : 'Disconnected'}
        </div>
      </div>
      <div className="card-body">
        {feed.length === 0 ? (
          <div className="empty-state" style={{ padding: '30px 0' }}>
            <div className="icon">📡</div>
            <h3>Waiting for events</h3>
            <p>Events will appear here as they are tracked</p>
          </div>
        ) : (
          <div className="live-feed">
            {feed.map((e, i) => (
              <div key={i} className="feed-item">
                <span style={{ fontSize: 14 }}>{e.event_type === 'page_view' ? '👁' : '🖱'}</span>
                <span className={`feed-type ${e.event_type === 'page_view' ? 'badge-view' : 'badge-click'}`}>
                  {e.event_type}
                </span>
                <span className="feed-url">{e.page_url}</span>
                <span className="feed-time">{timeAgo(e.timestamp)}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
