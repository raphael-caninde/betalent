import * as AffiliatesQuery from '@/query/affiliates'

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
  },
  getProjectAffiliations: {
    isLoading: false,
    isSuccess: false,
    firstLoading: true,
    error: undefined,
    data: [],
    meta: {
      pages: null,
      itens: null
    },
  },
  duplicateConfig: {
    isLoading: false,
    isSuccess: false,
    firstLoading: true,
    error: undefined,
    data: [],
  },
  createOrUpdateConfig: {
    isLoading: false,
    isSuccess: false,
    firstLoading: true,
    error: undefined,
    data: [],
  },
  getAffiliateSalesHistory: {
    isLoading: false,
    isSuccess: false,
    firstLoading: true,
    error: undefined,
    data: [],
  },
  getConfig: {
    isLoading: false,
    isSuccess: false,
    firstLoading: true,
    error: undefined,
    data: [],
  },
  getOwnerProjects: {
    isLoading: false,
    isSuccess: false,
    firstLoading: true,
    error: undefined,
    data: [],
  },
  getAffiliatedProjects: {
    isLoading: false,
    isSuccess: false,
    firstLoading: true,
    error: undefined,
    data: [],
  },
  showClickmaxHash: {
    isLoading: false,
    isSuccess: false,
    firstLoading: true,
    error: undefined,
    data: [],
  },
  showActiveOffers: {
    isLoading: false,
    isSuccess: false,
    firstLoading: true,
    error: undefined,
    data: [],
  },
  showAffiliatedProducts: {
    isLoading: false,
    isSuccess: false,
    firstLoading: true,
    error: undefined,
    data: [],
  },
  showAffiliationOffer: {
    isLoading: false,
    isSuccess: false,
    firstLoading: true,
    error: undefined,
    data: [],
  },
  showImportedProjectInfo: {
    isLoading: false,
    isSuccess: false,
    firstLoading: true,
    error: undefined,
    data: [],
  },
  showRanking: {
    isLoading: false,
    isSuccess: false,
    firstLoading: true,
    error: undefined,
    data: {
      ranking: []
    },
  },
  create: {
    isLoading: false,
    isSuccess: false,
    data: undefined,
    creating: false,
    /**
    * @type {undefined | ErrorData}
    */
    error: undefined
  },
  register: {
    isLoading: false,
    isSuccess: false,
    /**
    * @type {undefined | ErrorData}
    */
    error: undefined
  },
  updateCommission: {
    isLoading: false,
    isSuccess: false,
    /**
    * @type {undefined | ErrorData}
    */
    error: undefined,
  },
  updateAffiliationOffer: {
    isLoading: false,
    isSuccess: false,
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
  refetch: false,
})

