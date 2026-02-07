import { proxy } from 'valtio'
import { cloneDeep, merge } from 'lodash'

const initialState = {
  adPageType: undefined,
  adPageUrl: undefined,
  adPageId: [],
  neutralPageType: undefined,
  neutralPageUrl: undefined,
  neutralPageId: [],
  clicks: false,
  numberClicks: 0,
}

const state = proxy(initialState)

export const cloakerPagesActions = {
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

export { state as cloakerPagesStore }
