import { queryClient } from '@/core/infra/query-client';
import { storage } from '@/core/infra/storage';
import { identityGateway } from './identity-gateway';

export const identityService = {
  async login(
    input: Parameters<typeof identityGateway.getTokenWithEmailAndPassword>[0],
  ) {
    const token = await identityGateway.getTokenWithEmailAndPassword(input);
    storage.setItem('token', token);
    await queryClient.ensureQueryData({
      queryKey: ['me'],
      queryFn: identityGateway.getMe,
    });
  },
};
