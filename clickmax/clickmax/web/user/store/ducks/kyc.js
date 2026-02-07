import { proxy } from 'valtio'

const initialState = {
  data: {}
}

const state = proxy(initialState)

export const kycActions = {
  set: (key, data) => {
    if (key === 'refetch') {
      state.data[key] = data

      return
    }

    state.data[key] = {
      ...state.data[key],
      ...data,
    }
  },
}

export { state as kycStore }
