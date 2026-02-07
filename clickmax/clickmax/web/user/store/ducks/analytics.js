import { AnalyticsApi } from '@/api'
import { proxy } from 'valtio'

const state = proxy({
  leads: {
    isLoading: false,
    isSuccess: false,
    error: undefined,
    data: {},
    list: {},
    firstLoading: true,
  },
  dashboard: {
    isLoading: false,
    isSuccess: false,
    error: undefined,
    data: {},
    list: {},
    firstLoading: true,
  },
  funnels: {
    isLoading: false,
    isSuccess: false,
    error: undefined,
    data: {},
    list: {},
    firstLoading: true,
  },
  pages: {
    isLoading: false,
    isSuccess: false,
    error: undefined,
    data: {},
    list: {},
    firstLoading: true,
  },
  cloakers: {
    isLoading: false,
    isSuccess: false,
    error: undefined,
    data: {},
    list: {},
    firstLoading: true,
  },
  funnelEditor: {
    isLoading: false,
    isSuccess: false,
    error: undefined,
    data: {},
    list: {},
    firstLoading: true,
  },
  refetch: false,
})

export const analyticsActions = {
  async show (payload) {
    state[payload.pages].isLoading = true
    state[payload.pages].isSuccess = false

    const response = await AnalyticsApi.show(payload)

    state[payload.pages].data = response.data?.absolutes || {}
    state[payload.pages].list = response.data?.lists || {}
    state[payload.pages].isLoading = false
    state[payload.pages].isSuccess = true

    state[payload.pages].firstLoading = false
    state.refetch = false

    return { response }
  },
  async showFunnelEditor (payload) {
    state.funnelEditor.isLoading = true
    state.funnelEditor.isSuccess = false

    const response = await AnalyticsApi.showFunnel(payload)

    state.funnelEditor.data = response
    state.funnelEditor.isLoading = false
    state.funnelEditor.isSuccess = true

    state.funnelEditor.firstLoading = false
    state.refetch = false

    return { response }
  },
  resetList: (payload) => {
    state[payload.pages].data = {}
    state[payload.pages].list = {}
    state[payload.pages].firstLoading = true
  }
}

export { state as analyticsStore }
