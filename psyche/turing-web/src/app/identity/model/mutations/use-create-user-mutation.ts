import { identityGateway } from '@/app/identity/infra/identity-gateway';
import { useToast } from '@/core/ui/toast/use-toaster';
import { useMutation } from '@tanstack/react-query';
import { AxiosError } from 'axios';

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
