import { createContext, useEffect, useRef } from 'react'
import { proxy } from 'valtio'
import { devtools } from 'valtio/utils'
import { UiActions, UiState } from './state'

const initialState = new UiState()

const context = createContext({
  state: initialState,
  actions: new UiActions(initialState),
})

function UiProvider({ children }: JustChildren) {
  const proxyState = proxy(initialState)
  const unsubscribe = devtools(proxyState, { name: 'UiState', enabled: true })

  const state = useRef(proxyState).current
  const actions = new UiActions(state)

  useEffect(() => {
    return unsubscribe
  }, [])

  return <context.Provider value={{ state, actions }}>{children}</context.Provider>
}

export { UiProvider, context as UiContext }
