import { queryParams } from '@/utils/queryParams'
import { ClientApi } from './api'

const DomainsApi = {
  /**
   *
   * @param {{page:string,perPage:string,column:string,order:string,projectId:string,origin:string,status:string}} payload
   *
   */
  async listAll ({ page = 1, perPage = 10, column, order, projectId, origin, status }) {
    try {
      const queryParamsObj = {
        page,
        perPage,
        column,
        order,
        projectId,
        origin,
        status,
      }

      const response = await ClientApi.get(`/domains?${queryParams(queryParamsObj)}`)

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
   * @param {{domainId:string}} payload
   */
  async show ({ domainId }) {
    try {
      const response = await ClientApi.get(`/domains/${domainId}`)

      const data = await response.json()
      if (response.ok) {
        return data.domain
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
   * @param {{projectSlug:string,name:string}} payload
   *
   */
  async create (payload) {
    try {
      const response = await ClientApi.post('/domains', payload)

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
   * @param {{options:object, domainId:string, projectId:string}} payload
   *
   */
  async edit ({ domainId, ...payload }) {
    try {
      const response = await ClientApi.put(
        `/domains/${domainId}`,
        payload
      )

      if (!response.ok) {
        return { ok: false }
      }

      const data = await response.json()

      return { ok: true, data: data.domain }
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
   * @param {{domainId:string}} payload
   *
   */
  async delete ({ domainId }) {
    try {
      const response = await ClientApi.delete(`/domains/${domainId}/exclude`)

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

  async getEntriData () {
    const response = await ClientApi.post('/domains/entri', {})

    const data = await response.json()

    if (response.ok) {
      return data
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
 * @param {{domainId:string, slug:string}} payload
 *
 */
  async verifyName (payload) {
    try {
      const response = await ClientApi.post('/validate/slug', payload)

      return response.json()
    } catch (error) {
      return {
        error: true,
        code: 'INTERNAL_ERROR',
        field: ''
      }
    }
  },

  async connectResellerClub (domainId) {
    try {
      const response = await ClientApi.post(`/domains/${domainId}/resellerclub`, {})

      return response.json()
    } catch (error) {
      return {
        error: true,
        code: 'INTERNAL_ERROR',
        field: ''
      }
    }
  },

  async resellerClubSubdomain (payload) {
    const response = await ClientApi.post('/domains/resellersubdomain', payload)

    const data = await response.json()

    if (response.ok) {
      return response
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

  async testConnection (domainId) {
    try {
      const response = await ClientApi.post(`/domains/${domainId}/connect`, {})

      return response.json()
    } catch (error) {
      return {
        error: true,
        code: 'INTERNAL_ERROR',
        field: ''
      }
    }
  },

  async getDomainFilters () {
    try {
      const response = await ClientApi.get('/domains/filters')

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

export default DomainsApi
