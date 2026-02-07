import { ShareFunnelApi } from '@/api'
import { ShareFunnelSteps } from '@/constants'
import { proxy } from 'valtio'

/**
 *
 * @typedef {Object} ErrorData
 * @property {string} field
 * @property {string} code
 */

const state = proxy({
  step: ShareFunnelSteps.COPY_LINK,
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

  verify: {
    isLoading: false,
    isError: false,
    isSuccess: false,
    data: null,
    error: undefined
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

export const shareFunnelActions = {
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

  setDomain: (domain) => {
    state.import.domain = domain
  },

  generateLink: async (payload) => {
    state.generate.isLoading = true
    state.generate.isError = false
    state.generate.isSuccess = false
    state.generate.error = undefined

    const response = await ShareFunnelApi.generateLink(payload)

    const isSuccess = !!response.token

    if (response.error) {
      state.generate.error = response
      state.generate.isLoading = false

      return { isSuccess: false, error: state.generate.error }
    }

    if (isSuccess) {
      state.token = response.token
      state.step = ShareFunnelSteps.COPY_LINK
    }

    state.generate.isLoading = false
    state.generate.isSuccess = isSuccess
    state.generate.isError = !isSuccess

    return { isSuccess: state.generate.isSuccess }
  },

  verifyToken: async (token) => {
    state.verify.isError = false
    state.verify.isSuccess = false
    state.verify.isLoading = false
    state.verify.error = undefined
    const response = await ShareFunnelApi.verifyToken(token)

    if (response.error) {
      state.verify.error = response
      state.verify.isLoading = false
      state.verify.isError = true

      return { isSuccess: false, error: state.verify.error }
    }

    const isSuccess = !!response.funnelName

    if (response.funnelName) {
      state.token = token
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

  import: async ({ token, domainId, projectId }) => {
    state.import.error = undefined
    state.import.isSuccess = false
    state.import.isLoading = false

    const response = await ShareFunnelApi.import({ token, domainId, projectId })

    if (response.error) {
      state.import.error = response
      state.import.isLoading = false

      return { isSuccess: false, error: state.import.error }
    }

    state.import.data = response
    const isSuccess = response.ok

    state.import.isLoading = false
    state.import.isSuccess = isSuccess

    return { isSuccess, data: response.data }
  },

  sendEmails: async ({ emails, projectSlug, funnelPath }) => {
    state.sendEmails.isError = false
    state.sendEmails.isSuccess = false
    state.sendEmails.isLoading = false
    state.sendEmails.error = undefined

    const response = await ShareFunnelApi.sendEmails({ emails, projectSlug, funnelPath })

    if (response.error) {
      state.sendEmails.error = response
      state.sendEmails.isLoading = false

      return { isSuccess: false, error: state.sendEmails.error }
    }

    const isSuccess = response.ok

    state.sendEmails.isLoading = false
    state.sendEmails.isSuccess = isSuccess
    state.sendEmails.isError = !isSuccess

    return { isSuccess }
  }
}

export { state as shareFunnelStore }
