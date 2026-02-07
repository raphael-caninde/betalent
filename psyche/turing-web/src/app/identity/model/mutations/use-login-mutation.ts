import { identityService } from '@/app/identity/infra/identity-service';
import { useToast } from '@/core/ui/toast/use-toaster';
import { useMutation } from '@tanstack/react-query';
import { AxiosError } from 'axios';

export function useLoginMutation() {
  const { toast } = useToast();

  return useMutation({
    mutationFn: identityService.login,
    onError(error) {
      if (error instanceof AxiosError) {
        toast({
          title: 'Oops!',
          description:
            error.response?.data.translatedMessage ||
            'Erro ao fazer login. Tente novamente.',
          variant: 'error',
        });
      }
    },
  });
}
