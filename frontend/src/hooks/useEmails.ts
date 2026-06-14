import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import client from '@/api/client';
import type { Email, PaginatedResponse, EmailStatus } from '@/types';

export interface EmailFilters {
  status?: string;
  category?: string;
  priority?: string;
  thread?: string;
  from?: string;
  limit?: number;
  offset?: number;
  sort?: string;
}

export function useEmails(filters: EmailFilters = {}) {
  return useQuery({
    queryKey: ['emails', filters],
    queryFn: async () => {
      const params = new URLSearchParams();
      Object.entries(filters).forEach(([key, value]) => {
        if (value !== undefined && value !== '' && value !== null) {
          params.set(key, String(value));
        }
      });
      const { data } = await client.get<PaginatedResponse<Email>>(
        `/emails?${params.toString()}`
      );
      return data;
    },
  });
}

export function useEmail(id: string) {
  return useQuery({
    queryKey: ['email', id],
    queryFn: async () => {
      const { data } = await client.get<Email>(`/emails/${id}`);
      return data;
    },
    enabled: !!id,
  });
}

export function useEmailThread(id: string) {
  return useQuery({
    queryKey: ['email-thread', id],
    queryFn: async () => {
      const { data } = await client.get<Email[]>(`/emails/${id}/thread`);
      return data;
    },
    enabled: !!id,
  });
}

export function useUpdateEmailStatus() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, status }: { id: string; status: EmailStatus }) => {
      const { data } = await client.put(`/emails/${id}/status`, { status });
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['emails'] });
      queryClient.invalidateQueries({ queryKey: ['email'] });
      queryClient.invalidateQueries({ queryKey: ['stats'] });
    },
  });
}

export function useDeleteEmail() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      await client.delete(`/emails/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['emails'] });
      queryClient.invalidateQueries({ queryKey: ['stats'] });
    },
  });
}

export function useAnalyzeEmail() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const { data } = await client.post(`/emails/${id}/analyze`);
      return data;
    },
    onSuccess: (_data, id) => {
      queryClient.invalidateQueries({ queryKey: ['email', id] });
      queryClient.invalidateQueries({ queryKey: ['emails'] });
    },
  });
}

export function useDraftReply() {
  return useMutation({
    mutationFn: async (id: string) => {
      const { data } = await client.post(`/emails/${id}/draft`);
      return data;
    },
  });
}

export function useSendDraft() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, body }: { id: string; body: string }) => {
      const { data } = await client.post(`/emails/${id}/draft/send`, { body });
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['emails'] });
      queryClient.invalidateQueries({ queryKey: ['stats'] });
    },
  });
}

export function useExtractEmail() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const { data } = await client.post(`/emails/${id}/extract`);
      return data;
    },
    onSuccess: (_data, id) => {
      queryClient.invalidateQueries({ queryKey: ['email', id] });
    },
  });
}
