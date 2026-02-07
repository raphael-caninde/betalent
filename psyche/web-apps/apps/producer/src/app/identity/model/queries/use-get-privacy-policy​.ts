import { useQuery } from '@tanstack/react-query';
import { identityGateway } from '../../infra/identity-gateway';

export function useGetPrivacyPolicy() {
	return useQuery({
		queryKey: ['privacy-policy'],
		queryFn: identityGateway.getPrivacyPolicy,
	});
}
