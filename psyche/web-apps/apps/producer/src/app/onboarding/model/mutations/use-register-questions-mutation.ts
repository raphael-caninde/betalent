import { useMutation } from '@tanstack/react-query';
import { AxiosError } from 'axios';
import { useTranslation } from 'react-i18next';
import { useToast } from 'ui/toast/use-toast.ts';
import { onboardingService } from '../../infra/onboarding-service';

export function useRegisterQuestionsMutation() {
	const { toast } = useToast();
	const { t } = useTranslation();

	return useMutation({
		mutationFn: onboardingService.register,
		onError(error) {
			let message = t('onboarding.toast.error');
			if (error instanceof AxiosError) {
				message = error.response?.data.translatedMessage ?? message;
			}
			toast({
				title: 'Oops!',
				description: message,
				variant: 'error',
			});
		},
	});
}
