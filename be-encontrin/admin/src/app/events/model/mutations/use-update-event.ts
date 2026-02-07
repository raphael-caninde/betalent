import { queryClient } from '@/core/infra/query-client';
import { useMutation } from '@tanstack/react-query';
import { eventGateway } from '../../infra/event-gateway';

export function useUpdateEvent() {
  return useMutation({
    mutationKey: ['update-event'],
    mutationFn: eventGateway.updateEvent,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['list-events'] });
    },
  });
}
