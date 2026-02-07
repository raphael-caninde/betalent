import axios from 'axios'
import { createContext, useEffect, useRef } from 'react'
import { proxy } from 'valtio'
import { IconifyRepositoryImpl } from '../api/repository'
import { IconifyServiceImpl } from './service'
import { IconActions, IconState } from './state'

const HttpClient = axios.create({
  baseURL: 'https://api.iconify.design',
  withCredentials: false,
})

const service = new IconifyServiceImpl({
  repository: new IconifyRepositoryImpl({ httpClient: HttpClient }),
})

const initialState = new IconState()

const context = createContext({
  state: initialState,
  actions: new IconActions({ service, state: initialState }),
})

function IconsProvider({ children }: JustChildren) {
  const state = useRef(proxy(initialState)).current
  const actions = new IconActions({ state, service })

  useEffect(() => {
    void actions.get()
  }, [])

  return <context.Provider value={{ state, actions }}>{children}</context.Provider>
}

export { IconsProvider, context as IconsContext }
