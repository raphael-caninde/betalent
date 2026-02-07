import { proxy } from 'valtio'
import { IntegrationsApi } from '@/api'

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
  integrationTest: {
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
  companiesInfoprodutor: {
    creating: false,
    isLoading: false,
    isSuccess: false,
    /**
     * @type {undefined | ErrorData}
     */
    error: undefined,
    payload: {
      active: true,
    },
  },
  listsToActiveCampaign: {
    creating: false,
    isLoading: false,
    isSuccess: false,
    /**
     * @type {undefined | ErrorData}
     */
    error: undefined,
  },
  retrieveFunnels: {
    creating: false,
    isLoading: false,
    isSuccess: false,
    /**
     * @type {undefined | ErrorData}
     */
    error: undefined,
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
  show: {
    isLoading: false,
    data: [],
    name: undefined,
    firstLoading: true,
    meta: {
      pages: null,
      itens: null,
    },
    count: {
      all: 0,
      completed: 0,
      delayed: 0,
      failed: 0,
      processing: 0,
    },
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
  listAll: {
    isLoading: false,
    isSuccess: false,
    error: undefined,
    data: undefined,
    firstLoading: true,
    meta: {
      pages: null,
      itens: null,
    },
    count: {
      all: 0,
      active: 0,
      inactive: 0,
      in: 0,
      out: 0,
    },
  },
  orders: {
    type: 'default',
    order: 'default',
  },
  currentTab: 'All',
  webhooksFilters: {
    isLoading: false,
    data: undefined,
    firstLoading: true,
  },
  viewWebhooksFilters: {
    isLoading: false,
    data: undefined,
    firstLoading: true,
  },
})

export const integrationActions = {
  /**
   *
   * @param {{page:string,perPage:string}} projectSlug
   *
   */
  async listAll (payload) {
    state.listAll.isSuccess = false
    state.listAll.isLoading = true

    const response = await IntegrationsApi.listAll(payload)

    state.listAll.isSuccess = true
    state.listAll.data = response.data?.webhooks
    state.listAll.meta.pages = response.meta?.countPages
    state.listAll.meta.itens = response.meta?.countItens

    state.listAll.count.all = response.data?.totalWebhooks
    state.listAll.count.active = response.data?.activeWebhooks
    state.listAll.count.inactive = response.data?.inactiveWebhooks
    state.listAll.count.in = response.data?.webhooks?.filter(
      webhook => webhook.type === 'in'
    ).length
    state.listAll.count.out = response.data?.webhooks?.filter(
      webhook => webhook.type === 'out'
    ).length

    state.listAll.isLoading = false
    state.listAll.firstLoading = false

    state.refetch = false
    state.create.isSuccess = false
    state.create.payload.active = false
    state.remove.isSuccess = false
  },

  /**
   *
   * @param {{integrationId:string, type:string, page:string,perPage:string}} payload
   *
   */
  async show (payload) {
    state.show.isLoading = true

    const response = await IntegrationsApi.show(payload)

    state.show.data = response.data?.records
    state.show.name = response.data?.name
    state.show.meta.pages = response.meta?.countPages
    state.show.meta.itens = response.meta?.countItens
    state.show.count.all = response.data?.all
    state.show.count.completed = response.data?.completed
    state.show.count.processing = response.data?.processing
    state.show.count.delayed = response.data?.delayed
    state.show.count.failed = response.data?.failed

    state.show.isLoading = false
    state.show.firstLoading = false
  },
  /**
   *
   * @param {{name:string, active:string, platform:string, token:string, url:string, trigger:string, type:string, apiTokens: {clientId: string,clientSecret: string,token: string,apiKey: string,empresaUuid: string,bearerToken: string}}} payload
   *
   */
  async create (payload) {
    state.create.isSuccess = false
    state.create.isLoading = true
    state.create.error = undefined

    const response = await IntegrationsApi.create(payload)

    if (response.ok) {
      state.refetch = true
      state.create.data = response.data
      state.create.isSuccess = true
    }

    if (response.error) {
      state.create.error = response
      state.create.isLoading = false

      return { isSuccess: false, error: state.create.error }
    }

    state.create.isLoading = false
    state.create.creating = false

    return { isSuccess: state.create.isSuccess, response }
  },

  /**
   *
   * @param {{url:string, event:string}} payload
   *
   */
  async integrationTest (payload) {
    state.integrationTest.isSuccess = false
    state.integrationTest.isLoading = true
    state.integrationTest.error = undefined

    const response = await IntegrationsApi.integrationTest(payload)

    if (response.ok) {
      state.refetch = true
      state.integrationTest.isSuccess = true
    }

    if (response.error) {
      state.integrationTest.error = response
      state.integrationTest.isLoading = false

      return { isSuccess: false, error: state.integrationTest.error }
    }

    state.integrationTest.isLoading = false
    state.integrationTest.creating = false

    return { isSuccess: state.integrationTest.isSuccess, response }
  },
  /**
   *
   * @param {{token:string}} payload
   *
   */
  async companiesInfoprodutor (payload) {
    state.companiesInfoprodutor.isSuccess = false
    state.companiesInfoprodutor.isLoading = true
    state.companiesInfoprodutor.error = undefined

    const response = await IntegrationsApi.companiesInfoprodutor(payload)

    if (response.ok) {
      state.refetch = true
      state.companiesInfoprodutor.isSuccess = true
    }

    if (response.error) {
      state.companiesInfoprodutor.error = response
      state.companiesInfoprodutor.isLoading = false

      return { isSuccess: false, error: state.companiesInfoprodutor.error }
    }

    state.companiesInfoprodutor.isLoading = false
    state.companiesInfoprodutor.creating = false

    return { isSuccess: state.companiesInfoprodutor.isSuccess, response }
  },
  /**
   *
   * @param {{apiKey:string, apiUrl:string}} payload
   *
   */
  async listsToActiveCampaign (payload) {
    state.listsToActiveCampaign.isSuccess = false
    state.listsToActiveCampaign.isLoading = true
    state.listsToActiveCampaign.error = undefined

    const response = await IntegrationsApi.listsToActiveCampaign(payload)

    if (response.ok) {
      state.refetch = true
      state.listsToActiveCampaign.isSuccess = true
    }

    if (response.error) {
      state.listsToActiveCampaign.error = response
      state.listsToActiveCampaign.isLoading = false

      return { isSuccess: false, error: state.listsToActiveCampaign.error }
    }

    state.listsToActiveCampaign.isLoading = false
    state.listsToActiveCampaign.creating = false

    return { isSuccess: state.listsToActiveCampaign.isSuccess, response }
  },
  async retrieveFunnels () {
    state.retrieveFunnels.isSuccess = false
    state.retrieveFunnels.isLoading = true
    state.retrieveFunnels.error = undefined

    const response = await IntegrationsApi.retrieveFunnels()

    if (response.data) {
      state.refetch = true
      state.retrieveFunnels.isSuccess = true
    }

    if (response.error) {
      state.retrieveFunnels.error = response
      state.retrieveFunnels.isLoading = false

      return { isSuccess: false, error: state.retrieveFunnels.error }
    }

    state.retrieveFunnels.isLoading = false
    state.retrieveFunnels.creating = false

    return { isSuccess: state.retrieveFunnels.isSuccess, response }
  },
  /**
   *
   * @param {{name:string, description:string, domainId:string, slug:string, projectSlug:string, type:string, type:string}} payload
   *
   */
  async edit (payload) {
    state.edit.isSuccess = false
    state.edit.isLoading = true
    state.edit.error = undefined

    const response = await IntegrationsApi.edit(payload)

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

    return { isSuccess: state.edit.isSuccess }
  },
  async delete (payload) {
    state.remove.isSuccess = false
    state.remove.isLoading = true
    state.remove.error = undefined

    const response = await IntegrationsApi.delete(payload)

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
  async getWebhooksFilters () {
    state.webhooksFilters.isLoading = true

    const response = await IntegrationsApi.getWebhooksFilters()

    state.webhooksFilters.data = response.data
    state.webhooksFilters.isLoading = false
    state.webhooksFilters.firstLoading = false

    return { response }
  },
  /**
   *
   * @param {integrationId:string, type:string} payload
   *
   */
  async getViewWebhooksFilters (payload) {
    state.viewWebhooksFilters.isLoading = true

    const response = await IntegrationsApi.getViewWebhooksFilters(payload)

    state.viewWebhooksFilters.data = response.data
    state.viewWebhooksFilters.isLoading = false
    state.viewWebhooksFilters.firstLoading = false

    return { response }
  },

  setRefetch: (status = true) => {
    state.refetch = status
  },

  setCreating: (status = true, payload) => {
    state.create.creating = status

    if (payload) {
      state.create.payload.active = payload.active
    }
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

  setCurrent: (current) => {
    state.currentTab = current
  },

  resetList: () => {
    state.listAll.data = undefined
    state.listAll.firstLoading = true
    state.show.data = undefined
    state.show.firstLoading = true
  },
}

export { state as integrationStore }
