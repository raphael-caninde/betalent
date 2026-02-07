import * as Messages from '@/query'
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
      items: null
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
  duplicate: {
    isLoading: false,
    isSuccess: false,
    /**
    * @type {undefined | ErrorData}
    */
    error: undefined,
  },
  refetch: false,
})

export const messageActions = {
  async listAll (payload) {
    state.listAll.isSuccess = false
    state.listAll.isLoading = true

    const response = await Messages.listMessages(payload)

    state.listAll.isSuccess = true
    state.listAll.data = response.data
    state.listAll.meta.pages = response.meta.countPages
    state.listAll.meta.items = response.meta.countItens

    state.listAll.isLoading = false
    state.listAll.firstLoading = false

    state.refetch = false
  },

  async delete ({ messageId }) {
    state.remove.isSuccess = false
    state.remove.isLoading = true
    state.remove.error = undefined

    const response = await Messages.deleteMessage(messageId)

    if (!response || response.error) {
      state.remove.error = response
      state.remove.isLoading = false

      return { isSuccess: false, error: state.remove.error }
    }

    state.remove.isSuccess = true
    state.refetch = true

    state.remove.isLoading = false
    return { isSuccess: state.remove.isSuccess }
  },

  async duplicate ({ messageId }) {
    state.duplicate.isSuccess = false
    state.duplicate.isLoading = true
    state.duplicate.error = undefined

    const response = await Messages.cloneMessage(messageId)

    if (!response || response.error) {
      state.duplicate.error = response
      state.duplicate.isLoading = false

      return { isSuccess: false, error: response.duplicate.error }
    }

    state.duplicate.isSuccess = true
    state.refetch = true
    state.duplicate.isLoading = false

    return { isSuccess: state.duplicate.isSuccess }
  },
  refetch (refetch = true) {
    state.refetch = refetch
  }
}

export { state as messageStore }