export const affiliatesActions = {
  async listAll () {
    state.listAll.isSuccess = false
    state.listAll.isLoading = true
    state.listAll.error = undefined
    state.refetch = false

    const response = await AffiliatesQuery.getAffiliations()

    if (response.error) {
      state.listAll.error = response.error
      state.listAll.isLoading = false
      state.listAll.firstLoading = false
      state.listAll.data = undefined

      return { isSuccess: false, error: state.listAll.error }
    }

    state.listAll.data = response
    state.listAll.isSuccess = true
    state.listAll.isLoading = false
    state.listAll.firstLoading = false
    return { isSuccess: state.listAll.isSuccess, response }
  },
  async getProjectAffiliations (getProjectAffiliationsBody, params) {
    state.getProjectAffiliations.isSuccess = false
    state.getProjectAffiliations.isLoading = true
    state.getProjectAffiliations.error = undefined
    state.refetch = false

    const response = await AffiliatesQuery.getProjectAffiliations(getProjectAffiliationsBody, params)

    if (response.error) {
      state.getProjectAffiliations.error = response.error
      state.getProjectAffiliations.isLoading = false
      state.getProjectAffiliations.firstLoading = false
      state.getProjectAffiliations.data = undefined

      return { isSuccess: false, error: state.getProjectAffiliations.error }
    }

    state.getProjectAffiliations.data = response
    state.getProjectAffiliations.meta.pages = response.projectAffiliations.meta?.countPages
    state.getProjectAffiliations.meta.itens = response.projectAffiliations.meta?.countItens
    state.getProjectAffiliations.isSuccess = true
    state.getProjectAffiliations.isLoading = false
    state.getProjectAffiliations.firstLoading = false
    return { isSuccess: state.getProjectAffiliations.isSuccess, response }
  },
  async getConfig ({ id }) {
    state.getConfig.isSuccess = false
    state.getConfig.isLoading = true
    state.getConfig.error = undefined
    state.refetch = false

    const response = await AffiliatesQuery.getConfig(id)

    if (response.error) {
      state.getConfig.error = response.error
      state.getConfig.isLoading = false
      state.getConfig.firstLoading = false
      state.getConfig.data = undefined

      return { isSuccess: false, error: state.getConfig.error }
    }

    state.getConfig.data = response
    state.getConfig.isSuccess = true
    state.getConfig.isLoading = false
    state.getConfig.firstLoading = false
    return { isSuccess: state.getConfig.isSuccess, response }
  },
  async getOwnerProjects () {
    state.getOwnerProjects.isSuccess = false
    state.getOwnerProjects.isLoading = true
    state.getOwnerProjects.error = undefined
    state.refetch = false

    const response = await AffiliatesQuery.getOwnerProjects()

    if (response.error) {
      state.getOwnerProjects.error = response.error
      state.getOwnerProjects.isLoading = false
      state.getOwnerProjects.firstLoading = false
      state.getOwnerProjects.data = undefined

      return { isSuccess: false, error: state.getOwnerProjects.error }
    }

    state.getOwnerProjects.data = response
    state.getOwnerProjects.isSuccess = true
    state.getOwnerProjects.isLoading = false
    state.getOwnerProjects.firstLoading = false
    return { isSuccess: state.getOwnerProjects.isSuccess, response }
  },
  async getAffiliatedProjects () {
    state.getAffiliatedProjects.isSuccess = false
    state.getAffiliatedProjects.isLoading = true
    state.getAffiliatedProjects.error = undefined
    state.refetch = false

    const response = await AffiliatesQuery.getAffiliatedProjects()

    if (response.error) {
      state.getAffiliatedProjects.error = response.error
      state.getAffiliatedProjects.isLoading = false
      state.getAffiliatedProjects.firstLoading = false
      state.getAffiliatedProjects.data = undefined

      return { isSuccess: false, error: state.getAffiliatedProjects.error }
    }

    state.getAffiliatedProjects.data = response
    state.getAffiliatedProjects.isSuccess = true
    state.getAffiliatedProjects.isLoading = false
    state.getAffiliatedProjects.firstLoading = false
    return { isSuccess: state.getAffiliatedProjects.isSuccess, response }
  },
  async showActiveOffers () {
    state.showActiveOffers.isSuccess = false
    state.showActiveOffers.isLoading = true
    state.showActiveOffers.error = undefined
    state.refetch = false

    const response = await AffiliatesQuery.getActiveOffers()

    if (response.error) {
      state.showActiveOffers.error = response.error
      state.showActiveOffers.isLoading = false
      state.showActiveOffers.firstLoading = false
      state.showActiveOffers.data = undefined

      return { isSuccess: false, error: state.showActiveOffers.error }
    }

    state.showActiveOffers.data = response
    state.showActiveOffers.isSuccess = true
    state.showActiveOffers.isLoading = false
    state.showActiveOffers.firstLoading = false
    return { isSuccess: state.showActiveOffers.isSuccess, response }
  },
  async showAffiliatedProducts () {
    state.showAffiliatedProducts.isSuccess = false
    state.showAffiliatedProducts.isLoading = true
    state.showAffiliatedProducts.error = undefined
    state.refetch = false

    const response = await AffiliatesQuery.getAffiliatedProducts()

    if (response.error) {
      state.showAffiliatedProducts.error = response.error
      state.showAffiliatedProducts.isLoading = false
      state.showAffiliatedProducts.firstLoading = false
      state.showAffiliatedProducts.data = undefined

      return { isSuccess: false, error: state.showAffiliatedProducts.error }
    }

    state.showAffiliatedProducts.data = response
    state.showAffiliatedProducts.isSuccess = true
    state.showAffiliatedProducts.isLoading = false
    state.showAffiliatedProducts.firstLoading = false
    return { isSuccess: state.showAffiliatedProducts.isSuccess, response }
  },
  async showAffiliationOffer ({ id }) {
    state.showAffiliationOffer.isSuccess = false
    state.showAffiliationOffer.isLoading = true
    state.showAffiliationOffer.error = undefined
    state.refetch = false

    const response = await AffiliatesQuery.getAffiliationOffer(id)

    if (response.error) {
      state.showAffiliationOffer.error = response.error
      state.showAffiliationOffer.isLoading = false
      state.showAffiliationOffer.firstLoading = false
      state.showAffiliationOffer.data = undefined

      return { isSuccess: false, error: state.showAffiliationOffer.error }
    }

    state.showAffiliationOffer.data = response
    state.showAffiliationOffer.isSuccess = true
    state.showAffiliationOffer.isLoading = false
    state.showAffiliationOffer.firstLoading = false
    return { isSuccess: state.showAffiliationOffer.isSuccess, response }
  },
  async showImportedProjectInfo ({ id }) {
    state.showImportedProjectInfo.isSuccess = false
    state.showImportedProjectInfo.isLoading = true
    state.showImportedProjectInfo.error = undefined
    state.refetch = false

    const response = await AffiliatesQuery.getImportedProjectInfo(id)

    if (response.error) {
      state.showImportedProjectInfo.error = response.error
      state.showImportedProjectInfo.isLoading = false
      state.showImportedProjectInfo.firstLoading = false
      state.showImportedProjectInfo.data = undefined

      return { isSuccess: false, error: state.showImportedProjectInfo.error }
    }

    state.showImportedProjectInfo.data = response
    state.showImportedProjectInfo.isSuccess = true
    state.showImportedProjectInfo.isLoading = false
    state.showImportedProjectInfo.firstLoading = false
    return { isSuccess: state.showImportedProjectInfo.isSuccess, response }
  },
  async getRanking () {
    state.showRanking.isSuccess = false
    state.showRanking.isLoading = true
    state.showRanking.error = undefined
    state.refetch = false

    const response = await AffiliatesQuery.getRanking()

    if (response.error) {
      state.showRanking.error = response.error
      state.showRanking.isLoading = false
      state.showRanking.firstLoading = false
      state.showRanking.data = undefined

      return { isSuccess: false, error: state.showRanking.error }
    }

    state.showRanking.data = response
    state.showRanking.isSuccess = true
    state.showRanking.isLoading = false
    state.showRanking.firstLoading = false
    return { isSuccess: state.showRanking.isSuccess, response }
  },
  async create (payload) {
    state.create.isSuccess = false
    state.create.isLoading = true
    state.create.error = undefined

    const response = await AffiliatesQuery.createAffiliations(payload)

    if (response.error) {
      state.create.error = response.error
      state.create.isLoading = false
      state.create.data = undefined

      return { isSuccess: false, error: state.create.error }
    }

    state.create.data = response
    state.create.isSuccess = true
    state.create.isLoading = false
    return { isSuccess: state.create.isSuccess, response }
  },
  async updateCommission (payload) {
    state.updateCommission.isSuccess = false
    state.updateCommission.isLoading = true
    state.updateCommission.error = undefined
    state.refetch = false

    const response = await AffiliatesQuery.multipleUpdateCommission(payload)

    if (response.error) {
      state.updateCommission.error = response
      state.updateCommission.isLoading = false

      return { isSuccess: false, error: state.updateCommission.error }
    }

    state.updateCommission.isSuccess = true
    state.updateCommission.isLoading = false
    state.refetch = true

    return { isSuccess: state.updateCommission.isSuccess }
  },
  async updateAffiliationOffer ({ id, updateAffiliationOfferBody }) {
    state.updateAffiliationOffer.isSuccess = false
    state.updateAffiliationOffer.isLoading = true
    state.updateAffiliationOffer.error = undefined

    const response = await AffiliatesQuery.updateAffiliationOffer(id, updateAffiliationOfferBody)

    if (response.error) {
      state.updateAffiliationOffer.error = response
      state.updateAffiliationOffer.isLoading = false

      return { isSuccess: false, error: state.updateAffiliationOffer.error }
    }

    state.updateAffiliationOffer.isSuccess = true
    state.refetch = true
    state.updateAffiliationOffer.isLoading = false

    return { isSuccess: state.updateAffiliationOffer.isSuccess }
  },
  async delete (payload) {
    state.remove.isSuccess = false
    state.remove.isLoading = true
    state.remove.error = undefined

    const response = await AffiliatesQuery.deleteAffiliation(payload)

    if (response.error) {
      state.remove.error = response
      state.remove.isLoading = false

      return { isSuccess: false, error: state.remove.error }
    }

    if (response) {
      state.remove.isSuccess = true
      state.refetch = true
    }

    state.remove.isLoading = false
    return { isSuccess: state.remove.isSuccess }
  },
  async showClickmaxHash () {
    state.showClickmaxHash.isSuccess = false
    state.showClickmaxHash.isLoading = true
    state.showClickmaxHash.error = undefined
    state.refetch = false

    const response = await AffiliatesQuery.getClickmaxHash()

    if (response.error) {
      state.showClickmaxHash.error = response.error
      state.showClickmaxHash.isLoading = false
      state.showClickmaxHash.firstLoading = false
      state.showClickmaxHash.data = undefined

      return { isSuccess: false, error: state.showClickmaxHash.error }
    }

    state.showClickmaxHash.data = response
    state.showClickmaxHash.isSuccess = true
    state.showClickmaxHash.isLoading = false
    state.showClickmaxHash.firstLoading = false
    return { isSuccess: state.showClickmaxHash.isSuccess, response }
  },
  async register ({ registerAffiliationBody }) {
    state.register.isSuccess = false
    state.register.isLoading = true
    state.register.error = undefined

    const response = await AffiliatesQuery.registerAffiliation(registerAffiliationBody)

    if (response.error) {
      state.register.error = response.error
      state.register.isLoading = false
      state.register.data = undefined

      return { isSuccess: false, error: state.register.error }
    }

    state.register.isSuccess = true
    state.register.isLoading = false
    return { isSuccess: state.register.isSuccess }
  },
  async getAffiliateSalesHistory ({ id, affiliateId }) {
    state.getAffiliateSalesHistory.isSuccess = false
    state.getAffiliateSalesHistory.isLoading = true
    state.getAffiliateSalesHistory.error = undefined
    state.refetch = false

    const response = await AffiliatesQuery.getAffiliateSalesHistory(id, affiliateId)

    if (response.error) {
      state.getAffiliateSalesHistory.error = response.error
      state.getAffiliateSalesHistory.isLoading = false
      state.getAffiliateSalesHistory.firstLoading = false
      state.getAffiliateSalesHistory.data = undefined

      return { isSuccess: false, error: state.getAffiliateSalesHistory.error }
    }

    state.getAffiliateSalesHistory.data = response
    state.getAffiliateSalesHistory.isSuccess = true
    state.getAffiliateSalesHistory.isLoading = false
    state.getAffiliateSalesHistory.firstLoading = false
    return { isSuccess: state.getAffiliateSalesHistory.isSuccess, response }
  },
  async createOrUpdateConfig (payload) {
    state.createOrUpdateConfig.isSuccess = false
    state.createOrUpdateConfig.isLoading = true
    state.createOrUpdateConfig.error = undefined
    state.refetch = false

    const response = await AffiliatesQuery.createOrUpdateConfig(payload)

    if (response.error) {
      state.createOrUpdateConfig.error = response.error
      state.createOrUpdateConfig.isLoading = false
      state.createOrUpdateConfig.firstLoading = false
      state.createOrUpdateConfig.data = undefined

      return { isSuccess: false, error: state.createOrUpdateConfig.error }
    }

    state.createOrUpdateConfig.data = response
    state.createOrUpdateConfig.isSuccess = true
    state.createOrUpdateConfig.isLoading = false
    state.createOrUpdateConfig.firstLoading = false
    state.refetch = true

    return { isSuccess: state.createOrUpdateConfig.isSuccess, response }
  },

  async duplicateConfig (payload) {
    state.duplicateConfig.isSuccess = false
    state.duplicateConfig.isLoading = true
    state.refetch = false
    state.duplicateConfig.error = undefined

    const response = await AffiliatesQuery.duplicateByConfig(payload)

    if (response.error) {
      state.duplicateConfig.error = response
      state.duplicateConfig.isLoading = false

      return { isSuccess: false, error: state.duplicateConfig.error }
    }

    state.duplicateConfig.isSuccess = true
    state.duplicateConfig.isLoading = false
    state.refetch = true

    return { isSuccess: state.duplicateConfig.isSuccess, response: response.data }
  },

  setRefetch () {
    state.refetch = true
  },
}

export { state as affiliatesStore }
