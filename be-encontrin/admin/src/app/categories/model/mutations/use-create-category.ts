import { queryClient } from '@/core/infra/query-client';
import { useMutation } from '@tanstack/react-query';
import { categoryGateway } from '../../infra/category-gateway';

export function useCreateCategory() {
  return useMutation({
    mutationKey: ['create-category'],
    mutationFn: categoryGateway.createCategory,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['list-categories'] });
    },
  });
}
