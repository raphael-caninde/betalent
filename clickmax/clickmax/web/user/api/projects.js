import { queryParams } from '@/utils/queryParams'
import { ClientApi } from './api'

const ProjectsApi = {
  /**
   *
   * @param {{page:string,perPage:string,column:string,order:string}} payload
   */
  async listAll ({ page = 1, perPage = 10, column, order, affiliated }) {
    try {
      const queryParamsObj = {
        page,
        perPage,
        column,
        order,
        affiliated
      }

      const response = await ClientApi.get(`/projects?${queryParams(queryParamsObj)}`)

      const data = await response.json()

      if (response.ok) {
        return data
      }

      return []
    } catch (err) {
      return { ok: false }
    }
  },
  async allProjectList () {
    try {
      const response = await ClientApi.get('/filters/projects')

      const data = await response.json()

      if (response.ok) {
        return data.projects
      }

      return []
    } catch (err) {
      return { ok: false }
    }
  },

  async create ({ name, firstAccess = false }) {
    const response = await ClientApi.post('/projects', { name, firstAccess })

    const data = await response.json()

    if (response.ok) {
      return { ok: true, ...data }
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
 * @param {string} payload
 *
 */
  async show (projectSlug) {
    try {
      const response = await ClientApi.get(`/projects/${projectSlug}`)

      const data = await response.json()

      if (response.ok) {
        return data.project
      }

      return {}
    } catch (err) {
      return { ok: false }
    }
  },

  /**
 *
 * @param {string} payload
 *
 */
  async verifyName (payload) {
    try {
      const response = await ClientApi.post('/projects/verify', { name: payload })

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
   * @param {{projectSlug:string}} payload
   *
   */
  async delete (payload) {
    try {
      const response = await ClientApi.delete(
        `/projects/${payload}`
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

  async edit (projectSlug, payload) {
    try {
      const response = await ClientApi.put(`/projects/${projectSlug}`, payload)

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

  async getSignedBannerUrl (projectSlug, mimetype) {
    try {
      const response = await ClientApi.put(`/projects/${projectSlug}/cover-image`, { mimetype })

      if (!response.ok) {
        return { ok: false }
      }

      const parseResponse = await response.json()

      return {
        ok: true,
        ...parseResponse
      }
    } catch (err) {
      return { ok: false }
    }
  },

  async getSignedIconUrl (projectSlug, mimetype) {
    try {
      const response = await ClientApi.put(`/projects/${projectSlug}/icon-image`, { mimetype })

      if (!response.ok) {
        return { ok: false }
      }

      const parseResponse = await response.json()

      return {
        ok: true,
        ...parseResponse
      }
    } catch (err) {
      return { ok: false }
    }
  },

  async uploadImage (url, file) {
    try {
      const response = await fetch(url, {
        method: 'PUT',
        body: file,
      })

      if (!response.ok) {
        return { ok: false }
      }

      const parseResponse = await response.json()

      return { ok: true, ...parseResponse }
    } catch (err) {
      return { ok: false }
    }
  },

  /**
 *
 * @param {string} projectSlug
 *
 */
  async listDomains (projectSlug) {
    try {
      const response = await ClientApi.get(`/projects/${projectSlug}/domains`)

      const data = await response.json()

      if (response.ok) {
        return data.domains
      }

      return []
    } catch (err) {
      return { ok: false }
    }
  },
  async getProjectFilters () {
    try {
      const response = await ClientApi.get('/projects/filters')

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

export default ProjectsApi
