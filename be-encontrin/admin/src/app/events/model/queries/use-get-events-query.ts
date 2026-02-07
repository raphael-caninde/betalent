import { useQuery } from '@tanstack/react-query';
import { eventGateway } from '../../infra/event-gateway';

export function useGetEventsQuery({
  page = 1,
  perPage = 10,
  search,
}: { page: number; perPage?: number; search?: string }) {
  return useQuery({
    queryKey: ['list-events', page, perPage, search],
    queryFn: () => eventGateway.listEvents({ page, perPage, search }),
  });
}
