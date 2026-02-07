import { useToast } from '@/core/ui/toast/use-toaster';
import { useMutation } from '@tanstack/react-query';
import { AxiosError } from 'axios';
import { settingsGateway } from '../../infra/settings-gateway';

export function useUpdatePassword() {
  const { toast } = useToast();

  return useMutation({
    mutationFn: settingsGateway.updatePassword,
    onSuccess: () => {},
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
