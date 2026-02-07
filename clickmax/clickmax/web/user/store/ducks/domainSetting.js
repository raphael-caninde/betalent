import { proxy } from 'valtio'
import { cloneDeep, merge } from 'lodash'

const initialState = {
  script: '',
}

const state = proxy(initialState)

export const domainSettingsActions = {
  set: (data) => {
    const mergedState = merge(state, data)
    Object.assign(state, mergedState)
  },

  reset: () => {
    const resetObj = cloneDeep(initialState)
    Object.keys(resetObj).forEach((key) => {
      state[key] = resetObj[key]
    })
  },
}

export { state as domainSettingsStore }
