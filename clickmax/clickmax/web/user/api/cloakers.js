import { queryParams } from '@/utils/queryParams'
import { ClientApi } from './api'

const CloakersApi = {
  /**
   *
   * @param {{page:string,perPage:string,projectSlug:string,column:string,order:string}} payload
   */
  async listAll ({ projectSlug, page = 1, perPage = 10, column, order, status }) {
    const queryParamsObj = {
      page,
      perPage,
      column,
      order,
      status,
    }

    const response = await ClientApi.get(`/projects/${projectSlug}/cloakers?${queryParams(queryParamsObj)}`)

    const data = await response.json()

    if (response.ok) {
      return data
    }

    return []
  },

  /**
   *
   * @param {{projectSlug:string,cloakerRoute:string }} payload
   */
  async show (payload) {
    const response = await ClientApi.get(
      `/projects/${payload.projectSlug}/cloakers/${payload.cloakerRoute}`
    )

    const data = await response.json()

    if (response.ok) {
      return data.cloaker
    }

    return {}
  },
  /**
   *
   * @param {{projectSlug:string,cloakerRoute:string }} payload
   */
  async traffics ({ page = 1, perPage = 10, projectSlug, cloakerRoute }) {
    const response = await ClientApi.get(
        `/projects/${projectSlug}/cloakers/${cloakerRoute}/traffic?page=${page}&perPage=${perPage}`
    )

    const data = await response.json()

    if (response.ok) {
      return data
    }

    return []
  },

  /**
   *
   * @param {{name:string, domainId:string, route:string, projectSlug:string}} payload
   *
   */
  async create ({ projectSlug, ...payload }) {
    const response = await ClientApi.post(
      `/projects/${projectSlug}/cloakers`,
      payload
    )

    const data = await response.json()

    if (response.ok) {
      return { ok: true, data: data.cloaker }
    }

    return {}
  },

  /**
   *
   * @param {{name:string, domainId:string, route:string, filters:object, active:boolean, neutralPageType:string, neutralPageUrl:string, adPageType:string, adPageUrl:string, adPageId:string, options:object, projectSlug:string, cloakerRoute:string}} payload
   *
   */
  async edit ({ projectSlug, cloakerRoute, ...payload }) {
    const response = await ClientApi.put(
      `/projects/${projectSlug}/cloakers/${cloakerRoute}`,
      payload
    )

    if (!response.ok) {
      return { ok: false }
    }

    const data = await response.json()

    return { ok: true, data: data.cloaker }
  },

  /**
   *
   * @param {{projectSlug:string, cloakerRoute:string}} payload
   *
   */
  async delete ({ projectSlug, cloakerRoute }) {
    const response = await ClientApi.delete(
      `/projects/${projectSlug}/cloakers/${cloakerRoute}`
    )

    if (!response.ok) {
      return { ok: false }
    }

    return { ok: true }
  },
  /**
   *
   * @param {{projectSlug:string}} payload
   *
   */
  async getCloakerFiltersList ({ projectSlug }) {
    const response = await ClientApi.get(`/projects/${projectSlug}/cloakers/filters`)

    const data = await response.json()
    if (response.ok) {
      return data
    }

    return {}
  },
}

export default CloakersApi
