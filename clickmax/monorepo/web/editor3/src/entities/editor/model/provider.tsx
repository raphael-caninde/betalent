import { createContext, useRef } from 'react'
import { proxy } from 'valtio'
import { EditorRepositoryImpl } from '../api/repository'
import { EditorServiceImpl } from './service'
import { EditorActions, EditorState } from './state'

const service = new EditorServiceImpl({
  repository: new EditorRepositoryImpl(),
})

const initialState = new EditorState()

const context = createContext({
  state: initialState,
  actions: new EditorActions({
    state: initialState,
    service,
  }),
})

function EditorProvider({ children }: JustChildren) {
  const state = useRef(proxy(initialState)).current
  const actions = new EditorActions({ state, service })

  return <context.Provider value={{ state, actions }}>{children}</context.Provider>
}

export { context as EditorContext, EditorProvider }
