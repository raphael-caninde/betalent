import { proxy } from 'valtio'
import type { Whatsapp } from '@/services/domains/domains-contracts'

interface ConnectionsState {
  step: string
  serviceList: {
    facebook: {
      isActive: string | boolean
      edit: boolean | null
    }
    googleAnalytics: {
      isActive: string | boolean
      edit: boolean | null
    }
    googleAds: {
      isActive: string | boolean
      edit: boolean | null
    }
    pinterest: {
      isActive: string | boolean
      edit: boolean | null
    }
    taboola: {
      isActive: string | boolean
      edit: boolean | null
    }
    tiktok: {
      isActive: string | boolean
      edit: boolean | null
    }
    twitter: {
      isActive: string | boolean
      edit: boolean | null
    }
    whatsapp: {
      isActive: string | boolean | Whatsapp
      edit: boolean | null
    }
  }
}

const state = proxy<ConnectionsState>({
  step: 'list',
  serviceList: {
    facebook: {
      isActive: false,
      edit: null,
    },
    googleAnalytics: {
      isActive: false,
      edit: null,
    },
    googleAds: {
      isActive: false,
      edit: null,
    },
    pinterest: {
      isActive: false,
      edit: null,
    },
    taboola: {
      isActive: false,
      edit: null,
    },
    tiktok: {
      isActive: false,
      edit: null,
    },
    twitter: {
      isActive: false,
      edit: null,
    },
    whatsapp: {
      isActive: false,
      edit: null,
    },
  },
})

export const connectionsActions = proxy({
  setStep: (integrationStep: string) => {
    state.step = integrationStep
  },

  setActive: (serviceName: string, activeStatus: string | boolean | Whatsapp) => {
    state.serviceList[serviceName as keyof typeof state.serviceList].isActive = activeStatus
  },

  setEdit: (serviceName: string, editStatus: boolean) => {
    state.serviceList[serviceName as keyof typeof state.serviceList].edit = editStatus
  },
})

export { state as connectionsStore }
