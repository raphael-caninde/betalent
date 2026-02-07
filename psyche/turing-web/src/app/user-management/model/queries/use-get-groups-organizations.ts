import { useQuery } from '@tanstack/react-query';
import { userManagementGateway } from '../../infra/user-management-gateway';

export function useGetGroupsOrganizations() {
  return useQuery({
    queryKey: ['groups-organizations'],
    queryFn: userManagementGateway.getGroupsOrganizations,
  });
}
