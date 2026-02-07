import { IdentityUser } from '../model/identity-user';
import { identityRestClient } from './identity-rest-client';

export const identityGateway = {
	async getMe() {
		const response = await identityRestClient.get<IdentityUser>('/me');
		return IdentityUser.fromJson(response.data);
	},

	async getTokenWithEmailAndPassword(input: {
		email: string;
		password: string;
	}) {
		const response = await identityRestClient.post<{ token: string }>(
			'/login',
			input,
		);
		const data = response.data;
		return data.token;
	},

	async createUser(input: {
		email: string;
		password: string;
		firstName: string;
		lastName: string;
		origin?: string;
	}) {
		const response = await identityRestClient.post('/user', input);
		return response.data;
	},
};
