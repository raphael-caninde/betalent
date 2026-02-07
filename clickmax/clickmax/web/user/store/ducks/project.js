import { proxy } from 'valtio'
import { ProjectsApi } from '@/api'
import { cloakerActions } from './cloaker'
import { domainActions } from './domain'
import { pageActions } from './page'
import { funnelActions } from './funnel'
import { onboardingActions } from './onboarding'

/**
 *
 * @typedef {Object} ErrorData
 * @property {string} field
 * @property {string} code
 */

const state = proxy({
  create: {
    isLoading: false,
    isSuccess: false,
    /**
     * @type {undefined | ErrorData}
     */
    error: undefined
  },
  projectSelected: null,
  listAll: {
    isLoading: false,
    isSuccess: false,
    firstLoading: true,
    error: undefined,
    data: undefined,
    meta: {
      pages: null,
      itens: null
    },
  },
  allProjectList: {
    isLoading: false,
    isSuccess: false,
    firstLoading: true,
    error: undefined,
    data: [],
  },
  remove: {
    isLoading: false,
    isSuccess: false,
    /**
     * @type {undefined | ErrorData}
     */
    error: undefined,
    projectName: undefined
  },
  edit: {
    isLoading: false,
    isSuccess: false,
    /**
     * @type {undefined | ErrorData}
     */
    error: undefined,
    data: undefined
  },
  getSignedBannerUrl: {
    isLoading: false,
    isSuccess: false,
    error: undefined,
    data: undefined
  },
  editBanner: {
    isLoading: false,
    isSuccess: false,
    error: undefined,
    data: undefined
  },
  show: {
    isLoading: false,
    firstLoading: true,
    data: undefined,
  },
  changeBanner: {
    isLoading: false,
    isSuccess: false,
    error: undefined,
    data: undefined
  },
  changeIcon: {
    isLoading: false,
    isSuccess: false,
    error: undefined,
    data: undefined
  },
  refetch: false,
  domains: {
    isLoading: false,
    isSuccess: false,
    error: undefined,
    data: undefined,
  },
  projectFilters: {
    isLoading: false,
    data: undefined,
    firstLoading: true,
  },
})

