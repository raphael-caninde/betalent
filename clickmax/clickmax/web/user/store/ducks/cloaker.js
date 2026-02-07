import { proxy } from 'valtio'
import { CloakersApi } from '@/api'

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
      active: false,
    },
  },
  show: {
    isLoading: false,
    data: undefined,
  },
  traffics: {
    isLoading: false,
    isSuccess: false,
    error: undefined,
    data: [],
    meta: {
      pages: null,
      itens: null
    },
  },
  edit: {
    edited: false,
    isLoading: false,
    isSuccess: false,
    payload: {
      active: false,
    },
    /**
    * @type {undefined | ErrorData}
    */
    error: undefined
  },
  remove: {
    isLoading: false,
    isSuccess: false,
    /**
    * @type {undefined | ErrorData}
    */
    error: undefined,
  },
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
  refetch: false,
  currentTab: 'all',
  orders: {
    type: 'default',
    order: 'default',
  },
  ordersTraffics: {
    type: 'default',
    order: 'default',
  },
  cloakerFiltersList: {
    isLoading: false,
    data: undefined,
    firstLoading: true,
  },
})

export const cloakerActions = {
  /**
   *
   * @param {{page:string,perPage:string,projectSlug:string}} projectSlug
   *
   */
  async listAll (payload) {
    state.listAll.isSuccess = false
    state.listAll.isLoading = true

    const response = await CloakersApi.listAll(payload)

    state.listAll.isSuccess = true
    state.listAll.data = response.data
    state.listAll.meta.pages = response.meta?.countPages
    state.listAll.meta.itens = response.meta?.countItens

    state.listAll.count.all = response.data?.length
    state.listAll.count.active = response.data?.filter(cloacker => cloacker.active).length
    state.listAll.count.inactive = response.data?.filter(cloacker => !cloacker.active).length

    state.listAll.isLoading = false
    state.listAll.firstLoading = false

    state.refetch = false
    state.create.isSuccess = false
    state.remove.isSuccess = false
  },

  /**
   *
   * @param {{projectSlug:string, cloakerRoute:string }} payload
   *
   */
  async show (payload) {
    state.show.isLoading = true
    state.edit.isSuccess = false

    const response = await CloakersApi.show(payload)

    state.show.data = response
    state.show.isLoading = false

    return { response }
  },

  /**
   *
   * @param {{page:string,perPage:string,projectSlug:string, cloakerRoute:string }} payload
   *
   */
  async traffics (payload) {
    state.traffics.isSuccess = false
    state.traffics.isLoading = true

    const response = await CloakersApi.traffics(payload)

    state.traffics.isSuccess = true
    state.traffics.data = response.data.traffics
    state.traffics.meta.pages = response.meta.countPages
    state.traffics.meta.itens = response.meta.countItens

    state.traffics.isLoading = false
  },
  /**
   *
   * @param {{name:string, domainId:string, route:string, projectSlug:string}} payload
   *
   */
  async create (payload) {
    state.create.isSuccess = false
    state.create.isLoading = true

    const response = await CloakersApi.create(payload)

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
   * @param {{name:string, domainId:string, route:string, filters:string, neutralPageType:string, neutralPageUrl:string, adPageType:string, adPageUrl:string, adPageId:string, options:string, projectSlug:string, cloakerRoute:string}} payload
   *
   */
  async edit (payload) {
    state.edit.isSuccess = false
    state.edit.isLoading = true
    state.edit.error = undefined

    const response = await CloakersApi.edit(payload)

    if (response.ok) {
      state.edit.isSuccess = true
      state.refetch = true
    }

    if (response.error) {
      state.edit.error = response
      state.edit.isLoading = false

      return { isSuccess: false, error: state.edit.error }
    }

    state.edit.isLoading = false
    state.edit.edited = false

    return { isSuccess: state.edit.isSuccess, response: response.data }
  },

  async delete (payload) {
    state.remove.isSuccess = false
    state.remove.isLoading = true
    state.remove.error = undefined

    const response = await CloakersApi.delete(payload)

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
  async getCloakersFiltersList (payload) {
    state.cloakerFiltersList.isLoading = true

    const response = await CloakersApi.getCloakerFiltersList(payload)

    state.cloakerFiltersList.data = response.data
    state.cloakerFiltersList.isLoading = false
    state.cloakerFiltersList.firstLoading = false

    return { response }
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

  setOrderTraffics: (status = 'default') => {
    state.ordersTraffics.type = status
    if (state.ordersTraffics.order === 'default') {
      state.ordersTraffics.order = 'asc'
    } else if (state.ordersTraffics.order === 'asc') {
      state.ordersTraffics.order = 'desc'
    } else {
      state.ordersTraffics.order = 'default'
    }
  },

  resetShow: () => {
    state.show.data = undefined
  },

  resetList: () => {
    state.listAll.data = undefined
    state.listAll.firstLoading = true
  }
}

export { state as cloakerStore }
