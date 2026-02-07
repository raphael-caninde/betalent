import { queryClient } from '@/core/infra/query-client';
import { useMutation } from '@tanstack/react-query';
import { eventGateway } from '../../infra/event-gateway';

export function useRemoveEvent() {
  return useMutation({
    mutationKey: ['remove-event'],
    mutationFn: (eventId: string) => eventGateway.deleteEvent(eventId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['list-events'] });
    },
  });
}
