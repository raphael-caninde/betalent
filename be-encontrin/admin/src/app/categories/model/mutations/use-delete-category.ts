import { queryClient } from '@/core/infra/query-client';
import { useMutation } from '@tanstack/react-query';
import { categoryGateway } from '../../infra/category-gateway';

export function useDeleteCategory() {
  return useMutation({
    mutationKey: ['delete-category'],
    mutationFn: categoryGateway.deleteCategory,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['list-categories'] });
    },
  });
}
