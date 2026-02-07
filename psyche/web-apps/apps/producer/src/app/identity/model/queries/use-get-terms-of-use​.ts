import { useQuery } from '@tanstack/react-query';
import { identityGateway } from '../../infra/identity-gateway';

export function useGetTermsOfUse() {
	return useQuery({
		queryKey: ['terms-of-use'],
		queryFn: identityGateway.getTermsOfUse,
	});
}
