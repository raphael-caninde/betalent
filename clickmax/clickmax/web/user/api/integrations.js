import { queryParams } from '@/utils/queryParams'
import { ClientApi } from './api'

const IntegrationsApi = {
  /**
   *
   * @param {{page:string,perPage:string,column:string,order:string,type:string,platform:string,status:string}} payload
   */
  async listAll ({ page = 1, perPage = 10, column, order, type, platform, status }) {
    try {
      const queryParamsObj = {
        page,
        perPage,
        column,
        order,
        type,
        platform,
        status,
      }

      const response = await ClientApi.get(`/webhooks?${queryParams(queryParamsObj)}`)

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
  /**
 *
 * @param {{integrationId:string, type:string, page:string,perPage:string}} payload
 *
 */
  async show ({ integrationId, type, page = 1, perPage = 10, column, order, status }) {
    try {
      const queryParamsObj = {
        type,
        page,
        perPage,
        column,
        order,
        status,
      }
      const response = await ClientApi.get(`/webhooks/${integrationId}?${queryParams(queryParamsObj)}`)

      const data = await response.json()

      if (response.ok) {
        return data
      }

      return {}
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
   * @param {{name:string, active:string, platform:string, token:string, url:string, trigger:string, type:string, apiTokens: {clientId: string,clientSecret: string,token: string,apiKey: string,empresaUuid: string,bearerToken: string}}} payload
   *
   */
  async create (payload) {
    const response = await ClientApi.post('/webhooks', payload)

    const data = await response.json()

    if (response.ok) {
      return { ok: true, data: data.webhook }
    }

    if (data.code === 'PLAN_EXCEEDED') {
      return {
        error: true,
        code: data.code,
        reason: data.reason,
        value: data.value,
      }
    }

    return {
      error: true,
      code: 'INTERNAL_ERROR',
      field: '',
    }
  },

  /**
   *
   * @param {{url:string, event:string}} payload
   *
   */
  async integrationTest (payload) {
    const response = await ClientApi.post('/webhooks/integrations-test', payload)

    if (response.ok) {
      return { ok: true }
    }

    return {
      error: true,
      code: 'INTERNAL_ERROR',
      field: '',
    }
  },

  /**
   *
   * @param {{token:string}} payload
   *
   */
  async companiesInfoprodutor (payload) {
    const response = await ClientApi.post('/webhooks/companies-infoprodutor', payload)

    const data = await response.json()

    if (response.ok) {
      return data
    }

    return {
      error: true,
      code: 'INTERNAL_ERROR',
      field: '',
    }
  },

  /**
   *
   * @param {{apiKey:string, apiUrl:string}} payload
   *
   */
  async listsToActiveCampaign (payload) {
    const response = await ClientApi.post('/webhooks/all-lists-active-campaign', payload)

    const data = await response.json()

    if (response.ok) {
      return data
    }

    return {
      error: true,
      code: 'INTERNAL_ERROR',
      field: '',
    }
  },

  async retrieveFunnels () {
    const response = await ClientApi.get('/funnels')

    const data = await response.json()

    if (response.ok) {
      return data
    }

    return {
      error: true,
      code: 'INTERNAL_ERROR',
      field: '',
    }
  },

  /**
   *
   * @param {{integrationId:string, body:string}} payload
   *
   */
  async edit ({ integrationId, ...payload }) {
    try {
      const response = await ClientApi.put(
        `/webhooks/${integrationId}`,
        payload
      )

      if (!response.ok) {
        return { ok: false }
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
  /**
   *
   * @param {{integrationId:string, type:string}} payload
   *
   */
  async delete ({ integrationId, ...payload }) {
    try {
      const response = await ClientApi.delete(`/webhooks/${integrationId}`, payload)

      if (!response.ok) {
        return { ok: false }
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
  async getWebhooksFilters () {
    try {
      const response = await ClientApi.get('/webhooks/filters')

      const data = await response.json()
      if (response.ok) {
        return data
      }

      return {}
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
   * @param {{integrationId:string, type:string}} payload
   *
   */
  async getViewWebhooksFilters ({ integrationId, type }) {
    try {
      const response = await ClientApi.get(`/webhooks/${integrationId}/filters?type=${type}`)

      const data = await response.json()
      if (response.ok) {
        return data
      }

      return {}
    } catch (error) {
      return {
        error: true,
        code: 'INTERNAL_ERROR',
        field: ''
      }
    }
  },
}

export default IntegrationsApi
