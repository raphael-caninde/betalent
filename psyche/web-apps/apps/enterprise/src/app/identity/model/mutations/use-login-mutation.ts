import { useMutation } from '@tanstack/react-query';
import { AxiosError } from 'axios';
import { useToast } from 'ui/toast/use-toast.ts';
import { identityService } from '../../infra/identity-service';

export function useLoginMutation() {
	const { toast } = useToast();
	return useMutation({
		mutationFn: identityService.login,
		onError(error) {
			let message = 'Ocorreu um erro inesperado';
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
