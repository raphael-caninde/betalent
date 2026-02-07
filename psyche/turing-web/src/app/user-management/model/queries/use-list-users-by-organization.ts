import { useQuery } from '@tanstack/react-query';
import { userManagementGateway } from '../../infra/user-management-gateway';

export function useListUsersByOrganizations(
  orgId: string,
  page = 1,
  options: { enabled?: boolean } = {},
) {
  return useQuery({
    queryKey: ['list-users-organizations', orgId, page],
    queryFn: () => {
      return userManagementGateway.getUsersByOrganization({
        orgId,
        page,
      });
    },
    enabled: options.enabled ?? true,
  });
}
