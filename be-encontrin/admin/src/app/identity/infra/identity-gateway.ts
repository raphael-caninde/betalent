import { restClient } from '@/core/infra/rest-client';
import type { Login } from '../model/identity-interfaces';
import { IdentityUser } from '../model/identity-user';

export const identityGateway = {
  async getMe() {
    const response = await restClient.get<IdentityUser>('/session');
    return IdentityUser.fromJson(response.data);
  },

  async getTokenWithEmailAndPassword(input: Login) {
    const response = await restClient.post<{ token: string }>(
      '/session',
      input,
    );
    const data = response.data;
    return data.token;
  },
};
