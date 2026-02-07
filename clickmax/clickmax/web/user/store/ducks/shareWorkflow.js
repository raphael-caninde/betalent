import { proxy } from 'valtio'

import * as WorkflowQuery from '@/query/workflow'

/**
 *
 * @typedef {Object} ErrorData
 * @property {string} field
 * @property {string} code
 */

const state = proxy({
  token: null,

  import: {
    project: null,
    domain: null,
    isNewProject: false,
    projectName: null,
    /**
    * @type {undefined | ErrorData}
    */
    error: undefined
  },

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

  verify: {
    isLoading: false,
    isError: false,
    isSuccess: false,
    data: null,
  },

  generate: {
    name: null,
    isLoading: false,
    isError: false,
    isSuccess: false,
    /**
    * @type {undefined | ErrorData}
    */
    error: undefined
  },

  sendEmails: {
    name: null,
    isLoading: false,
    isError: false,
    isSuccess: false,
    /**
    * @type {undefined | ErrorData}
    */
    error: undefined
  }
})

export const shareWorkflowActions = {
  setStep: (step) => {
    state.step = step
  },

  setName: (name) => {
    state.generate.name = name
  },

  setToken: (token) => {
    state.token = token
  },

  setProject: ({ project = null, isNewProject = false }) => {
    state.import.project = project
    state.import.isNewProject = isNewProject

    if (!isNewProject) {
      state.import.projectName = null
    }
  },

  setProjectName: (name) => {
    state.import.projectName = name
  },

  setFlow: (flow) => {
    state.flow.data = flow
  },

  enableShare: async (payload) => {
    state.generate.isLoading = true
    state.generate.isError = false
    state.generate.isSuccess = false
    state.generate.error = undefined

    const response = await WorkflowQuery.enableFlowSharing(payload?.id, {
      shareSingle: payload?.shareSingle,
    })

    const isSuccess = !!response

    if (response.error) {
      state.generate.error = response
      state.generate.isLoading = false

      return { isSuccess: false, error: state.generate.error }
    }

    if (isSuccess) {
      state.flow.data.shareId = response
    }

    state.generate.isLoading = false
    state.generate.isSuccess = isSuccess
    state.generate.isError = !isSuccess

    return { isSuccess: state.generate.isSuccess }
  },

  updateShareSingle: async (payload) => {
    return await WorkflowQuery.enableFlowSharing(payload?.id, {
      shareSingle: payload?.shareSingle,
    })
  },

  getFlow: async (payload) => {
    state.flow.isLoading = true
    state.flow.isError = false
    state.flow.isSuccess = false

    const response = await WorkflowQuery.getFlowById(payload)

    const isSuccess = !!response

    if (response.error) {
      state.flow.error = response
      state.flow.isLoading = false

      return { isSuccess: false, error: state.flow.error }
    }

    if (isSuccess) {
      state.flow.data = response
    }

    state.flow.isLoading = false
    state.flow.isSuccess = isSuccess
    state.flow.isError = !isSuccess

    return { isSuccess: state.flow.isSuccess }
  },

  verifyShareId: async (shareId) => {
    state.verify.isError = false
    state.verify.isSuccess = false
    state.verify.isLoading = false

    const response = await WorkflowQuery.getSharedFlow({ shareId })

    const isSuccess = !!response.id

    if (isSuccess) {
      state.verify.data = response
    }

    state.verify.isLoading = false
    state.verify.isSuccess = isSuccess
    state.verify.isError = !isSuccess
  },

  clearVerify: () => {
    state.token = null
    state.verify.isError = false
    state.verify.isLoading = false
    state.verify.isSuccess = false
  },
}

export { state as shareWorkflowStore }
