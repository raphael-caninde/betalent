import { createContext, useRef } from 'react'
import { proxy, useSnapshot } from 'valtio'
import { useStatusListener } from '@/shared/lib/use-status-listener'
import { StyleGuideRepositoryImpl } from '../api/repository'
import { StyleGuideServiceImpl } from './service'
import { StyleGuideActions, StyleGuideState } from './state'

const service = new StyleGuideServiceImpl({
  repository: new StyleGuideRepositoryImpl(),
})

const initialState = new StyleGuideState()

const context = createContext({
  state: initialState,
  actions: new StyleGuideActions({ service, state: initialState }),
})

function StyleGuideProvider({ children }: JustChildren) {
  const state = useRef(proxy(initialState)).current
  const actions = new StyleGuideActions({ state, service })
  const snapshot = useSnapshot(state)

  useStatusListener(snapshot.list, state.list, {
    onInvalidate() {
      void actions.list()
    },
  })

  return <context.Provider value={{ state, actions }}>{children}</context.Provider>
}

export { StyleGuideProvider, context as StyleGuideContext }
