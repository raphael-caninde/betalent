import { parseObjectDomains, parseObjectToNameAndValue } from '@/utils/parsers'
import { ClientApi } from './api'

const FiltersApi = {
  /**
   *
   * @param {{ projectSlug:string }} payload
   */
  async domains ({ projectSlug }) {
    try {
      const response = await ClientApi.get(`/filters/project/${projectSlug}/domains`)

      const data = await response.json()

      if (response.ok) {
        return parseObjectDomains(data.domains)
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
   * @param {{ projectSlug:string }} payload
   */
  async pages ({ projectSlug }) {
    try {
      const response = await ClientApi.get(
        `/filters/projects/${projectSlug}/pages`
      )

      const data = await response.json()

      if (response.ok) {
        return parseObjectToNameAndValue(data.pages)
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

  async domainsUnused () {
    try {
      const response = await ClientApi.get('/filters/domains/unused')

      const data = await response.json()

      if (response.ok) {
        return data.domains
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
   * @param {{ projectSlug:string }} payload
   */
  async packs ({ projectSlug }) {
    try {
      const response = await ClientApi.get(`/projects/${projectSlug}/packs`)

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
}

export default FiltersApi
