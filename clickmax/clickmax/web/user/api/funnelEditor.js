import { ClientApi } from './api'

const FunnelEditorApi = {
  /**
 *
 * @param {{projectSlug: string;funnelPath: string; }} payload
 *
 */
  async listAll ({ projectSlug, funnelPath }) {
    try {
      const response = await ClientApi.get(`/projects/${projectSlug}/funnels/${funnelPath}/editor`)

      const data = await response.json()

      return data
    } catch (error) {
      return {
        error: true,
        code: 'INTERNAL_ERROR',
        field: ''
      }
    }
  },

  async save ({ projectSlug, funnelPath, ...payload }) {
    try {
      const response = await ClientApi.post(`/projects/${projectSlug}/funnels/${funnelPath}/editor`, payload)

      const data = await response.json()

      if (response.ok) {
        return data
      }

      return { nodes: [], edges: [], error: true }
    } catch (error) {
      return {
        error: true,
        code: 'INTERNAL_ERROR',
        field: ''
      }
    }
  }
}

export default FunnelEditorApi
