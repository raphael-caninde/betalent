import { useQuery } from '@tanstack/react-query';
import { categoryGateway } from '../../infra/category-gateway';

export function useListCategories({
  page = 1,
  perPage = 10,
}: { page?: number; perPage?: number }) {
  return useQuery({
    queryKey: ['list-categories', page, perPage],
    queryFn: () => categoryGateway.listCategories({ page, perPage }),
  });
}
