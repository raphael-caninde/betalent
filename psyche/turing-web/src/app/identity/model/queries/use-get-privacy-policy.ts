import { identityGateway } from '@/app/identity/infra/identity-gateway';
import { useQuery } from '@tanstack/react-query';

export function useGetPrivacyPolicy() {
  return useQuery({
    queryKey: ['privacy-policy'],
    queryFn: identityGateway.getPrivacyPolicy,
  });
}
