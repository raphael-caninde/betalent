import { restClient } from '@/core/infra/rest-client';
import type { OnboardingQuestionsAndAnswers } from '../model//types/onboarding-questions-and-answers';

export const onboardingGateway = {
	async register(input: OnboardingQuestionsAndAnswers) {
		const response = await restClient.post('/onboarding/questions', input);
		return response.data;
	},
	async listQuestions() {
		const response = await restClient.get('/onboarding/questions');
		return response.data;
	},
};
