import { proxy } from 'valtio'

const initialState = {
  name: '',
}

const state = proxy(initialState)

export const emailMessageActions = {
  setName: (data: string) => {
    state.name = data
  },
}

export { state as emailMessageStore }
