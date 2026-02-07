import { proxy } from 'valtio'
import { cloneDeep, merge } from 'lodash'

const initialState = {
  name: '',
  domain: '',
  url: '',
  testMode: false,
}

const state = proxy(initialState)

export const createFunnelActions = {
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

export { state as createFunnelStore }
