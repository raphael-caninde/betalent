import { storage } from '@/core/infra/storage';
import { useQuery } from '@tanstack/react-query';
import { identityGateway } from '../../infra/identity-gateway';

export function useGetMeQuery() {
	const token = storage.getItem('token');
	return useQuery({
		queryKey: ['me'],
		queryFn: identityGateway.getMe,
		enabled: !!token,
	});
}
