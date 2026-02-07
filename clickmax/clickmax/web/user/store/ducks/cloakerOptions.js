import { proxy } from 'valtio'
import { cloneDeep, merge } from 'lodash'

const initialState = {
  blockWithoutUTM: false,
  disableBackButton: false,
  disableRightClick: false,
  fixDestinationLinkForRepeatedHits: false,
  replaceBackButtonUrl: null,
}

const state = proxy()

export const cloakerOptionsActions = {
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

export { state as cloakerOptionsStore }
