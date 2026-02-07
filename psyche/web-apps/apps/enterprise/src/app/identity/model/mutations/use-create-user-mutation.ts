import { useMutation } from '@tanstack/react-query';
import { AxiosError } from 'axios';
import { useToast } from 'ui/toast/use-toast.ts';
import { identityGateway } from '../../infra/identity-gateway';

export function useCreateUserMutation() {
	const { toast } = useToast();
	return useMutation({
		mutationFn: identityGateway.createUser,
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
