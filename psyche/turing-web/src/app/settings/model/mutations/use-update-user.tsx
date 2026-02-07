import { useToast } from '@/core/ui/toast/use-toaster';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { AxiosError } from 'axios';
import { t } from 'i18next';
import { settingsGateway } from '../../infra/settings-gateway';

export function useUpdateUser() {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: settingsGateway.updateUser,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['me'] });
      toast({
        title: t('settings.profile.toastSuccess.title'),
        description: t('settings.profile.toastSuccess.description'),
        variant: 'success',
      });
    },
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
