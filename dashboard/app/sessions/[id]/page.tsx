'use client';
import Link from 'next/link';
import Sidebar from '../../../components/Sidebar';
import EventTimeline from '../../../components/EventTimeline';
import { useSessionEvents } from '../../../hooks/useSessionEvents';

interface Props {
  params: { id: string };
}

export default function SessionDetailPage({ params }: Props) {
  const { id } = params;
  const { events, error, isLoading } = useSessionEvents(id);

  return (
    <div className="layout">
      <Sidebar />
      <main className="main">
        <div className="topbar">
          <span className="topbar-title">Session Detail</span>
        </div>
        <div className="content">
          <Link href="/sessions" className="back-link">
            ← Back to Sessions
          </Link>

          <div className="card" style={{ marginBottom: 24 }}>
            <div className="card-body" style={{ display: 'flex', gap: 40 }}>
              <div>
                <div style={{ fontSize: 11, color: 'var(--text-muted)', fontWeight: 600, marginBottom: 4 }}>SESSION ID</div>
                <div style={{ fontFamily: 'Monaco, Menlo, monospace', fontSize: 13, color: 'var(--accent)' }}>{id}</div>
              </div>
              {events && (
                <div>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)', fontWeight: 600, marginBottom: 4 }}>EVENTS</div>
                  <div style={{ fontSize: 20, fontWeight: 700 }}>{events.length}</div>
                </div>
              )}
            </div>
          </div>

          {error && (
            <div className="error-msg" style={{ marginBottom: 24 }}>
              ⚠ Failed to load session events.
            </div>
          )}

          <div className="card">
            <div className="card-header">
              <span className="card-title">Journey Timeline</span>
            </div>
            <div className="card-body">
              {isLoading ? (
                <div className="loading"><div className="spinner" /></div>
              ) : events ? (
                <EventTimeline events={events} />
              ) : null}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
