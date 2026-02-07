import { queryClient } from '@/core/infra/query-client';
import { useMutation } from '@tanstack/react-query';
import { categoryGateway } from '../../infra/category-gateway';

export function useUpdateCategory() {
  return useMutation({
    mutationKey: ['update-category'],
    mutationFn: categoryGateway.updateCategory,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['list-categories'] });
    },
  });
}
