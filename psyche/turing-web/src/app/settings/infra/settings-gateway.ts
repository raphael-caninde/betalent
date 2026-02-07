import { ProfileUser } from '../model/profile-user';
import { settingsRestClient } from './settings-rest-client';

export const settingsGateway = {
  async getMe() {
    const response = await settingsRestClient.get<ProfileUser>('/me');
    return ProfileUser.fromJson(response.data);
  },

  async updatePassword({
    currentPassword,
    newPassword,
  }: { currentPassword: string; newPassword: string }) {
    const response = await settingsRestClient.put('/user/change-password', {
      oldPassword: currentPassword,
      newPassword,
    });
    return response.data;
  },

  async updateUser({
    id,
    email,
    firstName,
    lastName,
    phone,
  }: {
    id: string;
    email: string;
    firstName: string;
    lastName: string;
    phone?: string;
  }) {
    const response = await settingsRestClient.put(`/user/${id}`, {
      email,
      firstName,
      lastName,
      phone,
    });

    return response.data;
  },

  async deleteAccount({ id }: { id: string }) {
    const response = await settingsRestClient.delete(`/user/${id}`);
    return response.data;
  },
};
