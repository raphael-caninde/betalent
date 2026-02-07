import { proxy } from 'valtio'
import { FunnelsApi } from '@/api'

/**
 *
 * @typedef {Object} ErrorData
 * @property {string} field
 * @property {string} code
 */

const state = proxy({
  create: {
    creating: false,
    isLoading: false,
    isSuccess: false,
    /**
    * @type {undefined | ErrorData}
    */
    error: undefined,
    payload: {
      active: false
    }
  },
  show: {
    isLoading: false,
    data: undefined
  },
  edit: {
    edited: false,
    isLoading: false,
    isSuccess: false,
    /**
    * @type {undefined | ErrorData}
    */
    error: undefined,
    payload: {
      active: false,
    }
  },
  remove: {
    isLoading: false,
    isSuccess: false,
    /**
    * @type {undefined | ErrorData}
    */
    error: undefined,
  },
  refetch: false,
  currentTab: 'all',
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
    count: {
      all: 0,
      active: 0,
      inactive: 0,
    }
  },
  listTemplates: {
    data: [],
    isLoading: false,
    firstLoading: true,
  },
  orders: {
    type: 'default',
    order: 'default'
  },
  funnelFilters: {
    isLoading: false,
    data: undefined,
    firstLoading: true,
  },
  changeThumb: {
    loading: false,
    error: false,
    success: false,
    data: null,
    progress: 0
  },
  showInfo: {
    isLoading: false,
    data: [],
  },
  changeVideo: {
    loading: false,
    error: false,
    success: false,
    data: null,
    progress: 0
  }
})

export const funnelActions = {
  /**
 *
 * @param {{page:string,perPage:string,projectSlug:string}} projectSlug
 *
 */
  async listAll (payload) {
    state.listAll.isSuccess = false
    state.listAll.isLoading = true

    const response = await FunnelsApi.listAll(payload)

    state.listAll.isSuccess = true
    state.create.isSuccess = false
    state.listAll.data = response.data
    state.listAll.meta.pages = response.meta?.countPages
    state.listAll.meta.itens = response.meta?.countItens

    state.listAll.count.all = response.data?.length
    state.listAll.count.active = response.data?.filter(funnel => funnel.active).length
    state.listAll.count.inactive = response.data?.filter(funnel => !funnel.active).length

    state.listAll.isLoading = false
    state.listAll.firstLoading = false

    state.refetch = false
    state.edit.isSuccess = false
    state.create.isSuccess = false
    state.remove.isSuccess = false
  },

  /**
 *
 * @param {{projectSlug:string,funnelPath:string }} payload
 *
 */
  async show (payload) {
    state.show.isLoading = true

    const response = await FunnelsApi.show(payload)

    state.show.data = response
    state.show.isLoading = false
  },

  /**
 *
 * @param {{name:string, domainId:string, path:string, active:boolean, projectSlug:string}} payload
 *
 */
  async create (payload) {
    state.create.isSuccess = false
    state.create.isLoading = true
    state.create.error = undefined

    if (!payload.description) {
      payload.description = ''
    }

    let response

    if (payload.templateId) {
      response = await FunnelsApi.useTemplate(payload)
    } else {
      response = await FunnelsApi.create(payload)
    }

    if (response.error) {
      state.create.error = response
      state.create.isLoading = false

      return { isSuccess: false, error: state.create.error }
    }

    if (response.ok) {
      state.refetch = true
      state.create.data = response.data
      state.create.isSuccess = true
    }

    state.create.isLoading = false
    state.create.creating = false

    return { isSuccess: state.create.isSuccess, response: response.data }
  },
  /**
 *
 * @param {{name:string, domainId:string, path:string, active:boolean, projectSlug:string, funnelPath:string, uniqueShare:boolean}} payload
 *
 */
  async edit (payload) {
    state.edit.isSuccess = false
    state.edit.isLoading = true
    state.edit.error = undefined

    const response = await FunnelsApi.edit(payload)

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
    state.refetch = true

    return { isSuccess: state.edit.isSuccess, response: response.data }
  },

  async delete (payload) {
    state.remove.isSuccess = false
    state.remove.isLoading = true
    state.remove.error = undefined

    const response = await FunnelsApi.delete(payload)

    if (response.error) {
      state.remove.error = response
      state.remove.isLoading = false

      return { isSuccess: false, error: state.remove.error }
    }

    if (response.ok) {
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
  async getFunnelsFilters (payload) {
    state.funnelFilters.isLoading = true

    const response = await FunnelsApi.getFunnelFilters(payload)

    state.funnelFilters.data = response.data
    state.funnelFilters.isLoading = false
    state.funnelFilters.firstLoading = false

    return { response }
  },

  /**
 *
 * @param {projectSlug:string, funnelPath:string, file:object} payload
 *
 */
  async changeThumb ({ projectSlug, funnelPath, file }) {
    state.changeThumb.error = false
    state.changeThumb.loading = true
    const signedUrlData = await FunnelsApi.getChangeThumbSignedUrl(projectSlug, funnelPath, file.type)
    state.changeThumb.data = signedUrlData.finalUrl

    const data = await FunnelsApi.changeThumb(signedUrlData.signedUrl, file)

    if (data.error) {
      state.changeThumb.error = true
    }

    state.changeThumb.loading = false
    state.changeThumb.success = true
    state.changeThumb.progress = 0

    return { ok: !data.error, finalUrl: signedUrlData.finalUrl }
  },

  async changeVideo ({ projectSlug, funnelPath, file, title }) {
    state.changeVideo.error = false
    state.changeVideo.loading = true
    const signedUrlData = await FunnelsApi.getVideoSignedUrl(projectSlug, funnelPath, file.type)
    state.changeVideo.data = signedUrlData.finalUrl

    const data = await FunnelsApi.changeThumb(signedUrlData.signedUrl, file)

    if (data.error) {
      state.changeVideo.error = true
    }

    state.changeVideo.loading = false
    state.changeVideo.success = true
    state.changeVideo.progress = 0

    return {
      ok: !data.error,
      name: file.name,
      size: file.size,
      type: file.type,
      title,
      videoUrl: signedUrlData.finalUrl
    }
  },

  setRefetch: (status) => {
    state.refetch = status
  },

  setEdited: (status = true, payload) => {
    state.edit.edited = status

    if (payload) {
      state.edit.payload.active = payload.active
    }
  },

  setCreating: (status = true, payload) => {
    state.create.creating = status

    if (payload) {
      state.create.payload.active = payload.active
    }
  },

  setCurrent: (current) => {
    state.currentTab = current
  },

  setOrder: (status = 'default') => {
    state.orders.type = status
    if (state.orders.order === 'default') {
      state.orders.order = 'asc'
    } else if (state.orders.order === 'asc') {
      state.orders.order = 'desc'
    } else {
      state.orders.order = 'default'
    }
  },

  resetShow: () => {
    state.show.data = undefined
  },

  resetList: () => {
    state.listAll.data = undefined
    state.listAll.firstLoading = true
  },

  async listTemplates () {
    state.listTemplates.isLoading = true

    const response = await FunnelsApi.listTemplates()

    state.listTemplates.data = response.data
    state.listTemplates.isLoading = false
    state.listTemplates.firstLoading = false
  },

  async showInfo (payload) {
    state.showInfo.isLoading = true

    const response = await FunnelsApi.showInfo(payload)

    if (response.error) {
      state.showInfo.isLoading = false

      return { isSuccess: false, error: response.error }
    }

    state.showInfo.data = response.funnel

    state.showInfo.isLoading = false
  },
}

export { state as funnelStore }
