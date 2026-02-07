import { identityGateway } from '@/app/identity/infra/identity-gateway';
import { storage } from '@/core/infra/storage';
import { useQuery } from '@tanstack/react-query';

export function useGetMeQuery() {
  const token = storage.getItem('token');
  return useQuery({
    queryKey: ['me'],
    queryFn: identityGateway.getMe,
    enabled: !!token,
  });
}
