'use client'

import { proxy } from 'valtio'
import { cloneDeep } from 'lodash'

const initialState = proxy({
  step: 'campaign',
  stepsList: {
    campaign: {
      status: 'active',
    },
    neutralPage: {
      status: 'default',
    },
    advertisingPage: {
      status: 'default',
    },
    filters: {
      status: 'default',
    }
  }
})

const state = proxy(initialState)

const setStepsStatus = (currentStep) => {
  let isDefinedActive = false

  for (const step in state.stepsList) {
    if (step === currentStep) {
      state.stepsList[step].status = 'active'
      isDefinedActive = true
      continue
    }
    if (!isDefinedActive) {
      state.stepsList[step].status = 'previous'
      continue
    }
    state.stepsList[step].status = 'default'
  }
}

export const cloakerStepsActions = {
  setStep: (currentStep) => {
    state.step = currentStep
    setStepsStatus(currentStep)
  },

  setStatus: (serviceName, status) => {
    state.stepsList[serviceName].status = status
  },

  reset: () => {
    const resetObj = cloneDeep(initialState)
    Object.keys(resetObj).forEach((key) => {
      state[key] = resetObj[key]
    })
  },
}

export { state as cloakerStepsStore }
