'use client';
import { useEffect, useState } from 'react';
import { io, Socket } from 'socket.io-client';

interface FeedEvent {
  session_id: string;
  event_type: 'page_view' | 'click';
  page_url: string;
  timestamp: string;
}

export function useRealtimeFeed() {
  const [feed, setFeed] = useState<FeedEvent[]>([]);
  const [connected, setConnected] = useState(false);

  useEffect(() => {
    const WS_URL = process.env.NEXT_PUBLIC_WS_URL || 'http://localhost:3001';
    const socket: Socket = io(WS_URL, {
      transports: ['websocket', 'polling'],
      path: '/socket.io',
    });

    socket.on('connect', () => setConnected(true));
    socket.on('disconnect', () => setConnected(false));

    socket.on('event:new', (event: FeedEvent) => {
      setFeed((prev) => [event, ...prev].slice(0, 50));
    });

    return () => {
      socket.disconnect();
    };
  }, []);

  return { feed, connected };
}
