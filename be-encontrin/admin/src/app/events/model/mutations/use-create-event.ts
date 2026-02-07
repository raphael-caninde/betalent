import { queryClient } from '@/core/infra/query-client';
import { useMutation } from '@tanstack/react-query';
import { eventGateway } from '../../infra/event-gateway';

export function useCreateEvent() {
  return useMutation({
    mutationKey: ['create-event'],
    mutationFn: eventGateway.createEvent,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['list-events'] });
    },
  });
}
