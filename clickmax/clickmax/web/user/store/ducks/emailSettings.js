import { proxy } from 'valtio'
import { cloneDeep } from 'lodash'
import * as emailQuery from '@/query'
import { DomainsApi } from '@/api'

const initialState = {
  create: {
    isLoading: false,
    isSuccess: false,
    error: undefined,
  },
  show: {
    firstLoading: true,
    isLoading: false,
    data: undefined,
  },
  edit: {
    isLoading: false,
    isSuccess: false,
    error: false,
    data: null,
  },
  showDomains: {
    firstLoading: true,
    isLoading: false,
    isSuccess: false,
    error: undefined,
    data: [],
  },
  showInfoDomain: {
    firstLoading: true,
    isLoading: false,
    isSuccess: false,
    error: undefined,
    data: [],
  },
  registerDomain: {
    isLoading: false,
    isSuccess: false,
    error: undefined,
  },
  dnsDomainValues: {
    isLoading: false,
    isSuccess: false,
    error: undefined,
    data: undefined
  },
  configDomain: {
    isLoading: false,
    isSuccess: false,
    payload: undefined,
    creating: false,
    /**
    * @type {undefined | ErrorData}
    */
    error: undefined,
  },
  verifyDomain: {
    isLoading: false,
    isSuccess: false,
    payload: undefined,
    data: [],
    creating: false,
    /**
    * @type {undefined | ErrorData}
    */
    error: undefined,
  },
  createSignature: {
    isLoading: false,
    isSuccess: false,
    error: undefined,
  },
  entri: {
    token: undefined,
    applicationId: undefined,
  },
  remove: {
    isLoading: false,
    isSuccess: false,
    error: undefined,
  },
  selectedDomain: undefined,
  refetch: false,
}

const state = proxy(initialState)

export const emailSettingsActions = {
  async create (payload) {
    state.create.isSuccess = false
    state.create.isLoading = true
    state.create.error = undefined
    state.refetch = false

    const response = await emailQuery.createMessage(payload)

    if (response.error) {
      state.create.error = response.error
      state.create.isLoading = false

      return { isSuccess: false, error: state.create.error }
    }
    state.create.isSuccess = true
    state.refetch = true
    state.create.isLoading = false

    return { isSuccess: state.create.isSuccess, response }
  },

  async show (payload) {
    state.show.isLoading = true
    state.show.data = undefined

    const response = await emailQuery.getMessageById(payload)

    state.show.data = response

    state.show.firstLoading = false

    state.show.isLoading = false
  },

  async edit (payload) {
    state.edit.isSuccess = false
    state.edit.isLoading = true
    state.edit.error = undefined

    const response = await emailQuery.upsertMessageContents(payload)

    if (response.error) {
      state.edit.error = response.error
      state.edit.isLoading = false

      return { isSuccess: false, error: state.edit.error }
    }

    state.edit.data = undefined
    state.edit.isSuccess = true
    state.edit.isLoading = false
    state.edit.edited = false

    return { isSuccess: state.edit.isSuccess, response }
  },

  async showDomains ({ params }) {
    state.showDomains.isLoading = true
    state.showDomains.firstLoading = false

    const response = await emailQuery.listPostmarkDomains(params)

    if (response.error) {
      state.showDomains.error = response.error
      state.showDomains.isLoading = false

      return { isSuccess: false, error: state.showDomains.error }
    }
    state.showDomains.isSuccess = true
    state.showDomains.data = response.data
    state.refetch = true
    state.showDomains.isLoading = false

    return { isSuccess: state.showDomains.isSuccess, response: response.data }
  },

  async showInfoDomain ({ domainId }) {
    state.showInfoDomain.isLoading = true
    state.showInfoDomain.firstLoading = false

    const response = await emailQuery.getPostmarkDomainById(domainId)

    if (response.error) {
      state.showInfoDomain.error = response.error
      state.showInfoDomain.isLoading = false

      return { isSuccess: false, error: state.showInfoDomain.error }
    }
    state.showInfoDomain.isSuccess = true
    state.showInfoDomain.data = response
    state.showInfoDomain.isLoading = false

    return { isSuccess: state.showInfoDomain.isSuccess, response }
  },

  async registerDomain (registerDomainBody) {
    state.registerDomain.isSuccess = false
    state.registerDomain.isLoading = true
    state.registerDomain.error = undefined
    state.refetch = false

    const response = await emailQuery.registerDomain(registerDomainBody)

    if (response.error) {
      state.registerDomain.error = response.error
      state.registerDomain.isLoading = false

      return { isSuccess: false, error: state.registerDomain.error }
    }
    state.registerDomain.isSuccess = true
    state.refetch = true
    state.registerDomain.isLoading = false

    return { isSuccess: state.registerDomain.isSuccess, response }
  },

  async showDnsDomainValues (domainId) {
    state.dnsDomainValues.isSuccess = false
    state.dnsDomainValues.isLoading = true
    state.dnsDomainValues.error = undefined
    state.refetch = false

    const response = await emailQuery.getDnsDomainValues(domainId)

    if (response.error) {
      state.dnsDomainValues.error = response.error
      state.dnsDomainValues.isLoading = false

      return { isSuccess: false, error: state.dnsDomainValues.error }
    }
    state.dnsDomainValues.isSuccess = true
    state.refetch = true
    state.dnsDomainValues.isLoading = false

    return { isSuccess: state.dnsDomainValues.isSuccess, response }
  },

  /**
   *
   * @param {{domain:string}} payload
   *
   */
  async getEntriData (payload) {
    state.create.isLoading = true

    state.create.payload = {
      domain: payload.domain,
    }

    const response = await DomainsApi.getEntriData()

    state.entri = response

    state.create.isLoading = false

    return response
  },

  async verifyDomain ({ domainId }) {
    state.verifyDomain.isSuccess = false
    state.verifyDomain.isLoading = true
    state.verifyDomain.error = undefined

    const response = await emailQuery.verifyDomain(domainId)

    if (response.error) {
      state.verifyDomain.error = response.error
      state.verifyDomain.isLoading = false

      return { isSuccess: false, error: state.verifyDomain.error }
    }
    state.verifyDomain.isSuccess = true
    state.verifyDomain.isLoading = false
    state.verifyDomain.data = response

    return { isSuccess: state.verifyDomain.isSuccess, response }
  },

  async createSignature ({ createSenderSignatureBody }) {
    state.createSignature.isSuccess = false
    state.createSignature.isLoading = true
    state.createSignature.error = undefined

    const response = await emailQuery.createSenderSignature(createSenderSignatureBody)

    if (response.error) {
      state.createSignature.error = response.error
      state.createSignature.isLoading = false

      return { isSuccess: false, error: state.createSignature.error }
    }
    state.createSignature.isSuccess = true
    state.refetch = true
    state.createSignature.isLoading = false

    return { isSuccess: state.createSignature.isSuccess, response }
  },

  async removeEmailDomain ({ domainId }) {
    state.remove.isSuccess = false
    state.remove.isLoading = true
    state.refetch = false
    state.remove.error = undefined

    const response = await emailQuery.unregisterDomain(domainId)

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

  selectDomain: (data) => {
    state.selectedDomain = data
  },

  reset: () => {
    const resetObj = cloneDeep(initialState)
    Object.keys(resetObj).forEach((key) => {
      state[key] = resetObj[key]
    })
  },

  refetch: () => {
    state.refetch = true
    state.refetch = false
  },
}

export { state as emailSettingsStore }
