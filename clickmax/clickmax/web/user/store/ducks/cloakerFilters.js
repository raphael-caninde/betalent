import { proxy } from 'valtio'
import { cloneDeep } from 'lodash'

const initialState = {
  blockedCountries: [],
  blockedOS: [],
  blockedIPs: [],
  // Formerly UserAgentsBlocked
  blockedBrowsers: [],
  // Formerly blockedProviders
  blockedPlatforms: [],
}

const state = proxy(initialState)

export const cloakerFiltersActions = {
  set: (filter, data) => {
    const currentFilter = state[filter]

    if (currentFilter.includes(data)) {
      return
    }

    currentFilter.push(data)
  },
  replace: (filter, data) => {
    state[filter] = data
  },
  remove: (filter, data) => {
    state[filter] = state[filter].filter(item => item !== data)
  },
  reset: () => {
    const resetObj = cloneDeep(initialState)
    Object.keys(resetObj).forEach((key) => {
      state[key] = resetObj[key]
    })
  },
}

export { state as cloakerFiltersStore }