export const projectActions = {
  /**
   *
   * @param {{page:string,perPage:string}} projectSlug
   *
   */
  async listAll (payload) {
    state.listAll.isSuccess = false
    state.listAll.isLoading = true

    const response = await ProjectsApi.listAll(payload)
    const projects = response.data?.map(project => ({
      ...project,
      imageIconUrl: project.imageIconUrl
        ? `${project.imageIconUrl}?preventCache=${new Date().getTime()}`
        : null,
      imageCoverUrl: project.imageCoverUrl
        ? `${project.imageCoverUrl}?preventCache=${new Date().getTime()}`
        : null,
    }))

    state.listAll.firstLoading = false
    state.listAll.isSuccess = true
    state.remove.isSuccess = false
    state.create.isSuccess = false
    state.listAll.data = projects
    state.listAll.meta.pages = response.meta?.countPages
    state.listAll.meta.itens = response.meta?.countItens
    state.refetch = false
    state.listAll.isLoading = false
  },
  async allProjectList () {
    state.allProjectList.isSuccess = false
    state.allProjectList.isLoading = true

    const response = await ProjectsApi.allProjectList()
    const projects = response.map(project => ({
      ...project,
      imageIconUrl: project.imageIconUrl
        ? `${project.imageIconUrl}?preventCache=${new Date().getTime()}`
        : null,
      imageCoverUrl: project.imageCoverUrl
        ? `${project.imageCoverUrl}?preventCache=${new Date().getTime()}`
        : null,
    }))

    state.allProjectList.firstLoading = false
    state.allProjectList.isSuccess = true
    state.remove.isSuccess = false
    state.create.isSuccess = false
    state.allProjectList.data = projects
    state.refetch = false
    state.allProjectList.isLoading = false

    return { isSuccess: state.allProjectList.isSuccess, response }
  },
  // /**
  //  *
  //  * @param {{name:string, firstAccess:boolean}} payload
  //  *
  //  */
  async create (name, firstAccess = false) {
    state.create.isSuccess = false
    state.create.isLoading = true
    state.create.error = undefined

    const response = await ProjectsApi.create(name, firstAccess)

    if (response.error) {
      state.create.error = response
      state.create.isLoading = false

      return { isSuccess: false, error: state.create.error }
    }

    if (response.ok) {
      state.create.isSuccess = true
      state.remove.isSuccess = false
      state.refetch = true
    }

    state.create.isLoading = false

    return { isSuccess: state.create.isSuccess, response }
  },
  /**
   *
   * @param {{projectSlug:string, projectName:string}} payload
   *
   */
  async delete ({ projectSlug, projectName }) {
    state.remove.isSuccess = false
    state.remove.isLoading = true
    state.remove.error = undefined

    const response = await ProjectsApi.delete(projectSlug)

    if (response.error) {
      state.remove.error = response
      state.remove.isLoading = false

      return { isSuccess: false, error: state.remove.error }
    }

    if (response.ok) {
      state.remove.projectName = projectName
      state.remove.isSuccess = true
      state.refetch = true
    }

    state.remove.isLoading = false

    return { isSuccess: state.remove.isSuccess }
  },

  /**
   *
   * @param {{projectSlug:string}} payload
   *
   */
  async show ({ projectSlug }) {
    state.show.isLoading = true

    const response = await ProjectsApi.show(projectSlug)

    state.show.data = response

    state.show.isLoading = false
    state.show.firstLoading = false

    return { response }
  },

  async edit (projectSlug, payload) {
    state.edit.isSuccess = false
    state.edit.isLoading = true
    state.edit.error = undefined

    const response = await ProjectsApi.edit(projectSlug, payload)

    if (response.error) {
      state.edit.error = response
      state.edit.isLoading = false

      return { isSuccess: false, error: state.edit.error }
    }

    if (response.ok) {
      state.edit.isSuccess = true
      state.refetch = true
    }

    state.edit.isLoading = false
    state.edit.edited = false

    return { isSuccess: state.edit.isSuccess }
  },

  async getSignedBannerUrl (projectSlug, mimeType) {
    state.getSignedBannerUrl.isSuccess = false
    state.getSignedBannerUrl.isLoading = true

    const response = await ProjectsApi.getSignedBannerUrl(projectSlug, mimeType)

    if (response.ok) {
      state.getSignedBannerUrl.isSuccess = true
    }
    state.getSignedBannerUrl.data = response
    state.getSignedBannerUrl.isLoading = false
  },

  async uploadBanner (projectSlug, payload) {
    state.editBanner.isSuccess = false
    state.editBanner.isLoading = true

    const response = await ProjectsApi.uploadBanner(projectSlug, payload)

    if (response.ok) {
      state.editBanner.isSuccess = true
    }
    state.editBanner.data = response
    state.editBanner.isLoading = false
  },

  async changeBanner (projectSlug, file) {
    state.changeBanner.isLoading = true
    const {
      ok,
      signedUrl: url,
      finalUrl,
      error,
    } = await ProjectsApi.getSignedBannerUrl(projectSlug, file.type)
    state.changeBanner.data = finalUrl
    if (!ok) {
      state.changeBanner.isSuccess = false
      state.changeBanner.error = error
      state.changeBanner.isLoading = false
    } else {
      const { ok, error } = await ProjectsApi.uploadImage(url, file)
      state.changeBanner.isLoading = false
      if (!ok) {
        state.changeBanner.isSuccess = false
        state.changeBanner.error = error
      } else {
        state.changeBanner.isSuccess = true
      }
    }
  },

  async changeIcon (projectSlug, file) {
    state.changeIcon.isLoading = true
    const {
      ok,
      signedUrl: url,
      finalUrl,
      error,
    } = await ProjectsApi.getSignedIconUrl(projectSlug, file.type)
    state.changeIcon.data = finalUrl
    if (!ok) {
      state.changeIcon.isSuccess = false
      state.changeIcon.error = error
      state.changeIcon.isLoading = false
    } else {
      const { ok, error } = await ProjectsApi.uploadImage(url, file)
      state.changeIcon.isLoading = false
      state.projectSelected.imageIconUrl =
        finalUrl + '?preventCache=' + new Date().getTime()
      const project = state.listAll.data.find(p => p.slug === projectSlug)
      project.imageIconUrl = finalUrl + '?preventCache=' + new Date().getTime()
      if (!ok) {
        state.changeIcon.isSuccess = false
        state.changeIcon.error = error
      } else {
        state.changeIcon.isSuccess = true
      }
    }
  },

  clearImages () {
    state.changeIcon.data = undefined
    state.changeBanner.data = undefined
  },

  setRefetch: status => (state.refetch = status),

  setProjectSelected: (project) => {
    cloakerActions.resetList()
    domainActions.resetList()
    funnelActions.resetList()
    pageActions.resetList()
    onboardingActions.resetList()

    state.projectSelected = project
  },

  setEdited: (status = true, payload) => {
    state.edit.edited = status

    if (payload) {
      state.edit.payload.active = payload.active
    }
  },
  /**
   *
   * @param {{projectSlug:string}} payload
   *
   */
  async domains ({ projectSlug }) {
    state.domains.isLoading = true

    const response = await ProjectsApi.listDomains(projectSlug)

    state.domains.data = response
    state.domains.isSuccess = true

    state.domains.isLoading = false
  },
  async getProjectFilters (payload) {
    state.projectFilters.isLoading = true

    const response = await ProjectsApi.getProjectFilters(payload)

    state.projectFilters.data = response.data
    state.projectFilters.isLoading = false
    state.projectFilters.firstLoading = false

    return { response }
  },
}

export { state as projectStore }
