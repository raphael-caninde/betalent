import { ProjectsApi } from '@/api'
import * as AffiliatesQuery from '@/query/affiliates'
import { proxy } from 'valtio'

/**
 *
 * @typedef {Object} ErrorData
 * @property {string} field
 * @property {string} code
 */

const state = proxy({
  id: null,
  projectId: '',
  description: '',
  about: '',
  fetchConfig: {
    isLoading: false,
    firstLoading: true
  },
  saveConfig: {
    isLoading: false,
    isSuccess: false,
    firstLoading: true,
    error: undefined,
  },
  config: {
    offers: [],
    pages: [],
    funnels: [],
    flows: [],
    cloakers: [],
    assets: [],
  },
  getForSelection: {
    funnels: {
      isLoading: false,
      isSuccess: false,
      firstLoading: true,
      error: undefined,
      data: [],
    },
    pages: {
      isLoading: false,
      isSuccess: false,
      firstLoading: true,
      error: undefined,
      data: [],
    },
    cloakers: {
      isLoading: false,
      isSuccess: false,
      firstLoading: true,
      error: undefined,
      pageIds: [],
      data: [],
    },
    flows: {
      isLoading: false,
      isSuccess: false,
      firstLoading: true,
      error: undefined,
      data: [],
    },
    assets: {
      isLoading: false,
      isSuccess: false,
      firstLoading: true,
      error: undefined,
      data: [],
    },
  },
  isActive: true,
  isSaved: true,
  receiveEmailNotifications: false,
  isEditableProject: false,
  isOnMarketplace: false,
  isLoading: false,
  aproveeAfifiliates: false,
  isSuccess: false,
  accessBuyerDatas: false,
  sellStructre: false,
  thumbnail: '',
  emailSuport: '',
  rulesComission: 'query_params_only',
  haveAffiliatesSettings: false,
  updateAffiliatedConfigs: {
    isLoading: false,
    isSuccess: false,
    /**
     * @type {undefined | ErrorData}
     */
    error: undefined,
  },
  handleConfigActivation: {
    isLoading: false,
    isSuccess: false,
    /**
    * @type {undefined | ErrorData}
    */
    error: undefined,
  },
  uploadConfigThumbnail: {
    isLoading: false,
    isSuccess: false,
    firstLoading: true,
    error: undefined,
    data: null
  },
  refetch: false,
})

const markAsUnsaved = () => {
  state.isSaved = false
}

