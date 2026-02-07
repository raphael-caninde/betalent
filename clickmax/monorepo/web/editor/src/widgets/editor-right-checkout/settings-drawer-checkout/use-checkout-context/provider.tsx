import { createContext, useEffect, useRef } from 'react'
import { proxy } from 'valtio'
import { devtools } from 'valtio/utils'
import { CheckoutActions, CheckoutState } from './state'

const initialState = new CheckoutState()

const context = createContext({
  state: initialState,
  actions: new CheckoutActions(initialState),
})

function CheckoutProvider({ children }: JustChildren) {
  const proxyState = proxy(initialState)
  const unsubscribe = devtools(proxyState, {
    name: 'CheckoutState',
    enabled: true,
  })

  const state = useRef(proxyState).current
  const actions = new CheckoutActions(state)

  useEffect(() => {
    return unsubscribe
  }, [])

  return <context.Provider value={{ state, actions }}>{children}</context.Provider>
}

export { CheckoutProvider, context as CheckoutContext }
