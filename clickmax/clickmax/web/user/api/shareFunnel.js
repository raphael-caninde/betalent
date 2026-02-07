import { ClientApi } from './api'

const ShareFunnelApi = {
  async generateLink ({ projectSlug, funnelPath }) {
    try {
      const response = await ClientApi.post(`/projects/${projectSlug}/funnels/${funnelPath}/share`, {})

      const data = await response.json()

      return data
    } catch (error) {
      return {}
    }
  },

  async verifyToken (token) {
    try {
      const response = await ClientApi.get(`/funnels/claim/${token}`)

      const data = await response.json()

      return data
    } catch (error) {
      return {}
    }
  },

  async import ({ token, domainId, projectId }) {
    try {
      const response = await ClientApi.put(`/funnels/claim/${token}`, { domainId, projectId })

      const data = await response.json()

      return { ok: response.ok, data }
    } catch (error) {
      return { ok: false }
    }
  },

  async sendEmails ({ emails, projectSlug, funnelPath }) {
    try {
      const response = await ClientApi.post(`/projects/${projectSlug}/funnels/${funnelPath}/send`, { emails })

      return { ok: response.ok }
    } catch (error) {
      return { ok: false }
    }
  }
}

export default ShareFunnelApi
