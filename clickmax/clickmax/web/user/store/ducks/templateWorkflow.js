import { proxy } from 'valtio'

import * as crmQuery from '@/query'

/**
 *
 * @typedef {Object} ErrorData
 * @property {string} field
 * @property {string} code
 */

const state = proxy({
  flow: {
    isLoading: false,
    isError: false,
    isSuccess: false,
    data: null,
    /**
    * @type {undefined | ErrorData}
    */
    error: undefined
  },
  uploadElement: {
    isLoading: false,
    error: false,
    isSuccess: false,
  },
})

export const templateWorkflowActions = {
  setStep: (step) => {
    state.step = step
  },

  setName: (name) => {
    state.generate.name = name
  },

  setToken: (token) => {
    state.token = token
  },

  setFlow: (flow) => {
    state.flow.data = flow
  },

  async crmUploads (file) {
    state.uploadElement.error = false
    state.refetch = false

    const signedUrlData = await crmQuery.generateCrmUploadUrl({ mimetype: file.type })

    const response = await fetch(signedUrlData.urlToUpload, {
      method: 'PUT',
      body: file,
    })

    const fileInfo = {
      url: signedUrlData.url,
      size: file.size,
      type: file.type,
      name: file.name,
    }

    if (response.error) {
      state.uploadElement.error = response.error
      state.uploadElement.isLoading = false

      return { isSuccess: false, error: state.uploadElement.error }
    }

    state.uploadElement.isSuccess = true
    state.refetch = true
    state.uploadElement.isLoading = false

    return { isSuccess: true, fileInfo }
  },
}

export { state as templateWorkflowStore }
