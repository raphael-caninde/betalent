import { OnboardingApi } from '@/api'
import { proxy } from 'valtio'
import { cloneDeep } from 'lodash'

/**
 *
 * @typedef {Object} ErrorData
 * @property {string} field
 * @property {string} code
 */

const initialState = proxy({
  show: {
    isLoading: false,
    firstLoading: true,
    data: [],
  },
  edit: false,
  animate: {
    create: false,
    project: false,
    checkout: false,
    webhook: false,
    domain: false,
    pixel: false,
  }
})

const state = proxy(initialState)

export const onboardingActions = {
  async show (projectSlug) {
    state.show.isLoading = true

    const response = await OnboardingApi.show(projectSlug)

    state.show.data = response

    state.show.isLoading = false
    state.show.firstLoading = false
  },

  setEdited: (status = true) => {
    state.edit = status
  },

  setAnimation: (card, status = true) => {
    state.animate[card] = status
  },

  resetAnimation: () => {
    state.animate = cloneDeep(initialState.animate)
  },

  resetList: () => {
    state.show.data = []
    state.show.firstLoading = true
  },
}

export { state as onboardingStore }
