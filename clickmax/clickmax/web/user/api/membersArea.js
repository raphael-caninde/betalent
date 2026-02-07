import { ClientApi, MembersAreaApi } from './api'

const MembersAreasApi = {
  async create (payload) {
    try {
      const response = await MembersAreaApi.post('/members-area', payload)
      const data = await response.json()

      if (response.ok) {
        return { ok: true, ...data }
      }
    } catch (error) {
      return {
        error: true,
        code: 'INTERNAL_ERROR',
        Field: error
      }
    }
  },

  async getUrlThumbMembersArea (payload) {
    try {
      const response = await ClientApi.post('/members-area/thumb/url', payload)
      const data = await response.json()

      if (response.ok) {
        return { ok: true, ...data }
      }
    } catch (error) {
      return {
        error: true,
        code: 'INTERNAL_ERROR',
        Field: error
      }
    }
  }
}

export default MembersAreasApi
