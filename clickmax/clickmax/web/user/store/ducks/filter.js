import { ProjectsApi } from '@/api'
import FiltersApi from '@/api/filters'
import { parseObjectToNameAndValue } from '@/utils/parsers'
import { proxy } from 'valtio'

const state = proxy({
  isLoading: false,
  isSuccess: false,
  error: undefined,
  domains: [],
  projects: [],
  pages: [],
  domainsUnused: [],
  packs: []
})

export const filterActions = {
  /**
   *
   * @param {{ projectSlug:string }} payload
   */
  async getDomains (payload) {
    state.isSuccess = false
    state.isLoading = true

    const response = await FiltersApi.domains(payload)

    state.isSuccess = true
    state.domains = response

    state.isLoading = false

    return { response }
  },

  async getProjects () {
    state.isSuccess = false
    state.isLoading = true

    const response = await ProjectsApi.allProjectList()

    state.isSuccess = true
    state.projects = parseObjectToNameAndValue(response)

    state.isLoading = false
  },

  /**
   *
   * @param {{ projectSlug:string }} payload
   */
  async getPages (payload) {
    state.isSuccess = false
    state.isLoading = true

    const response = await FiltersApi.pages(payload)

    state.isSuccess = true
    state.pages = response

    state.isLoading = false
  },
  async getDomainsUnused () {
    state.isSuccess = false
    state.isLoading = true

    const response = await FiltersApi.domainsUnused()

    state.isSuccess = true
    state.domainsUnused = response

    state.isLoading = false
  },

  async getPacks (payload) {
    state.isSuccess = false
    state.isLoading = true

    const response = await FiltersApi.packs(payload)

    state.isSuccess = true
    state.packs = response

    state.isLoading = false

    return { response }
  },
}

export { state as filterStore }
