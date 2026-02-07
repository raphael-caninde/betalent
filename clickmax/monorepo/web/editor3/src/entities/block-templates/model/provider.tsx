import { createContext, useRef } from 'react'
import { proxy } from 'valtio'
import { BlockTemplatesImpl } from '../api/repository'
import { BlockTemplatesServiceImpl } from './service'
import { BlockTemplatesActions, BlockTemplatesState } from './state'

const service = new BlockTemplatesServiceImpl({
  blockTemplateRepository: new BlockTemplatesImpl(),
})

const initialState = new BlockTemplatesState()

const context = createContext({
  state: initialState,
  actions: new BlockTemplatesActions({ service, state: initialState }),
})

function BlockTemplateProvider({ children }: JustChildren) {
  const proxyState = proxy(initialState)
  const state = useRef(proxyState).current
  const actions = new BlockTemplatesActions({ service, state })

  return <context.Provider value={{ state, actions }}>{children}</context.Provider>
}

export { BlockTemplateProvider, context as BlockTemplatesContext }
