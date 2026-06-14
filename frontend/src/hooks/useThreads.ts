import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import client from '@/api/client';
import type { Thread, PaginatedResponse, ThreadStatus } from '@/types';

export interface ThreadFilters {
  status?: string;
  limit?: number;
  offset?: number;
}

export function useThreads(filters: ThreadFilters = {}) {
  return useQuery({
    queryKey: ['threads', filters],
    queryFn: async () => {
      const params = new URLSearchParams();
      Object.entries(filters).forEach(([key, value]) => {
        if (value !== undefined && value !== '' && value !== null) {
          params.set(key, String(value));
        }
      });
      const { data } = await client.get<PaginatedResponse<Thread>>(
        `/threads?${params.toString()}`
      );
      return data;
    },
  });
}

export function useThread(id: string) {
  return useQuery({
    queryKey: ['thread', id],
    queryFn: async () => {
      const { data } = await client.get<Thread>(`/threads/${id}`);
      return data;
    },
    enabled: !!id,
  });
}

export function useUpdateThreadStatus() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, status }: { id: string; status: ThreadStatus }) => {
      const { data } = await client.put(`/threads/${id}/status`, { status });
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['threads'] });
    },
  });
}
