import { createContext } from 'react'

import { TextAIRepositoryImpl } from '../api/text-ai-repository'
import { TextAIServiceImpl } from './service'
import { TextAIActions, TextAIState } from './state'

const service = new TextAIServiceImpl({
  repository: new TextAIRepositoryImpl(),
})

const initialState = new TextAIState()

const context = createContext({
  state: initialState,
  actions: new TextAIActions({ service, state: initialState }),
})

export { context as TextAIContext }
