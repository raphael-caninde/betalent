import { restClient } from '@/core/infra/rest-client';

export const farmGateway = {
	async register(input: {
		name: string;
		cep: string;
		address: string;
		number?: string;
		complement?: string;
		neighborhood?: string;
		city: string;
		uf: string;
	}) {
		const response = await restClient.post('/farm/create', input);
		return response.data;
	},
};
