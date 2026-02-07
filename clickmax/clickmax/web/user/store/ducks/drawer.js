'use client'

import { proxy } from 'valtio'

const state = proxy({
  id: null,
  info: null
})

export const drawerActions = {
  open: ({ id, info }) => {
    state.id = id
    state.info = info
  },
  close: () => {
    state.id = null
    state.info = null
  }
}

export { state as drawerStore }
