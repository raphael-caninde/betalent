import { queryParams } from '@/utils/queryParams'
import { ClientApi } from './api'

const FunnelsApi = {
  /**
   *
   * @param {{page:string,perPage:string,projectSlug:string,column:string,order:string}} payload
   */
  async listAll ({
    projectSlug,
    page = 1,
    perPage = 10,
    column,
    order,
    status,
  }) {
    try {
      const queryParamsObj = {
        page,
        perPage,
        column,
        order,
        status,
      }

      const response = await ClientApi.get(
        `/projects/${projectSlug}/funnels?${queryParams(queryParamsObj)}`
      )

      const data = await response.json()

      if (response.ok) {
        return data
      }

      return []
    } catch (error) {
      return {
        error: true,
        code: 'INTERNAL_ERROR',
        field: '',
      }
    }
  },

  /**
   *
   * @param {{projectSlug:string,funnelPath:string }} payload
   */
  async show (payload) {
    try {
      const response = await ClientApi.get(
        `/projects/${payload.projectSlug}/funnels/${payload.funnelPath}`
      )

      const data = await response.json()

      if (response.ok) {
        return data.funnel
      }

      return {}
    } catch (error) {
      return {
        error: true,
        code: 'INTERNAL_ERROR',
        field: '',
      }
    }
  },

  /**
   *
   * @param {{name:string, domainId:string, path:string, active:boolean, projectSlug:string}} payload
   *
   */
  async create ({ projectSlug, ...payload }) {
    const response = await ClientApi.post(`/projects/${projectSlug}/funnels`, payload)

    const data = await response.json()

    if (response.ok) {
      return { ok: true, data: data.funnel }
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
   * @param {{name:string, domainId:string, path:string, active:boolean, projectSlug:string, funnelPath:string, uniqueShare:boolean}} payload
   *
   */
  async edit ({ projectSlug, funnelPath, ...payload }) {
    try {
      const response = await ClientApi.put(
        `/projects/${projectSlug}/funnels/${funnelPath}`,
        payload
      )

      if (!response.ok) {
        return { ok: false }
      }

      const data = await response.json()

      return { ok: true, data }
    } catch (error) {
      return {
        error: true,
        code: 'INTERNAL_ERROR',
        field: '',
      }
    }
  },

  /**
   *
   * @param {{projectSlug:string, funnelPath:string}} payload
   *
   */
  async delete ({ projectSlug, funnelPath }) {
    try {
      const response = await ClientApi.delete(
        `/projects/${projectSlug}/funnels/${funnelPath}`
      )

      if (!response.ok) {
        return { ok: false }
      }

      return { ok: true }
    } catch (error) {
      return {
        error: true,
        code: 'INTERNAL_ERROR',
        field: '',
      }
    }
  },

  async listTemplates () {
    try {
      const response = await ClientApi.get(
        '/funnels/templates?page=1&perPage=1000'
      )

      const data = await response.json()

      if (response.ok) {
        return data
      }

      return []
    } catch (error) {
      return {
        error: true,
        code: 'INTERNAL_ERROR',
        field: '',
      }
    }
  },

  async useTemplate ({ projectSlug, ...payload }) {
    const response = await ClientApi.post(
        `/projects/${projectSlug}/funnels/template`,
        payload
    )

    const data = await response.json()

    if (response.ok) {
      return { ok: true, data: data.funnel }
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
   * @param {{projectSlug:string}} payload
   *
   */
  async getFunnelFilters ({ projectSlug }) {
    try {
      const response = await ClientApi.get(
        `/projects/${projectSlug}/funnels/filters`
      )

      const data = await response.json()
      if (response.ok) {
        return data
      }

      return {}
    } catch (error) {
      return {
        error: true,
        code: 'INTERNAL_ERROR',
        field: '',
      }
    }
  },

  /**
 *
 * @param { projectSlug:string, funnelPath:string, mimetype:string } payload
 *
 */
  async getChangeThumbSignedUrl (projectSlug, funnelPath, mimetype) {
    try {
      const response = await ClientApi.get(`/projects/${projectSlug}/funnels/${funnelPath}/thumb-image?mimetype=${mimetype}`)
      return response.json()
    } catch (error) {
      return {
        error: true,
        code: 'INTERNAL_ERROR',
        field: ''
      }
    }
  },

  async changeThumb (signedUrl, file) {
    try {
      const response = await fetch(signedUrl, {
        method: 'PUT',
        body: file,
      })

      return { ok: response.ok }
    } catch (error) {
      return {
        error: true,
        code: 'INTERNAL_ERROR',
        field: ''
      }
    }
  },

  async getVideoSignedUrl (projectSlug, funnelPath, mimetype) {
    try {
      const response = await ClientApi.get(`/projects/${projectSlug}/funnels/${funnelPath}/video?mimetype=${mimetype}`)
      return response.json()
    } catch (error) {
      return {
        error: true,
        code: 'INTERNAL_ERROR',
        field: ''
      }
    }
  },

  async showInfo ({ funnelId }) {
    try {
      const response = await ClientApi.get(`/funnels/${funnelId}`)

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

export default FunnelsApi
