import { useQuery } from '@tanstack/react-query';
import { eventGateway } from '../../infra/event-gateway';

export function useGetEventById(id: string) {
  return useQuery({
    queryKey: ['list-events', id],
    queryFn: () => eventGateway.getEventByID(id),
  });
}