export const affiliatesConfigsActions = {
  async fetchConfig (projectId) {
    state.isLoading = true
    state.fetchConfig.isLoading = true

    const data = await AffiliatesQuery.getConfig(projectId)

    if (!data.error) {
      state.projectId = data.projectId
      state.description = data.description
      state.about = data.about
      state.config = data.config
      if (
        data?.config?.offers?.length !== 0 ||
        data?.config?.pages?.length !== 0 ||
        data?.config?.funnels?.length !== 0 ||
        data?.config?.flows?.length !== 0 ||
        data?.config?.assets?.length !== 0 ||
        data?.config?.cloakers?.length !== 0
      ) {
        state.sellStructre = true
      }
      state.id = data.id
      state.isActive = data.isActive
      state.isEditableProject = data.isEditableProject
      state.isOnMarketplace = data.isOnMarketplace
      state.rulesComission = data.commissioningRule
      state.isSuccess = true
      state.haveAffiliatesSettings = data.isActive
      state.receiveEmailNotifications = data.isNotificationAllowed
      state.aproveeAfifiliates = data.isManualApproval
      state.accessBuyerDatas = data.isBuyerDataAllowed
      state.emailSuport = data.supportEmail
      state.thumbnail = data.thumbnail
      state.fetchConfig.firstLoading = false
      state.fetchConfig.isLoading = false
    } else {
      state.projectId = ''
      state.description = ''
      state.about = ''
      state.config = {
        offers: [],
        pages: [],
        funnels: [],
        flows: [],
        assets: [],
        cloakers: [],
      }
      state.id = null
      state.isActive = true
      state.isEditableProject = false
      state.isOnMarketplace = false
      state.rulesComission = 'query_params_only'
      state.isSuccess = false
      state.haveAffiliatesSettings = false
      state.receiveEmailNotifications = false
      state.aproveeAfifiliates = false
      state.accessBuyerDatas = false
      state.emailSuport = ''
      state.thumbnail = ''
    }

    state.isLoading = false
    state.fetchConfig.firstLoading = false
    state.fetchConfig.isLoading = false
  },

  async saveConfig (projectId) {
    state.isLoading = true
    state.saveConfig.isSuccess = false
    state.saveConfig.isLoading = true
    state.saveConfig.error = undefined

    const payload = {
      projectId,
      description: state.description,
      about: state.about,
      config: state.config,
      isActive: state.haveAffiliatesSettings,
      isNotificationAllowed: state.receiveEmailNotifications,
      isEditableProject: state.isEditableProject,
      isOnMarketplace: state.isOnMarketplace,
      isManualApproval: state.aproveeAfifiliates,
      isBuyerDataAllowed: state.accessBuyerDatas,
      supportEmail: state.emailSuport,
      commissioningRule: state.rulesComission,
      mainOffer:
        state?.config?.offers && state?.config?.offers?.length > 0
          ? state.config.offers[0].offerId
          : '',
    }

    const response = await AffiliatesQuery.createOrUpdateConfig(payload)

    if (response.error || !response.data) {
      state.updateAffiliatedConfigs.error = response.error
      state.updateAffiliatedConfigs.isLoading = false
      state.isLoading = false
      return { isSuccess: false, error: state.updateAffiliatedConfigs.error }
    }

    state.updateAffiliatedConfigs.isSuccess = true
    state.refetch = true
    state.updateAffiliatedConfigs.isLoading = false

    state.isSaved = true
    state.isLoading = false
    return { isSuccess: state.updateAffiliatedConfigs.isSuccess }
  },

  async getPagesForSelection (id) {
    state.getForSelection.pages.isSuccess = false
    state.getForSelection.pages.isLoading = true
    state.getForSelection.pages.error = undefined
    state.refetch = false

    const response = await AffiliatesQuery.getPagesForSelection(id)

    if (response.error) {
      state.getForSelection.pages.error = response.error
      state.getForSelection.pages.isLoading = false
      state.getForSelection.pages.firstLoading = false
      state.getForSelection.pages.data = undefined

      return { isSuccess: false, error: state.getForSelection.pages.error }
    }

    state.getForSelection.pages.data = response.pages
    state.getForSelection.pages.isSuccess = true
    state.getForSelection.pages.isLoading = false
    state.getForSelection.pages.firstLoading = false
    return { isSuccess: state.getForSelection.pages.isSuccess, response }
  },
  async getFunnelsForSelection (id) {
    state.getForSelection.funnels.isSuccess = false
    state.getForSelection.funnels.isLoading = true
    state.getForSelection.funnels.error = undefined
    state.refetch = false

    const response = await AffiliatesQuery.getFunnelsForSelection(id)

    if (response.error) {
      state.getForSelection.funnels.error = response.error
      state.getForSelection.funnels.isLoading = false
      state.getForSelection.funnels.firstLoading = false
      state.getForSelection.funnels.data = undefined

      return { isSuccess: false, error: state.getForSelection.funnels.error }
    }

    state.getForSelection.funnels.data = response.funnels
    state.getForSelection.funnels.isSuccess = true
    state.getForSelection.funnels.isLoading = false
    state.getForSelection.funnels.firstLoading = false
    return { isSuccess: state.getForSelection.funnels.isSuccess, response }
  },
  async getCloakersForSelection (id, pageIds) {
    state.getForSelection.cloakers.isSuccess = false
    state.getForSelection.cloakers.isLoading = true
    state.getForSelection.cloakers.error = undefined
    state.refetch = false

    const response = await AffiliatesQuery.getCloakersForSelection(id, pageIds)

    if (response.error) {
      state.getForSelection.cloakers.error = response.error
      state.getForSelection.cloakers.isLoading = false
      state.getForSelection.cloakers.firstLoading = false
      state.getForSelection.cloakers.data = undefined

      return { isSuccess: false, error: state.getForSelection.cloakers.error }
    }

    state.getForSelection.cloakers.data = response.cloakers
    state.getForSelection.cloakers.isSuccess = true
    state.getForSelection.cloakers.isLoading = false
    state.getForSelection.cloakers.firstLoading = false
    return { isSuccess: state.getForSelection.cloakers.isSuccess, response }
  },
  async getFlowsForSelection (id) {
    state.getForSelection.flows.isSuccess = false
    state.getForSelection.flows.isLoading = true
    state.getForSelection.flows.error = undefined
    state.refetch = false

    const response = await AffiliatesQuery.getFlowsForSelection(id)

    if (response.error) {
      state.getForSelection.flows.error = response.error
      state.getForSelection.flows.isLoading = false
      state.getForSelection.flows.firstLoading = false
      state.getForSelection.flows.data = undefined

      return { isSuccess: false, error: state.getForSelection.flows.error }
    }

    state.getForSelection.flows.data = response.flows
    state.getForSelection.flows.isSuccess = true
    state.getForSelection.flows.isLoading = false
    state.getForSelection.flows.firstLoading = false
    return { isSuccess: state.getForSelection.flows.isSuccess, response }
  },
  async getAssetsForSelection (id) {
    state.getForSelection.assets.isSuccess = false
    state.getForSelection.assets.isLoading = true
    state.getForSelection.assets.error = undefined
    state.refetch = false

    const response = await AffiliatesQuery.getAssetsForSelection(id)

    if (response.error) {
      state.getForSelection.assets.error = response.error
      state.getForSelection.assets.isLoading = false
      state.getForSelection.assets.firstLoading = false
      state.getForSelection.assets.data = undefined

      return { isSuccess: false, error: state.getForSelection.assets.error }
    }

    state.getForSelection.assets.data = response.assets
    state.getForSelection.assets.isSuccess = true
    state.getForSelection.assets.isLoading = false
    state.getForSelection.assets.firstLoading = false
    return { isSuccess: state.getForSelection.assets.isSuccess, response }
  },
  async uploadConfigThumbnail (configId, file) {
    state.uploadConfigThumbnail.isSuccess = false
    state.uploadConfigThumbnail.isLoading = true
    state.uploadConfigThumbnail.error = undefined
    state.refetch = false

    const responseSignedUrl = await AffiliatesQuery.uploadConfigThumbnail(configId, { mimetype: file.type })

    const response = await ProjectsApi.uploadImage(responseSignedUrl.signedUrl, file)

    if (response.error) {
      state.uploadConfigThumbnail.error = response.error
      state.uploadConfigThumbnail.isLoading = false
      state.uploadConfigThumbnail.firstLoading = false
      state.uploadConfigThumbnail.data = undefined

      return { isSuccess: false, error: state.uploadConfigThumbnail.error }
    }

    await AffiliatesQuery.saveThumbnailUrl(configId, { finalUrl: responseSignedUrl.finalUrl })

    state.uploadConfigThumbnail.data = response
    state.uploadConfigThumbnail.isSuccess = true
    state.uploadConfigThumbnail.isLoading = false
    state.uploadConfigThumbnail.firstLoading = false
    state.refetch = true

    return { isSuccess: state.uploadConfigThumbnail.isSuccess, response }
  },
  setPageIds (pageIds) {
    state.getForSelection.cloakers.pageIds = pageIds
  },
  async updateCommissionValue (offerId, newCommissionValue) {
    const offerIndex = state.config.offers.findIndex(
      offer => offer.id === offerId || offer.offerId === offerId
    )
    state.config.offers[offerIndex].commission = newCommissionValue
    markAsUnsaved()
  },

  setSellStructre (sellStructre) {
    if (!sellStructre) {
      state.config.offers = []
      state.config.pages = []
      state.config.funnels = []
      state.config.flows = []
      state.config.cloakers = []
      state.config.assets = []
    }
    state.sellStructre = sellStructre
    markAsUnsaved()
  },

  setHaveAffiliatesSettings (haveAffiliatesSettings) {
    state.haveAffiliatesSettings = haveAffiliatesSettings
  },

  setAproveeAfifiliates (aproveeAfifiliates) {
    state.aproveeAfifiliates = aproveeAfifiliates
    markAsUnsaved()
  },

  setReceiveEmailNotifications (receiveEmailNotifications) {
    state.receiveEmailNotifications = receiveEmailNotifications
    markAsUnsaved()
  },

  setAccessBuyerDatas (accessBuyerDatas) {
    state.accessBuyerDatas = accessBuyerDatas
    markAsUnsaved()
  },

  setEmailSuport (emailSuport) {
    state.emailSuport = emailSuport
    markAsUnsaved()
  },

  setRulesComission (rulesComission) {
    state.rulesComission = rulesComission
    markAsUnsaved()
  },

  setAbout (about) {
    state.about = about
    markAsUnsaved()
  },

  setDescription (description) {
    state.description = description
    markAsUnsaved()
  },

  setOffers (offers) {
    state.config.offers = offers
  },

  setPages (pages) {
    state.config.pages = pages
    markAsUnsaved()
  },

  setFunnels (funnels) {
    state.config.funnels = funnels
    markAsUnsaved()
  },

  setFlows (flows) {
    state.config.flows = flows
    markAsUnsaved()
  },

  setAssets (assets) {
    state.config.assets = assets
    markAsUnsaved()
  },

  setCloakers (cloakers) {
    state.config.cloakers = cloakers
    markAsUnsaved()
  },

  removePage (pageId) {
    state.config.pages = state.config.pages.filter(
      page => page.id !== pageId
    )
    markAsUnsaved()
  },

  removeFunnel (funnelId) {
    state.config.funnels = state.config.funnels.filter(
      funnel => funnel.id !== funnelId
    )
    markAsUnsaved()
  },

  removeFlow (flowId) {
    state.config.flows = state.config.flows.filter(
      flow => flow.id !== flowId
    )
    markAsUnsaved()
  },

  removeCloaker (cloakerId) {
    state.config.cloakers = state.config.cloakers.filter(
      cloaker => cloaker.id !== cloakerId
    )
    markAsUnsaved()
  },

  toggleActiveStatus () {
    state.isActive = !state.isActive
    markAsUnsaved()
  },

  toggleEditableProjectStatus () {
    state.isEditableProject = !state.isEditableProject
    markAsUnsaved()
  },

  toggleMarketplaceStatus () {
    state.isOnMarketplace = !state.isOnMarketplace
    markAsUnsaved()
  },

  async handleConfigActivation (payload) {
    state.handleConfigActivation.isSuccess = false
    state.handleConfigActivation.isLoading = true
    state.handleConfigActivation.error = undefined
    state.refetch = false

    const response = await AffiliatesQuery.handleConfigActivation(payload)

    if (response.error) {
      state.handleConfigActivation.error = response
      state.handleConfigActivation.isLoading = false

      return { isSuccess: false, error: state.handleConfigActivation.error }
    }

    state.handleConfigActivation.isSuccess = true
    state.handleConfigActivation.isLoading = false
    state.refetch = true

    return { isSuccess: state.handleConfigActivation.isSuccess, response: response.data }
  },
}

export { state as affiliatesConfigsStore }
