import { DomainsApi } from '@/api'
import { proxy } from 'valtio'

/**
 *
 * @typedef {Object} ErrorData
 * @property {string} field
 * @property {string} code
 */

const state = proxy({
  listAll: {
    isLoading: false,
    isSuccess: false,
    firstLoading: true,
    error: undefined,
    data: [],
    meta: {
      pages: null,
      itens: null,
    },
    count: {
      all: 0,
      connecting: 0,
      connected: 0,
      disconnected: 0,
    },
  },
  show: {
    isLoading: false,
    data: undefined,
    firstLoading: true,
  },
  edit: {
    edited: false,
    isLoading: false,
    isSuccess: false,
    /**
     * @type {undefined | ErrorData}
     */
    error: undefined,
  },
  create: {
    isLoading: false,
    isSuccess: false,
    payload: undefined,
    creating: false,
    /**
     * @type {undefined | ErrorData}
     */
    error: undefined,
  },
  remove: {
    isLoading: false,
    isSuccess: false,
    /**
     * @type {undefined | ErrorData}
     */
    error: undefined,
  },
  entri: {
    token: undefined,
    applicationId: undefined,
  },
  domainsFilters: {
    isLoading: false,
    data: undefined,
    firstLoading: true,
  },
  refetch: false,
  currentTab: 'all',
  orders: {
    type: 'default',
    order: 'default',
  },
})

export const domainActions = {
  /**
   *
   * @param {{page:string,perPage:string,column:string,order:string,projectId:string,origin:string,status:string}} payload
   *
   */
  async listAll (payload) {
    state.listAll.isSuccess = false
    state.listAll.isLoading = true

    const response = await DomainsApi.listAll(payload)

    state.listAll.isSuccess = true
    state.listAll.data = response.data

    state.listAll.meta.pages = response.meta?.countPages
    state.listAll.meta.itens = response.meta?.countItens

    state.listAll.firstLoading = false
    state.listAll.isLoading = false

    state.refetch = false
  },

  /**
   *
   * @param {{domainId:string}} payload
   *
   */
  async show (payload) {
    state.show.isLoading = true
    state.edit.isSuccess = false

    const response = await DomainsApi.show(payload)

    state.show.data = response
    state.show.isLoading = false
    state.show.firstLoading = false

    return { response }
  },

  /**
   *
   * @param {{projectSlug:string,name:string}} payload
   *
   */
  async create (payload) {
    state.create.isSuccess = false
    state.create.isLoading = true
    state.create.error = undefined

    const response = await DomainsApi.create(payload)

    if (response.ok) {
      state.create.isSuccess = true
      state.refetch = true

      return { isSuccess: true }
    }

    state.create.error = response
    state.create.isLoading = false
    state.create.creating = false

    return { isSuccess: false, error: state.create.error }
  },

  /**
   *
   * @param {{options:object, domainId:string, pageId:string, projectId:string}} payload
   *
   */
  async edit (payload) {
    state.edit.isSuccess = false
    state.edit.isLoading = true
    state.refetch = false
    state.edit.error = undefined

    const response = await DomainsApi.edit(payload)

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

  /**
   *
   * @param {{domainId:string}} payload
   *
   */
  async delete (payload) {
    state.remove.isSuccess = false
    state.remove.isLoading = true
    state.refetch = false
    state.remove.error = undefined

    const response = await DomainsApi.delete(payload)

    if (response.ok) {
      state.remove.isSuccess = true
      state.refetch = true
    }

    if (response.error) {
      state.remove.error = response
      state.remove.isLoading = false

      return { isSuccess: false, error: state.remove.error }
    }

    state.remove.isLoading = false
    return { isSuccess: state.remove.isSuccess }
  },

  /**
   *
   * @param {{domain:string}} payload
   *
   */
  async getEntriData (payload) {
    state.create.isLoading = true

    state.create.payload = {
      domain: payload.domain,
    }

    const response = await DomainsApi.getEntriData()

    state.entri = response

    state.create.isLoading = false

    return response
  },

  async getDomainsFilters () {
    state.domainsFilters.isLoading = true

    const response = await DomainsApi.getDomainFilters()

    state.domainsFilters.data = response.data
    state.domainsFilters.isLoading = false
    state.domainsFilters.firstLoading = false

    return { response }
  },

  async connectResellerClub (domainId) {
    return DomainsApi.connectResellerClub(domainId)
  },

  async resellerClubSubdomain (payload) {
    return DomainsApi.resellerClubSubdomain(payload)
  },

  async testConnection (domainId) {
    return DomainsApi.testConnection(domainId)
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

  setCreating: (status = true) => {
    state.create.creating = status
  },

  setEdited: (status = true) => {
    state.edit.edited = status
  },

  resetList: () => {
    state.listAll.data = undefined
    state.listAll.firstLoading = true
  },

  resetShow: () => {
    state.show.data = undefined
  },

  setRefetch: (status = false) => {
    state.refetch = status
  },
}

export { state as domainStore }
