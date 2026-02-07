import { ClientApi } from './api'

const AnalyticsApi = {
  /**
   *
   * @param {{pages: string, projectSlug:string}} payload
   *
   */
  async show ({ pages, projectSlug = undefined }) {
    try {
      const queryString = projectSlug !== undefined ? `?projectSlug=${projectSlug}` : ''

      const response = await ClientApi.get(`/analytics/pages/${pages}${queryString}`)

      const data = await response.json()

      if (response.ok) {
        return data
      }

      return []
    } catch (error) {
      return {
        error: true,
        code: 'INTERNAL_ERROR',
        field: ''
      }
    }
  },
  async showFunnel (payload) {
    try {
      const response = await ClientApi.post('/analytics/funnels', payload)

      const data = await response.json()

      if (response.ok) {
        return data
      }

      return []
    } catch (error) {
      return {
        error: true,
        code: 'INTERNAL_ERROR',
        field: ''
      }
    }
  }
}

export default AnalyticsApi
