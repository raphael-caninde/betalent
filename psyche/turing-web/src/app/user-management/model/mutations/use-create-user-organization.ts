import { useToast } from '@/core/ui/toast/use-toaster';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { AxiosError } from 'axios';
import { useTranslation } from 'react-i18next';
import { userManagementGateway } from '../../infra/user-management-gateway';

export function useCreateUserOrganization() {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const { t } = useTranslation();

  return useMutation({
    mutationKey: ['create-user-organization'],
    mutationFn: userManagementGateway.createUserOrganization,
    onSuccess: () => {
      toast({
        title: t('userManagement.modalNewPerson.toast.title'),
        description: t('userManagement.modalNewPerson.toast.description'),
        variant: 'success',
      });

      queryClient.invalidateQueries({ queryKey: ['list-users-organizations'] });
    },
    onError: (error) => {
      let message = t('userManagement.error');

      if (
        error instanceof AxiosError &&
        typeof error.response?.data?.translatedMessage === 'string'
      ) {
        message = error.response.data.translatedMessage;
      }

      toast({
        title: 'Oops!',
        description: message,
        variant: 'error',
      });
    },
  });
}
