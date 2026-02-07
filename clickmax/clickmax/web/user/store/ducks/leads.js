import { LeadsApi } from '@/api'
import { CrmApi } from '@/api/api'
import * as leadsQuery from '@/query'
import { v4 as uuidv4 } from 'uuid'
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
      itens: null
    }
  },
  listKanban: {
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
    data: undefined,
    firstLoading: true,
  },
  edit: {
    isLoading: false,
    isSuccess: false,
    error: undefined,
  },
  create: {
    isLoading: false,
    isSuccess: false,
    error: undefined,
  },
  createKanbanSettings: {
    isLoading: false,
    isSuccess: false,
    error: undefined,
  },
  setTagsOnKanbanSettings: {
    isLoading: false,
    isSuccess: false,
    error: undefined,
  },
  import: {
    isLoading: false,
    isSuccess: false,
    error: undefined,
    response: { validationErrors: [], metrics: null }
  },
  leadsByFilter: {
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
  detailsLeadsList: {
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
  getLeadsByList: {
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
  showLeadActivities: {
    isLoading: false,
    isSuccess: false,
    firstLoading: true,
    error: undefined,
    data: [],
  },
  showUtmMetricsByOwner: {
    isLoading: false,
    isSuccess: false,
    firstLoading: true,
    data: [],
    error: undefined,
  },
  showUtmMetricsByListId: {
    isLoading: false,
    isSuccess: false,
    firstLoading: true,
    data: [],
    error: undefined,
  },
  showMetricsMessageByListId: {
    isLoading: false,
    isSuccess: false,
    firstLoading: true,
    data: [],
    error: undefined,
  },
  showMetricsMessageByLeadId: {
    isLoading: false,
    isSuccess: false,
    firstLoading: true,
    data: [],
    error: undefined,
  },
  showLastOpenedMessagesByListIds: {
    isLoading: false,
    isSuccess: false,
    firstLoading: true,
    data: [],
    error: undefined,
  },
  showMetricsMessagePreviewByListIds: {
    isLoading: false,
    isSuccess: false,
    firstLoading: true,
    data: [],
    error: undefined,
  },
  showMetricsMessagePreviewByLeadIds: {
    isLoading: false,
    isSuccess: false,
    firstLoading: true,
    data: [],
    error: undefined,
  },
  orders: {
    type: 'default',
    order: 'default',
  },
  leadsFilters: {
    isLoading: false,
    data: [],
    firstLoading: true,
  },
  showFirstKanbanSettings: {
    isLoading: false,
    data: [],
    firstLoading: true,
  },
  refetch: false,
})

export const leadsActions = {
  /**
   *
   * @param {{page:string,perPage:string}} payload
   *
   */
  async listAll (payload) {
    state.listAll.isSuccess = false
    state.listAll.isLoading = true

    const response = await leadsQuery.listLeads(payload)

    state.listAll.isSuccess = true
    state.listAll.data = response.data
    state.listAll.meta.pages = response.meta.countPages
    state.listAll.meta.itens = response.meta.countItens

    state.listAll.isLoading = false
    state.listAll.firstLoading = false

    state.refetch = false
  },

  async listKanban (payload) {
    state.listKanban.isSuccess = false
    state.listKanban.isLoading = true

    const response = await leadsQuery.listLeadsWithKanbanGroupedByTags(payload)

    state.listKanban.isSuccess = true

    const newData = response?.data?.map(container => ({
      ...container,
      kanbanId: 'container-' + uuidv4(),
      leads: container.leads.map(lead => ({
        ...lead,
        kanbanId: 'item-' + uuidv4(),
      })),
    }))

    if (payload.page > 1) {
      newData.forEach((tagContainer) => {
        const newTagContainer = state.listKanban.data.find(container => container.tagId === tagContainer.tagId)

        if (newTagContainer) {
          tagContainer.leads.forEach((newLead) => {
            const leadExists = newTagContainer.leads.some(lead => lead.id === newLead.id)

            if (!leadExists) {
              newTagContainer.leads.push(newLead)
            }
          })
        }
      })
    } else {
      state.listKanban.data = newData
    }

    state.listKanban.meta.pages = response?.meta?.countPages

    state.listKanban.isLoading = false
    state.listKanban.firstLoading = false

    state.refetch = false
  },

  async show (payload) {
    state.show.isLoading = true
    state.edit.isSuccess = false

    const response = await leadsQuery.getLeadById(payload)

    state.show.data = response
    state.show.isLoading = false
    state.show.firstLoading = false
  },

  async edit (payload) {
    state.edit.isSuccess = false
    state.edit.isLoading = true
    state.refetch = false
    state.edit.error = undefined

    const response = await leadsQuery.updateLeadManual(payload)

    if (response.error) {
      state.edit.error = response
      state.edit.isLoading = false

      return { isSuccess: false, error: state.edit.error }
    }

    state.edit.isSuccess = true
    state.edit.isLoading = false
    state.refetch = true

    return { isSuccess: state.edit.isSuccess, response: response.data }
  },

  async create (payload) {
    state.create.isSuccess = false
    state.create.isLoading = true
    state.refetch = false
    state.create.error = undefined

    const response = await leadsQuery.createLeadManual(payload)

    if (response.error) {
      state.create.error = response
      state.create.isLoading = false

      return { isSuccess: false, error: state.create.error }
    }

    state.create.isSuccess = true
    state.create.isLoading = false
    state.refetch = true

    return { isSuccess: state.create.isSuccess, response: response.data }
  },

  async import (leadsCsv, tagIds = []) {
    state.import.isSuccess = false
    state.import.isLoading = true
    state.refetch = false
    state.import.error = undefined

    const formData = new FormData()
    formData.append('leadsCsv', leadsCsv)
    for (const id of tagIds) formData.append('tagIds', id)

    try {
      const response = await CrmApi.post('/leads/csv/import', formData)

      const newResponse = await response.json()

      if (response.ok) {
        state.import.isSuccess = true
        state.import.isLoading = false
        state.import.response = newResponse
        state.refetch = true

        return { isSuccess: state.import.isSuccess, response: newResponse }
      }

      state.import.error = newResponse
      state.import.isLoading = false

      return { isSuccess: false, error: state.import.error }
    } catch (error) {
      const responseError = {
        error: true,
        code: 'INTERNAL_ERROR',
        field: ''
      }
      state.import.error = responseError
      state.import.isLoading = false

      return { isSuccess: false, error: state.import.error }
    }
  },

  resetImport () {
    state.import = {
      isLoading: false,
      isSuccess: false,
      error: undefined,
      response: { validationErrors: [], metrics: null }
    }
  },

  async searchLeadsByFilter (payload) {
    state.leadsByFilter.isSuccess = false
    state.leadsByFilter.isLoading = true

    const response = await leadsQuery.listLeads(payload)

    state.leadsByFilter.isSuccess = true
    state.leadsByFilter.data = response.data
    state.leadsByFilter.meta.pages = response.meta.countPages
    state.leadsByFilter.meta.itens = response.meta.countItens

    state.leadsByFilter.isLoading = false
    state.leadsByFilter.firstLoading = false

    state.refetch = false
  },

  async searchDetailsList (payload) {
    state.detailsLeadsList.isSuccess = false
    state.detailsLeadsList.isLoading = true

    const response = await leadsQuery.listLeads(payload)

    state.detailsLeadsList.isSuccess = true
    state.detailsLeadsList.data = response.data
    state.detailsLeadsList.meta.pages = response.meta.countPages
    state.detailsLeadsList.meta.itens = response.meta.countItens

    state.detailsLeadsList.isLoading = false
    state.detailsLeadsList.firstLoading = false

    state.refetch = false
  },

  async getLeadsByList (payload) {
    state.getLeadsByList.isSuccess = false
    state.getLeadsByList.isLoading = true

    const response = await leadsQuery.getLeadsByList(payload)

    state.getLeadsByList.isSuccess = true
    state.getLeadsByList.data = response.data
    state.getLeadsByList.meta.pages = response.meta.countPages
    state.getLeadsByList.meta.itens = response.countItens

    state.getLeadsByList.isLoading = false
    state.getLeadsByList.firstLoading = false

    state.refetch = false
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

  async getLeadsFilters (payload) {
    state.leadsFilters.isLoading = true

    const response = await LeadsApi.getLeadsFilters(payload)

    state.leadsFilters.data = response.data
    state.leadsFilters.isLoading = false
    state.leadsFilters.firstLoading = false

    return { response }
  },

  async getFirstKanbanSettings () {
    state.showFirstKanbanSettings.isLoading = true

    const response = await leadsQuery.getFirstKanbanSettings()

    state.showFirstKanbanSettings.data = response
    state.showFirstKanbanSettings.isLoading = false
    state.showFirstKanbanSettings.firstLoading = false
  },

  async createKanbanSettings (payload) {
    state.createKanbanSettings.isSuccess = false
    state.createKanbanSettings.isLoading = true
    state.refetch = false
    state.createKanbanSettings.error = undefined

    const response = await leadsQuery.createKanbanSettings(payload)

    if (response.error) {
      state.createKanbanSettings.error = response
      state.createKanbanSettings.isLoading = false

      return { isSuccess: false, error: state.createKanbanSettings.error }
    }

    state.createKanbanSettings.isSuccess = true
    state.createKanbanSettings.isLoading = false
    state.refetch = true

    return { isSuccess: state.createKanbanSettings.isSuccess, response: response.data }
  },

  async setTagsOnKanbanSettings (payload) {
    state.setTagsOnKanbanSettings.isSuccess = false
    state.setTagsOnKanbanSettings.isLoading = true
    state.refetch = false
    state.setTagsOnKanbanSettings.error = undefined

    const response = await leadsQuery.setTagsOnKanbanSettings(payload)

    if (response.error) {
      state.setTagsOnKanbanSettings.error = response
      state.setTagsOnKanbanSettings.isLoading = false

      return { isSuccess: false, error: state.setTagsOnKanbanSettings.error }
    }

    state.setTagsOnKanbanSettings.isSuccess = true
    state.setTagsOnKanbanSettings.isLoading = false
    state.refetch = true

    return { isSuccess: state.setTagsOnKanbanSettings.isSuccess, response: response.data }
  },

  async showLeadActivities (payload) {
    state.showLeadActivities.isSuccess = false
    state.showLeadActivities.isLoading = true

    const response = await leadsQuery.listLeadActivitiesByLeadId(payload)

    if (response.error) {
      state.showLeadActivities.error = response
      state.showLeadActivities.isLoading = false

      return { isSuccess: false, error: state.showLeadActivities.error }
    }

    state.showLeadActivities.isSuccess = true
    state.showLeadActivities.data = response

    state.showLeadActivities.isLoading = false
    state.showLeadActivities.firstLoading = false

    state.refetch = false
  },

  async showUtmMetricsByOwner () {
    state.showUtmMetricsByOwner.isSuccess = false
    state.showUtmMetricsByOwner.isLoading = true

    const response = await leadsQuery.getUtmMetricsByOwner()

    state.showUtmMetricsByOwner.isSuccess = true
    state.showUtmMetricsByOwner.data = response
    state.showUtmMetricsByOwner.isLoading = false
    state.showUtmMetricsByOwner.firstLoading = false
  },

  async getUtmMetricsByListId ({ listId }) {
    state.showUtmMetricsByListId.isSuccess = false
    state.showUtmMetricsByListId.isLoading = true

    const response = await leadsQuery.getUtmMetricsByListId({ listId })

    const newResponse = {
      totalLeadsSubmission: response?.totalLeadsSubmission,
      utms: [
        ...(response?.utmSource || []).map(item => ({ ...item, type: 'Source', color: '#3F11F5' })),
        ...(response?.utmMedium || []).map(item => ({ ...item, type: 'Medium', color: '#F78600' })),
        ...(response?.utmCampaign || []).map(item => ({ ...item, type: 'Campaign', color: '#20009E' })),
        ...(response?.utmTerm || []).map(item => ({ ...item, type: 'Term', color: '#27B300' })),
        ...(response?.utmContent || []).map(item => ({ ...item, type: 'Content', color: '#A821D8' })),
      ]
    }

    state.showUtmMetricsByListId.isSuccess = true
    state.showUtmMetricsByListId.data = newResponse
    state.showUtmMetricsByListId.isLoading = false
    state.showUtmMetricsByListId.firstLoading = false
  },

  async showMetricsMessageByListId ({ status, platform, listIds }) {
    state.showMetricsMessageByListId.isSuccess = false
    state.showMetricsMessageByListId.isLoading = true
    state.showMetricsMessageByListId.error = undefined
    state.showMetricsMessageByListId.firstLoading = true

    const response = await leadsQuery.loadMessageMetricsByListIds({ filter: { status, platform }, listIds })

    if (response.error) {
      state.showMetricsMessageByListId.error = response.error
      state.showMetricsMessageByListId.isLoading = false
      state.showMetricsMessageByListId.firstLoading = false

      return { isSuccess: false, error: state.showMetricsMessageByListId.error }
    }

    state.showMetricsMessageByListId.data = response

    state.showMetricsMessageByListId.isSuccess = true
    state.showMetricsMessageByListId.isLoading = false
    state.showMetricsMessageByListId.firstLoading = false

    return { isSuccess: true, response }
  },

  async showMetricsMessageByLeadId ({ status, platform, leadIds }) {
    state.showMetricsMessageByLeadId.isSuccess = false
    state.showMetricsMessageByLeadId.isLoading = true
    state.showMetricsMessageByLeadId.error = undefined
    state.showMetricsMessageByLeadId.firstLoading = true

    const response = await leadsQuery.loadMessageMetrics({ filter: { status, platform }, leadIds })

    if (response.error) {
      state.showMetricsMessageByLeadId.error = response.error
      state.showMetricsMessageByLeadId.isLoading = false
      state.showMetricsMessageByLeadId.firstLoading = false

      return { isSuccess: false, error: state.showMetricsMessageByLeadId.error }
    }

    state.showMetricsMessageByLeadId.isSuccess = true
    state.showMetricsMessageByLeadId.isLoading = false
    state.showMetricsMessageByLeadId.firstLoading = false
    state.showMetricsMessageByLeadId.data = response

    return { isSuccess: true, response }
  },

  async showMetricsMessagePreviewByListIds ({ status, platform, listIds }) {
    state.showMetricsMessagePreviewByListIds.isSuccess = false
    state.showMetricsMessagePreviewByListIds.isLoading = true

    const response = await leadsQuery.loadMessageMetricsPreviewByListIds({ filter: { status, platform }, listIds })

    if (response.error) {
      state.showMetricsMessagePreviewByListIds.error = response.error
      state.showMetricsMessagePreviewByListIds.isLoading = false
      state.showMetricsMessagePreviewByListIds.firstLoading = false

      return { isSuccess: false, error: state.showMetricsMessagePreviewByListIds.error }
    }

    state.showMetricsMessagePreviewByListIds.isSuccess = true
    state.showMetricsMessagePreviewByListIds.data = response
    state.showMetricsMessagePreviewByListIds.isLoading = false
    state.showMetricsMessagePreviewByListIds.firstLoading = false

    return { isSuccess: true, response }
  },

  async showMetricsMessagePreviewByLeadIds ({ status, platform, leadIds }) {
    state.showMetricsMessagePreviewByLeadIds.isSuccess = false
    state.showMetricsMessagePreviewByLeadIds.isLoading = true

    const response = await leadsQuery.loadMessageMetricsPreviewByLeadIds({ filter: { status, platform }, leadIds })

    if (response.error) {
      state.showMetricsMessagePreviewByLeadIds.error = response.error
      state.showMetricsMessagePreviewByLeadIds.isLoading = false
      state.showMetricsMessagePreviewByLeadIds.firstLoading = false

      return { isSuccess: false, error: state.showMetricsMessagePreviewByLeadIds.error }
    }

    state.showMetricsMessagePreviewByLeadIds.isSuccess = true
    state.showMetricsMessagePreviewByLeadIds.data = response
    state.showMetricsMessagePreviewByLeadIds.isLoading = false
    state.showMetricsMessagePreviewByLeadIds.firstLoading = false

    return { isSuccess: true, response }
  },

  async showLastOpenedMessagesByListIds ({ n = '3', platform, listIds }) {
    state.showLastOpenedMessagesByListIds.isSuccess = false
    state.showLastOpenedMessagesByListIds.isLoading = true

    const response = await leadsQuery.loadLastOpenedMessagesByListIds({ n, platform, listIds })

    state.showLastOpenedMessagesByListIds.isSuccess = true
    state.showLastOpenedMessagesByListIds.data = response
    state.showLastOpenedMessagesByListIds.isLoading = false
    state.showLastOpenedMessagesByListIds.firstLoading = false
  },

  async replaceDataKanban (data) {
    state.listKanban.data = data
  },

  resetDetailsLeadsList: () => {
    state.detailsLeadsList.data = []
    state.detailsLeadsList.firstLoading = true
  },

  setRefetch: (status = true) => {
    state.refetch = status
  }
}

export { state as leadsStore }
