import { storage } from '@/core/infra/storage';
import { useQuery } from '@tanstack/react-query';
import { onboardingService } from '../../infra/onboarding-service';

export function useListQuestionsQuery() {
	const token = storage.getItem('token');
	return useQuery({
		queryKey: ['onboarding'],
		queryFn: onboardingService.listQuestions,
		enabled: !!token,
	});
}
