'use client';
import useSWR from 'swr';
import { getSessionEvents, EventRecord } from '../lib/api';

export function useSessionEvents(sessionId: string) {
  const { data, error, isLoading } = useSWR(
    sessionId ? ['session-events', sessionId] : null,
    () => getSessionEvents(sessionId)
  );

  return {
    events: data?.events as EventRecord[] | undefined,
    error,
    isLoading,
  };
}
