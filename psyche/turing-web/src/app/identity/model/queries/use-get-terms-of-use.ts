import { identityGateway } from '@/app/identity/infra/identity-gateway';
import { useQuery } from '@tanstack/react-query';

export function useGetTermsOfUse() {
  return useQuery({
    queryKey: ['terms-of-use'],
    queryFn: identityGateway.getTermsOfUse,
  });
}
