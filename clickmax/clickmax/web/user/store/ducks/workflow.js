import * as WorkflowQuery from '@/query/workflow'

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
      itens: null
    }
  },
  show: {
    isLoading: false,
    isSuccess: false,
    error: undefined,
    data: undefined,
    collections: [],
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
  update: {
    isLoading: false,
    isSuccess: false,
    data: undefined,
    creating: false,
    /**
    * @type {undefined | ErrorData}
    */
    error: undefined
  },
  edit: {
    isLoading: false,
    isSuccess: false,
    data: undefined,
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
  duplicate: {
    isLoading: false,
    isSuccess: false,
    /**
    * @type {undefined | ErrorData}
    */
    error: undefined,
  },
  archive: {
    isLoading: false,
    isSuccess: false,
    /**
    * @type {undefined | ErrorData}
    */
    error: undefined,
  },
  pause: {
    isLoading: false,
    isSuccess: false,
    /**
    * @type {undefined | ErrorData}
    */
    error: undefined,
  },
  refetch: true,
})

export const workflowActions = {
  async show (payload) {
    state.show.isSuccess = false
    state.show.isLoading = true
    state.show.error = undefined

    const response = await WorkflowQuery.getFlowById(payload)
    const responseCollection = await WorkflowQuery.getCollectedFlowIds(payload, { flowId: payload })

    if (response.error) {
      state.show.error = response
      state.show.isLoading = false
      state.show.data = undefined

      return { isSuccess: false, error: state.show.error }
    }

    state.show.collections = responseCollection
    state.show.data = response
    state.show.isSuccess = true
    state.show.isLoading = false

    return { isSuccess: state.show.isSuccess, response }
  },

  async listAll (payload) {
    state.listAll.isSuccess = false
    state.listAll.isLoading = true
    state.listAll.error = undefined
    state.refetch = false

    const response = await WorkflowQuery.listFlows(payload)

    if (response.error) {
      state.listAll.error = response.error
      state.listAll.isLoading = false
      state.listAll.firstLoading = false
      state.listAll.data = []

      return { isSuccess: false, error: state.listAll.error }
    }

    state.listAll.data = response.data
    state.listAll.meta.pages = response.meta.countPages
    state.listAll.meta.itens = response.countItens
    state.listAll.isSuccess = true
    state.listAll.isLoading = false
    state.listAll.firstLoading = false
    return { isSuccess: state.listAll.isSuccess, response }
  },
  async create (payload) {
    state.create.isSuccess = false
    state.create.isLoading = true
    state.create.error = undefined

    const response = await WorkflowQuery.createFlow(payload)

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
  async update (payload) {
    state.update.isSuccess = false
    state.update.isLoading = true
    state.update.error = undefined

    const response = await WorkflowQuery.editFlowFields(payload.id, payload.data)

    if (response.error) {
      state.update.error = response.error
      state.update.isLoading = false
      state.update.data = undefined

      return { isSuccess: false, error: state.update.error }
    }

    state.update.data = response
    state.update.isSuccess = true
    state.update.isLoading = false
    return { isSuccess: state.update.isSuccess, response }
  },
  async delete (payload) {
    state.remove.isSuccess = false
    state.remove.isLoading = true
    state.remove.error = undefined

    const response = await WorkflowQuery.deleteFlow(payload)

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
  async duplicate ({ flowId }) {
    state.duplicate.isSuccess = false
    state.duplicate.isLoading = true
    state.duplicate.error = undefined

    const response = await WorkflowQuery.cloneFlow(flowId)

    if (response.error) {
      state.duplicate.error = response
      state.duplicate.isLoading = false

      return { isSuccess: false, error: state.duplicate.error }
    }

    state.duplicate.isSuccess = true
    state.refetch = true
    state.duplicate.isLoading = false

    return { isSuccess: state.duplicate.isSuccess }
  },
  async edit (id, data) {
    state.edit.isSuccess = false
    state.edit.isLoading = true
    state.edit.error = undefined

    const response = await WorkflowQuery.editFlow(id, data)

    if (response.error) {
      state.edit.error = response.error
      state.edit.isLoading = false
      state.edit.data = undefined

      return { isSuccess: false, error: state.edit.error }
    }

    state.edit.data = response
    state.edit.isSuccess = true
    state.edit.isLoading = false
    return { isSuccess: state.edit.isSuccess, response }
  },
  async archive ({ flowId }) {
    state.archive.isSuccess = false
    state.archive.isLoading = true
    state.archive.error = undefined

    const response = await WorkflowQuery.archiveFlow(flowId)

    if (response.error) {
      state.archive.error = response
      state.archive.isLoading = false

      return { isSuccess: false, error: state.archive.error }
    }

    state.archive.isSuccess = true
    state.refetch = true
    state.archive.isLoading = false

    return { isSuccess: state.archive.isSuccess }
  },
  async pause ({ flowId }) {
    state.pause.isSuccess = false
    state.pause.isLoading = true
    state.pause.error = undefined

    const response = await WorkflowQuery.closeFlow(flowId)

    if (response.error) {
      state.pause.error = response
      state.pause.isLoading = false

      return { isSuccess: false, error: state.pause.error }
    }

    state.pause.isSuccess = true
    state.refetch = true
    state.pause.isLoading = false

    return { isSuccess: state.pause.isSuccess }
  },
  refetch (refetch = true) {
    state.refetch = refetch
  }
}

export { state as workflowStore }
