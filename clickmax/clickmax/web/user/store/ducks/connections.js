'use client'

import { proxy } from 'valtio'

const state = proxy({
  step: 'list',
  serviceList: {
    facebook: {
      isActive: null,
      edit: null,
    },
    googleAnalytics: {
      isActive: null,
      edit: null,
    },
    googleAds: {
      isActive: null,
      edit: null,
    },
    pinterest: {
      isActive: null,
      edit: null,
    },
    taboola: {
      isActive: null,
      edit: null,
    },
    tiktok: {
      isActive: null,
      edit: null,
    },
    twitter: {
      isActive: null,
      edit: null,
    },
    whatsapp: {
      isActive: null,
      edit: null,
    }
  }
})

export const connectionsActions = {
  setStep: (integrationStep) => {
    state.step = integrationStep
  },

  setActive: (serviceName, activeStatus) => {
    state.serviceList[serviceName].isActive = activeStatus
  },

  setEdit: (serviceName, editStatus) => {
    state.serviceList[serviceName].edit = editStatus
  },
}

export { state as connectionsStore }
