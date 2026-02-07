import { queryParams } from '@/utils/queryParams'
import { ClientApi } from './api'

const PagesApi = {
  /**
   *
   * @param {{page:string,perPage:string,projectSlug:string,column:string,order:string,funnelId:string},type:string} payload
   */
  async listAll ({ projectSlug, page = 1, perPage = 10, column, order, funnelId, type }) {
    try {
      const queryParamsObj = {
        page,
        perPage,
        column,
        order,
        funnelId,
        type,
      }

      const response = await ClientApi.get(`/projects/${projectSlug}/pages?${queryParams(queryParamsObj)}`)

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
   * @param {{projectSlug:string,pageSlug:string }}
   */
  async show ({ projectSlug, pageSlug }) {
    try {
      const response = await ClientApi.get(
        `/projects/${projectSlug}/pages/${pageSlug}`
      )

      const data = await response.json()
      if (response.ok) {
        return data.page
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
   * @param {{name:string, description:string, domainId:string, slug:string, type:string, projectSlug:string}} payload
   *
   */
  async create ({ projectSlug, ...payload }) {
    const response = await ClientApi.post(
        `/projects/${projectSlug}/pages`,
        payload
    )

    const data = await response.json()

    if (response.ok) {
      return data.page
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
   * @param {{pageSlug:string, projectSlug:string}} payload
   *
   */
  async edit ({ projectSlug, pageSlug, ...payload }) {
    try {
      const response = await ClientApi.put(
        `/projects/${projectSlug}/pages/${pageSlug}`,
        payload
      )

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

  /**
   *
   * @param {{projectSlug:string, pageSlug:string}} payload
   *
   */
  async delete ({ projectSlug, pageSlug }) {
    try {
      const response = await ClientApi.delete(
        `/projects/${projectSlug}/pages/${pageSlug}`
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
   * @param {{projectSlug:string, pageSlug:string}} payload
   *
   */
  async duplicate ({ projectSlug, pageSlug }) {
    const response = await ClientApi.get(
        `/projects/${projectSlug}/pages/${pageSlug}/duplicate`
    )

    const data = await response.json()

    if (response.ok) {
      return { ok: true }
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

  async listTemplates () {
    try {
      const response = await ClientApi.get('/pages/templates?page=1&perPage=1000')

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

  async listTemplatesV2 ({
    page = 1,
    perPage = 10,
    order = 'DESC',
    column = 'created_at',
    packName = '',
    isMainPackPage = false,
    isTemplate = false,
    type = [],
    category = [],
    tags = [],
    search = ''
  } = {}) {
    try {
      const queryParams = new URLSearchParams({
        page,
        perPage,
        order,
        column,
        ...(search && { search }),
        ...(packName && { packName }),
        ...(isMainPackPage && { isMainPackPage: true }),
        ...(isTemplate && { isTemplate: true }),
        ...(type.length && { type: type.join(',') }),
        ...(category.length && { category: category.join(',') }),
        ...(tags.length && { tags: tags.join(',') }),
      })

      const response = await ClientApi.get(`/pages/templates?${queryParams.toString()}`)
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

  async listOnlyTemplates () {
    try {
      const queryParams = new URLSearchParams({ page: 1, perPage: 1000, isTemplate: true })

      const response = await ClientApi.get(`/pages/templates?${queryParams.toString()}`)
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

  async showTemplatePack ({
    page = 1,
    perPage = 10,
    order = 'DESC',
    column = 'created_at',
    packName = '',
    isMainPackPage = false,
    type = [],
    category = [],
    tags = []
  } = {}) {
    try {
      const queryParams = new URLSearchParams({
        page,
        perPage,
        order,
        column,
        ...(packName && { packName }),
        ...(isMainPackPage && { isMainPackPage: true }),
        ...(type.length && { type: type.join(',') }),
        ...(category.length && { category: category.join(',') }),
        ...(tags.length && { tags: tags.join(',') })
      })

      const response = await ClientApi.get(`/pages/templates?${queryParams.toString()}`)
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

  recreate ({ projectSlug, pageSlug, templateId }) {
    try {
      return ClientApi.post(`/projects/${projectSlug}/pages/${pageSlug}/migrate`, { templateId })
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
 * @param { projectSlug:string, pageSlug:string, mimetype:string } payload
 *
 */
  async getChangeFaviconSignedUrl (projectSlug, pageSlug, mimetype) {
    try {
      const response = await ClientApi.put(`/projects/${projectSlug}/pages/${pageSlug}/fav-image`, { mimetype })
      return response.json()
    } catch (error) {
      return {
        error: true,
        code: 'INTERNAL_ERROR',
        field: ''
      }
    }
  },

  async changeFavicon (signedUrl, file) {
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
  /**
 *
 * @param {projectSlug:string, pageSlug:string} payload
 *
 */
  async removeFavicon ({ projectSlug, pageSlug }) {
    try {
      const response = await ClientApi.delete(`/projects/${projectSlug}/pages/${pageSlug}/fav-image`)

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
   * @param {{projectSlug:string}} payload
   *
   */
  async getPageFilters ({ projectSlug }) {
    try {
      const response = await ClientApi.get(`/projects/${projectSlug}/pages/filters`)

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
 * @param { projectSlug:string, pageSlug:string, mimetype:string } payload
 *
 */
  async getSeoImageUrl (projectSlug, pageSlug, mimetype) {
    try {
      const response = await ClientApi.put(`/projects/${projectSlug}/pages/${pageSlug}/seo-image`, { mimetype })
      return response.json()
    } catch (error) {
      return {
        error: true,
        code: 'INTERNAL_ERROR',
        field: ''
      }
    }
  },

  async changeSeoImage (signedUrl, file) {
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
  /**
   *
   * @param {projectSlug:string, pageSlug:string} payload
   *
   */
  async removeSeoImage ({ projectSlug, pageSlug }) {
    try {
      const response = await ClientApi.delete(`/projects/${projectSlug}/pages/${pageSlug}/seo-image`)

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

  async packImage (projectSlug, pageSlug, mimetype) {
    try {
      const response = await ClientApi.put(`/projects/${projectSlug}/pages/${pageSlug}/pack-image`, { mimetype })
      return response.json()
    } catch (error) {
      return {
        error: true,
        code: 'INTERNAL_ERROR',
        field: ''
      }
    }
  },

  async thumbnail (projectSlug, pageSlug, mimetype) {
    try {
      const response = await ClientApi.put(`/projects/${projectSlug}/pages/${pageSlug}/thumbnail`, { mimetype })
      return response.json()
    } catch (error) {
      return {
        error: true,
        code: 'INTERNAL_ERROR',
        field: ''
      }
    }
  },

  async signed (signedUrl, file) {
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

  /**
   *
   * @param {{projectSlug:string,pageSlug:string }}
   */
  async showInfo ({ pageId }) {
    try {
      const response = await ClientApi.get(`/pages/${pageId}`)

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

export default PagesApi
