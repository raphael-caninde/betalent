import { farmGateway } from './farm-gateway';

export const farmService = {
	async register(input: Parameters<typeof farmGateway.register>[0]) {
		const response = await farmGateway.register(input);
		return response;
	},
};
