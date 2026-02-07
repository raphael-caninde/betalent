import { onboardingGateway } from './onboarding-gateway';

export const onboardingService = {
	async register(input: Parameters<typeof onboardingGateway.register>[0]) {
		const response = await onboardingGateway.register(input);
		return response;
	},
	async listQuestions() {
		const response = await onboardingGateway.listQuestions();
		return response;
	},
};
