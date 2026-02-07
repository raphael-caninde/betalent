import { proxy } from 'valtio'
import { cloneDeep, merge } from 'lodash'

const initialState = {
  incompleteSteps: ['campaign', 'neutralPage', 'advertisingPage'],
  step: {
    campaign: {
      name: null,
      domainId: null,
      domainName: null,
      route: null,
    },
    neutralPage: {
      neutralPageType: 'page',
      neutralPageUrl: undefined,
      neutralPageId: undefined,
      clicks: false,
      options: {
        clicksToForceNeutralPageUpTo: 50,
      }
    },
    advertisingPage: {
      adPageType: 'page',
      adPageId: undefined,
      adPageUrl: undefined,
      options: {
        blockWithoutUTM: false,
        disableBackButton: false,
        disableBackButtonOriginal: false,
        disableRightClick: false,
        fixDestinationLinkForRepeatedHits: false,
        replaceBackButtonUrl: null,
      }
    },
  }
}

const state = proxy(initialState)

export const createCloakerActions = {
  setStep: (data) => {
    state.step = data
  },

  set: (isStep, data, completeStep) => {
    const mergedState = merge(state.step[isStep], data)

    Object.assign(state, mergedState)

    if (completeStep) {
      state.incompleteSteps = state.incompleteSteps.filter(step => step !== isStep)
    }
  },

  reset: () => {
    const resetObj = cloneDeep(initialState)
    Object.keys(resetObj).forEach((key) => {
      state[key] = resetObj[key]
    })
  },
}

export { state as createCloakerStore }
