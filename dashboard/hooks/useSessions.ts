'use client';
import useSWR from 'swr';
import { getSessions, SessionsResponse } from '../lib/api';

export function useSessions(page: number, limit = 20) {
  const { data, error, isLoading, mutate } = useSWR<SessionsResponse>(
    ['sessions', page, limit],
    () => getSessions(page, limit),
    { refreshInterval: 15000 }
  );

  return { data, error, isLoading, refetch: mutate };
}
