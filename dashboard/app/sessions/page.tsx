'use client';
import { useState } from 'react';
import Sidebar from '../../components/Sidebar';
import SessionsTable from '../../components/SessionsTable';
import LiveFeed from '../../components/LiveFeed';
import { useSessions } from '../../hooks/useSessions';

export default function SessionsPage() {
  const [page, setPage] = useState(1);
  const { data, error, isLoading, refetch } = useSessions(page);

  const total = data?.total ?? 0;
  const sessions = data?.sessions ?? [];

  return (
    <div className="layout">
      <Sidebar />
      <main className="main">
        <div className="topbar">
          <span className="topbar-title">Sessions</span>
          <div className="topbar-actions">
            <div className="live-badge">
              <div className="live-dot" />
              Live
            </div>
            <button className="btn btn-ghost" onClick={() => refetch()}>
              ↺ Refresh
            </button>
          </div>
        </div>
        <div className="content">
          <div className="stat-grid">
            <div className="stat-card">
              <div className="stat-label">Total Sessions</div>
              <div className="stat-value">{total.toLocaleString()}</div>
              <div className="stat-sub">All time</div>
            </div>
            <div className="stat-card">
              <div className="stat-label">This Page</div>
              <div className="stat-value">{sessions.length}</div>
              <div className="stat-sub">Showing {sessions.length} of {total}</div>
            </div>
            <div className="stat-card">
              <div className="stat-label">Total Events</div>
              <div className="stat-value">
                {sessions.reduce((s, sess) => s + sess.event_count, 0).toLocaleString()}
              </div>
              <div className="stat-sub">Current page</div>
            </div>
          </div>

          {error && (
            <div className="error-msg" style={{ marginBottom: 24 }}>
              ⚠ Failed to load sessions. Is the analytics service running?
            </div>
          )}

          {isLoading ? (
            <div className="loading"><div className="spinner" /></div>
          ) : (
            <SessionsTable
              sessions={sessions}
              total={total}
              page={page}
              limit={20}
              onPageChange={setPage}
            />
          )}

          <div style={{ marginTop: 24 }}>
            <LiveFeed />
          </div>
        </div>
      </main>
    </div>
  );
}
