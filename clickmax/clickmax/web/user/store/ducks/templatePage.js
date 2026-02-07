import { proxy } from 'valtio'
import { merge } from 'lodash'

const state = proxy({
  templateSelected: null,
})

export const templateSelectedActions = {
  set: (data) => {
    const mergedState = merge(state, data)
    Object.assign(state, mergedState)
  },
}

export { state as templateSelectedStore }
