import { useMutation, useQueryClient } from '@tanstack/react-query';
import client from '@/api/client';
import type { SendEmailRequest } from '@/types';

export function useSendEmail() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (request: SendEmailRequest) => {
      const { data } = await client.post('/send', request);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['emails'] });
      queryClient.invalidateQueries({ queryKey: ['stats'] });
    },
  });
}
