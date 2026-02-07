import { useToast } from '@/core/ui/toast/use-toaster';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from '@tanstack/react-router';
import { AxiosError } from 'axios';
import { t } from 'i18next';
import { settingsGateway } from '../../infra/settings-gateway';

export function useDeleteAccount() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  return useMutation({
    mutationFn: settingsGateway.deleteAccount,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['me'] });
      toast({
        title: t('settings.profile.deleteAccount.toastSuccess.title'),
        description: t(
          'settings.profile.deleteAccount.toastSuccess.description',
        ),
        variant: 'success',
      });

      localStorage.removeItem('@turing-web/token');

      navigate({ to: '/login' });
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
