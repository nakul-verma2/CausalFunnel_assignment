'use client';
import { useState } from 'react';
import Sidebar from '../../components/Sidebar';
import HeatmapCanvas from '../../components/HeatmapCanvas';
import { useHeatmap } from '../../hooks/useHeatmap';

const DATE_RANGES = [
  { label: 'Last hour', hours: 1 },
  { label: 'Last 24 hours', hours: 24 },
  { label: 'Last 7 days', hours: 24 * 7 },
  { label: 'Last 30 days', hours: 24 * 30 },
  { label: 'All time', hours: 0 },
];

export default function HeatmapPage() {
  const [pageUrl, setPageUrl] = useState('');
  const [inputUrl, setInputUrl] = useState('');
  const [rangeHours, setRangeHours] = useState(24 * 7);

  const roundedTime = Math.floor(Date.now() / 60000) * 60000;
  const fromDate =
    rangeHours > 0
      ? new Date(roundedTime - rangeHours * 3600 * 1000).toISOString()
      : undefined;

  const { data, error, isLoading } = useHeatmap(pageUrl, fromDate);

  function handleApply() {
    setPageUrl(inputUrl.trim());
  }

  return (
    <div className="layout">
      <Sidebar />
      <main className="main">
        <div className="topbar">
          <span className="topbar-title">Heatmap</span>
        </div>
        <div className="content">
          <div className="card" style={{ marginBottom: 24 }}>
            <div className="card-body">
              <div className="filters">
                <input
                  className="input"
                  style={{ flex: 1, minWidth: 300 }}
                  type="url"
                  placeholder="https://example.com/page"
                  value={inputUrl}
                  onChange={(e) => setInputUrl(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleApply()}
                />
                <select
                  className="select"
                  value={rangeHours}
                  onChange={(e) => setRangeHours(Number(e.target.value))}
                >
                  {DATE_RANGES.map((r) => (
                    <option key={r.hours} value={r.hours}>{r.label}</option>
                  ))}
                </select>
                <button className="btn btn-primary" onClick={handleApply}>
                  Apply
                </button>
              </div>
            </div>
          </div>

          {error && (
            <div className="error-msg" style={{ marginBottom: 24 }}>
              ⚠ Failed to load heatmap data.
            </div>
          )}

          {pageUrl && (
            <div className="stat-grid" style={{ marginBottom: 24 }}>
              <div className="stat-card">
                <div className="stat-label">Page URL</div>
                <div style={{ fontSize: 13, color: 'var(--accent)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {pageUrl}
                </div>
              </div>
              <div className="stat-card">
                <div className="stat-label">Total Clicks</div>
                <div className="stat-value">{data?.total_clicks ?? '—'}</div>
              </div>
            </div>
          )}

          <div className="card">
            <div className="card-header">
              <span className="card-title">Click Heatmap</span>
              {data && <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>{data.total_clicks} clicks</span>}
            </div>
            <div className="card-body">
              {!pageUrl ? (
                <div className="empty-state">
                  <div className="icon">🔥</div>
                  <h3>Enter a page URL</h3>
                  <p>Type a URL above and click Apply to see the click heatmap</p>
                </div>
              ) : isLoading ? (
                <div className="loading"><div className="spinner" /></div>
              ) : (
                <HeatmapCanvas points={data?.points ?? []} />
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
