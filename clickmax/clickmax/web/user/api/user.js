import { ClientApi } from './api'

const UserApi = {
  async getProfile () {
    try {
      const response = await ClientApi.get('/users/me')

      return response.json()
    } catch (error) {
      return {
        error: true,
        code: 'INTERNAL_ERROR',
        field: ''
      }
    }
  },

  async changeProfile (id, data) {
    try {
      const response = await ClientApi.put(`/users/${id}`, data)

      return response.json()
    } catch (error) {
      return {
        error: true,
        code: 'INTERNAL_ERROR',
        field: ''
      }
    }
  },

  async getChangeAvatarSignedUrl (userId, mimetype) {
    try {
      const response = await ClientApi.put(`/users/${userId}/image`, { mimetype })

      return response.json()
    } catch (error) {
      return {
        error: true,
        code: 'INTERNAL_ERROR',
        field: ''
      }
    }
  },

  async changePassword (data) {
    try {
      const response = await ClientApi.put('/change-password', data)

      return response.json()
    } catch (error) {
      return {
        error: true,
        code: 'INTERNAL_ERROR',
        field: ''
      }
    }
  },
  /**
   *
   * @param {{userId:string}} payload
   *
   */
  async removeAvatar ({ userId }) {
    try {
      const response = await ClientApi.delete(`/users/${userId}/image`)

      if (!response.ok) {
        return response.json()
      }

      return { ok: true }
    } catch (error) {
      return {
        error: true,
        code: 'INTERNAL_ERROR',
        field: ''
      }
    }
  },
}

export default UserApi
