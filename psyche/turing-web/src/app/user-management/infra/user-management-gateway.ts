import { identityRestClient } from '@/app/identity/infra/identity-rest-client';
import { storage } from '@/core/infra/storage';
import type { ICreateUserOrganization } from '../model/interfaces/create-user-organzation';
import type { IGroupOrganization } from '../model/interfaces/groups-organizations';
import type { IOrgUserResponse } from '../model/interfaces/users-organizations';

export const userManagementGateway = {
  async getGroupsOrganizations() {
    const response = await identityRestClient.get<IGroupOrganization[]>(
      '/organization/groups',
    );

    return response.data;
  },

  async getUsersByOrganization({
    orgId,
    page = 1,
    perPage = 10,
  }: {
    orgId: string;
    page: number;
    perPage?: number;
  }) {
    const response = await identityRestClient.get<IOrgUserResponse>(
      `/organization/${orgId}/users`,
      {
        params: {
          page,
          perPage,
        },
      },
    );

    return response.data;
  },

  async createUserOrganization(data: ICreateUserOrganization) {
    const { orgId, ...userData } = data;
    const token = storage.getItem('token');

    const response = await identityRestClient.post(
      `/organization/${orgId}/users`,
      userData,
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      },
    );

    return response.data;
  },

  async updateUserOrganization(orgUserId: string, groupId: string) {
    const token = storage.getItem('token');

    const response = await identityRestClient.put(
      `/organization/users/${orgUserId}`,
      { groupId },
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      },
    );

    return response.data;
  },

  async deleteUserOrganization(orgUserId: string) {
    const token = storage.getItem('token');

    const response = await identityRestClient.delete(
      `/organization/users/${orgUserId}`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      },
    );

    return response.data;
  },
};
