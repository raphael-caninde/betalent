import { useQuery } from '@tanstack/react-query';
import { categoryGateway } from '../../infra/category-gateway';

export function useGetCategoryById(categoryId: string) {
  return useQuery({
    queryKey: ['get-category-id', categoryId],
    queryFn: () => categoryGateway.getCategoryById(categoryId),
  });
}
