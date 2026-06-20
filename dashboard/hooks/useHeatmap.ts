'use client';
import useSWR from 'swr';
import { getHeatmap, HeatmapResponse } from '../lib/api';

export function useHeatmap(pageUrl: string, from?: string, to?: string) {
  const { data, error, isLoading } = useSWR<HeatmapResponse>(
    pageUrl ? ['heatmap', pageUrl, from, to] : null,
    () => getHeatmap(pageUrl, from, to),
    { refreshInterval: 30000 }
  );

  return { data, error, isLoading };
}
