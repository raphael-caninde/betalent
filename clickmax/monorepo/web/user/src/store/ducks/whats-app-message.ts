import { proxy } from 'valtio'

const state = proxy({
  name: '',
})

export const whatsAppMessageActions = {
  setItem: (data: string) => {
    state.name = data
  },
}

export { state as whatsAppMessageStore }
