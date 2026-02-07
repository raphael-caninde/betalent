import { IdentityUser } from '../model/identity-user';
import type {
  Login,
  RegisterUser,
} from '../model/interfaces/identity-interfaces';
import { identityRestClient } from './identity-rest-client';

export const identityGateway = {
  async getMe() {
    const response = await identityRestClient.get<IdentityUser>('/me');
    return IdentityUser.fromJson(response.data);
  },

  async getTokenWithEmailAndPassword(input: Login) {
    const response = await identityRestClient.post<{ token: string }>(
      '/login',
      input,
    );
    const data = response.data;
    return data.token;
  },

  async createUser(input: RegisterUser) {
    const response = await identityRestClient.post('/user', input);
    return response.data;
  },

  async getTermsOfUse() {
    const response = await identityRestClient.get('/terms-of-use');
    return response.data;
  },

  async getPrivacyPolicy() {
    const response = await identityRestClient.get('/privacy-policy');
    return response.data;
  },
};
