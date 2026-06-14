import { useQuery } from '@tanstack/react-query';
import client from '@/api/client';
import type {
  StatsOverview,
  VolumeDataPoint,
  CategoryStat,
  PriorityStat,
  ActivityStat,
} from '@/types';

export function useStatsOverview() {
  return useQuery({
    queryKey: ['stats', 'overview'],
    queryFn: async () => {
      const { data } = await client.get<StatsOverview>('/stats/overview');
      return data;
    },
    refetchInterval: 30_000,
  });
}

export function useVolumeStats(days: number = 7) {
  return useQuery({
    queryKey: ['stats', 'volume', days],
    queryFn: async () => {
      const { data } = await client.get<VolumeDataPoint[]>(
        `/stats/volume?days=${days}`
      );
      return data;
    },
  });
}

export function useCategoryStats() {
  return useQuery({
    queryKey: ['stats', 'categories'],
    queryFn: async () => {
      const { data } = await client.get<CategoryStat[]>('/stats/categories');
      return data;
    },
  });
}

export function usePriorityStats() {
  return useQuery({
    queryKey: ['stats', 'priority'],
    queryFn: async () => {
      const { data } = await client.get<PriorityStat[]>('/stats/priority');
      return data;
    },
  });
}

export function useActivityStats() {
  return useQuery({
    queryKey: ['stats', 'activity'],
    queryFn: async () => {
      const { data } = await client.get<ActivityStat[]>('/stats/activity');
      return data;
    },
  });
}

export function useLogs(filters: { email?: string; action?: string; limit?: number; offset?: number } = {}) {
  return useQuery({
    queryKey: ['logs', filters],
    queryFn: async () => {
      const params = new URLSearchParams();
      Object.entries(filters).forEach(([key, value]) => {
        if (value !== undefined && value !== '' && value !== null) {
          params.set(key, String(value));
        }
      });
      const { data } = await client.get(`/logs?${params.toString()}`);
      return data;
    },
  });
}
