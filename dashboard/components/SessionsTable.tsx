'use client';
import Link from 'next/link';
import { useState } from 'react';
import { Session } from '../lib/api';

interface Props {
  sessions: Session[];
  total: number;
  page: number;
  limit: number;
  onPageChange: (p: number) => void;
}

type SortKey = keyof Session;

function timeAgo(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
}

export default function SessionsTable({ sessions, total, page, limit, onPageChange }: Props) {
  const [sortKey, setSortKey] = useState<SortKey>('last_seen');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc');

  function handleSort(key: SortKey) {
    if (key === sortKey) {
      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortKey(key);
      setSortDir('desc');
    }
  }

  const sorted = [...sessions].sort((a, b) => {
    const av = a[sortKey];
    const bv = b[sortKey];
    if (typeof av === 'string' && typeof bv === 'string') {
      return sortDir === 'asc' ? av.localeCompare(bv) : bv.localeCompare(av);
    }
    if (typeof av === 'number' && typeof bv === 'number') {
      return sortDir === 'asc' ? av - bv : bv - av;
    }
    return 0;
  });

  const totalPages = Math.ceil(total / limit);

  function arrow(key: SortKey) {
    if (sortKey !== key) return ' ↕';
    return sortDir === 'asc' ? ' ↑' : ' ↓';
  }

  return (
    <div className="card">
      <div className="card-header">
        <span className="card-title">Sessions</span>
        <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{total} total</span>
      </div>
      <table>
        <thead>
          <tr>
            <th onClick={() => handleSort('session_id')}>Session ID{arrow('session_id')}</th>
            <th onClick={() => handleSort('event_count')}>Events{arrow('event_count')}</th>
            <th onClick={() => handleSort('page_views')}>Views{arrow('page_views')}</th>
            <th onClick={() => handleSort('clicks')}>Clicks{arrow('clicks')}</th>
            <th onClick={() => handleSort('unique_pages')}>Pages{arrow('unique_pages')}</th>
            <th onClick={() => handleSort('last_seen')}>Last Seen{arrow('last_seen')}</th>
          </tr>
        </thead>
        <tbody>
          {sorted.map((s) => (
            <tr key={s.session_id}>
              <td>
                <Link href={`/sessions/${s.session_id}`} className="session-link">
                  {s.session_id.slice(0, 8)}…
                </Link>
              </td>
              <td>{s.event_count}</td>
              <td>{s.page_views}</td>
              <td>{s.clicks}</td>
              <td>{s.unique_pages}</td>
              <td style={{ color: 'var(--text-muted)' }}>{timeAgo(s.last_seen)}</td>
            </tr>
          ))}
        </tbody>
      </table>

      {totalPages > 1 && (
        <div className="pagination">
          <button
            className="page-btn"
            onClick={() => onPageChange(page - 1)}
            disabled={page <= 1}
          >
            ← Prev
          </button>
          {Array.from({ length: Math.min(totalPages, 5) }, (_, i) => {
            const p = i + 1;
            return (
              <button
                key={p}
                className={`page-btn ${p === page ? 'active' : ''}`}
                onClick={() => onPageChange(p)}
              >
                {p}
              </button>
            );
          })}
          <button
            className="page-btn"
            onClick={() => onPageChange(page + 1)}
            disabled={page >= totalPages}
          >
            Next →
          </button>
        </div>
      )}
    </div>
  );
}
