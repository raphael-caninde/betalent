'use client'

import { proxy } from 'valtio'

const state = proxy({
  show: false,
  type: null,
  options: {
    title: null,
    description: null,
  }
})

export const toastActions = {
  open: ({ title, description, type }) => {
    state.show = true
    state.type = type
    state.options.title = title
    state.options.description = description
  },
  close: () => {
    state.show = false
    state.options.title = null
    state.options.description = null
  }
}

export { state as toastStore }
