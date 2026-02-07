import * as Tags from '@/query'
import { proxy } from 'valtio'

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
  removeTagFromLeads: {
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
    data: [],
    meta: {
      pages: null,
      items: null
    }
  },
  list: {
    isLoading: false,
    isSuccess: false,
    firstLoading: true,
    error: undefined,
    data: [],
    meta: {
      pages: null,
      items: null
    }
  },
  filter: {
    page: 1,
    perPage: 10,
  },
  duplicate: {
    isLoading: false,
    isSuccess: false,
    /**
    * @type {undefined | ErrorData}
    */
    error: undefined,
  },
  applyTag: {
    isLoading: false,
    isSuccess: false,
    error: undefined,
  },
  applyTagsBatch: {
    isLoading: false,
    isSuccess: false,
    error: undefined,
  },
  refetch: false,
})

export const tagsActions = {
  async listAll (payload) {
    state.listAll.isSuccess = false
    state.listAll.isLoading = true

    const response = await Tags.listTags(payload)

    state.listAll.isSuccess = true
    state.listAll.data = response
    state.listAll.meta.items = response.length

    state.listAll.isLoading = false
    state.listAll.firstLoading = false

    state.refetch = false
  },

  async list (payload) {
    state.list.isSuccess = false
    state.list.isLoading = true

    const response = await Tags.listTagsFilter(payload)

    state.list.isSuccess = true
    state.list.data = response.data
    state.list.meta.items = response.meta.countItens
    state.list.meta.pages = response.meta.countPages

    state.list.isLoading = false
    state.list.firstLoading = false

    state.refetch = false
  },

  applyFilter (filter) {
    state.filter = { ...state.filter, ...filter }
    state.refetch = true
  },

  resetFilter () {
    tagsActions.applyFilter({ page: 1, perPage: 10 })
  },

  async show (payload) {
    state.show.isLoading = true
    state.edit.isSuccess = false

    const response = await Tags.getTag(payload)

    state.show.data = response
    state.show.isLoading = false

    return { response }
  },

  async create (payload) {
    state.create.isSuccess = false
    state.create.isLoading = true
    state.create.error = undefined

    const response = await Tags.createTag(payload)

    if (response.error) {
      state.create.error = response
      state.create.isLoading = false
      return { isSuccess: false, response, error: response.error.message }
    }

    state.create.data = response
    state.create.isLoading = false
    state.refetch = true
    state.create.isSuccess = true
    return { isSuccess: state.create.isSuccess, response }
  },

  async edit (payload) {
    state.edit.isSuccess = false
    state.edit.isLoading = true
    state.edit.error = undefined

    const response = await Tags.updateTag(payload)

    if (response.error) {
      state.edit.error = response
      state.edit.isLoading = false

      return { isSuccess: false, error: state.edit.error }
    }
    state.edit.isSuccess = true
    state.refetch = true

    state.edit.isLoading = false
    state.edit.edited = false

    return { isSuccess: state.edit.isSuccess, response: response.data }
  },

  async delete (payload) {
    state.remove.isSuccess = false
    state.remove.isLoading = true
    state.remove.error = undefined

    const response = await Tags.deleteTag(payload)

    if (response.error) {
      state.remove.error = response
      state.remove.isLoading = false

      return { isSuccess: false, error: state.remove.error }
    }

    state.remove.isSuccess = true
    state.refetch = true

    state.remove.isLoading = false
    return { isSuccess: state.remove.isSuccess }
  },

  async removeTagFromLeads ({ tagId, removeTagFromLeadsBody }) {
    state.removeTagFromLeads.isSuccess = false
    state.removeTagFromLeads.isLoading = true
    state.removeTagFromLeads.error = undefined

    const response = await Tags.removeTagFromLeads(tagId, removeTagFromLeadsBody)

    if (response.error) {
      state.removeTagFromLeads.error = response
      state.removeTagFromLeads.isLoading = false

      return { isSuccess: false, error: state.removeTagFromLeads.error }
    }

    state.removeTagFromLeads.isSuccess = true
    state.removeTagFromLeads.isLoading = false
    state.refetch = true

    return { isSuccess: state.removeTagFromLeads.isSuccess, response: response.data }
  },

  async duplicate (payload) {
    state.duplicate.isSuccess = false
    state.duplicate.isLoading = true
    state.duplicate.error = undefined

    const response = await Tags.cloneTag(payload)

    if (response.error) {
      state.duplicate.error = response
      state.duplicate.isLoading = false

      return { isSuccess: false, error: response.duplicate.error }
    }

    state.duplicate.isSuccess = true
    state.refetch = true

    state.duplicate.isLoading = false
    return { isSuccess: state.duplicate.isSuccess }
  },

  async applyTagToLeads ({ leadId, applyTagsToLeadBody }) {
    state.applyTag.isSuccess = false
    state.applyTag.isLoading = true
    state.refetch = false
    state.applyTag.error = undefined

    const response = await Tags.applyTagsToLead(leadId, applyTagsToLeadBody)

    if (response.error) {
      state.applyTag.error = response
      state.applyTag.isLoading = false

      return { isSuccess: false, error: state.applyTag.error }
    }

    state.applyTag.isSuccess = true
    state.applyTag.isLoading = false
    state.refetch = true

    return { isSuccess: state.applyTag.isSuccess, response: response.data }
  },

  async applyMassTagsToLeads (payload) {
    state.applyTagsBatch.isSuccess = false
    state.applyTagsBatch.isLoading = true
    state.refetch = false
    state.applyTagsBatch.error = undefined

    const response = await Tags.batchApplyTagsToLeads(payload)

    if (response.error) {
      state.applyTagsBatch.error = response
      state.applyTagsBatch.isLoading = false

      return { isSuccess: false, error: state.applyTagsBatch.error }
    }

    state.applyTagsBatch.isSuccess = true
    state.applyTagsBatch.isLoading = false
    state.refetch = true

    return { isSuccess: state.applyTagsBatch.isSuccess, response: response.data }
  }

}

export { state as tagsStore }
