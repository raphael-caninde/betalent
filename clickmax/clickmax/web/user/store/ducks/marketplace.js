import * as AffiliatesQuery from '@/query/affiliates'
import { proxy } from 'valtio'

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
  },
  listAllRequests: {
    isLoading: false,
    isSuccess: false,
    firstLoading: true,
    error: undefined,
    data: [],
    meta: {
      pages: null,
      itens: null
    }
  },
  show: {
    isLoading: false,
    isSuccess: false,
    firstLoading: true,
    error: undefined,
    data: [],
  },
  createProjectAffiliation: {
    isLoading: false,
    isSuccess: false,
    firstLoading: true,
    error: undefined,
    data: [],
  },
  updateApprovalStatus: {
    isLoading: false,
    isSuccess: false,
    /**
    * @type {undefined | ErrorData}
    */
    error: undefined,
  },
  refetch: false,
})

export const marketplaceActions = {
  async listAll (payload) {
    state.listAll.isSuccess = false
    state.listAll.isLoading = true
    state.listAll.error = undefined
    state.refetch = false

    const response = await AffiliatesQuery.getMarketplaceProjectCards(payload)

    if (response.error) {
      state.listAll.error = response.error
      state.listAll.isLoading = false
      state.listAll.firstLoading = false
      state.listAll.data = undefined

      return { isSuccess: false, error: state.listAll.error }
    }

    state.listAll.data = response.data
    state.listAll.meta.itens = response.meta?.countItens
    state.listAll.meta.pages = response.meta?.countPages

    state.listAll.isSuccess = true
    state.listAll.isLoading = false
    state.listAll.firstLoading = false
    return { isSuccess: state.listAll.isSuccess, response }
  },
  async listAllRequests () {
    state.listAllRequests.isSuccess = false
    state.listAllRequests.isLoading = true
    state.listAllRequests.error = undefined
    state.refetch = false

    const response = await AffiliatesQuery.getPendingRequests()

    if (response.error) {
      state.listAllRequests.error = response.error
      state.listAllRequests.isLoading = false
      state.listAllRequests.firstLoading = false
      state.listAllRequests.data = undefined
      state.listAllRequests.meta = undefined

      return { isSuccess: false, error: state.listAllRequests.error }
    }

    state.listAllRequests.data = response.data
    state.listAllRequests.meta.pages = response.meta?.countPages
    state.listAllRequests.meta.itens = response.meta?.countItens

    state.listAllRequests.isSuccess = true
    state.listAllRequests.isLoading = false
    state.listAllRequests.firstLoading = false

    return { isSuccess: state.listAllRequests.isSuccess, response }
  },
  async show ({ id }) {
    state.show.isSuccess = false
    state.show.isLoading = true
    state.show.error = undefined
    state.refetch = false

    const response = await AffiliatesQuery.getMarketplaceProject(id)

    if (response.error) {
      state.show.error = response.error
      state.show.isLoading = false
      state.show.firstLoading = false
      state.show.data = undefined

      return { isSuccess: false, error: state.show.error }
    }

    state.show.data = response

    state.show.isSuccess = true
    state.show.isLoading = false
    state.show.firstLoading = false
    return { isSuccess: state.show.isSuccess, response }
  },
  async createProjectAffiliation (payload) {
    state.createProjectAffiliation.isSuccess = false
    state.createProjectAffiliation.isLoading = true
    state.createProjectAffiliation.error = undefined
    state.refetch = false

    const response = await AffiliatesQuery.createProjectAffiliation(payload)

    if (response.error) {
      state.createProjectAffiliation.error = response
      state.createProjectAffiliation.isLoading = false
      state.createProjectAffiliation.firstLoading = false
      state.createProjectAffiliation.data = undefined

      return { isSuccess: false, error: state.createProjectAffiliation.error }
    }

    state.createProjectAffiliation.data = response

    state.createProjectAffiliation.isSuccess = true
    state.createProjectAffiliation.isLoading = false
    state.createProjectAffiliation.firstLoading = false
    return { isSuccess: state.createProjectAffiliation.isSuccess, response }
  },
  async updateApprovalStatus (updateApprovalStatusBody) {
    state.updateApprovalStatus.isSuccess = false
    state.updateApprovalStatus.isLoading = true
    state.updateApprovalStatus.error = undefined
    state.refetch = false

    const response = await AffiliatesQuery.updateApprovalStatus(updateApprovalStatusBody)

    if (response.error) {
      state.updateApprovalStatus.error = response.error
      state.updateApprovalStatus.isLoading = false
      state.updateApprovalStatus.data = undefined

      return { isSuccess: false, error: state.updateApprovalStatus.error }
    }

    state.updateApprovalStatus.isSuccess = true
    state.updateApprovalStatus.isLoading = false
    state.refetch = true

    return { isSuccess: state.updateApprovalStatus.isSuccess, error: state.updateApprovalStatus.error }
  },
}

export { state as marketplaceStore }
