import { proxy } from 'valtio'
import { cloneDeep, merge } from 'lodash'

const initialState = {
  name: '',
  domainId: '',
  route: '',
  active: false,
}

const state = proxy(initialState)

export const cloakerSettingsActions = {
  set: (data) => {
    const mergedState = merge(state, data)
    Object.assign(state, mergedState)
  },

  reset: (props) => {
    const resetObj = cloneDeep(initialState)

    Object.keys(resetObj).forEach((key) => {
      if (key === 'active' && !props?.resetActive) {
        return
      }

      state[key] = resetObj[key]
    })
  },
}

export { state as cloakerSettingsStore }
