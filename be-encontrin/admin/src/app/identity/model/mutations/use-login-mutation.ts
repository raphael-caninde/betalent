import { identityService } from '@/app/identity/infra/identity-service';
import { useMutation } from '@tanstack/react-query';

export function useLoginMutation() {
  return useMutation({
    mutationFn: identityService.login,
  });
}
