import { createContext, useEffect, useRef } from 'react'
import { proxy, useSnapshot } from 'valtio'
import { useStatusListener } from '@/shared/lib/use-status-listener'
import { FullScreenLoadingService } from '@/shared/ui/loading/full-screen-loading-service'
import { UserRepositoryImpl } from '../api/repository'
import { UserServiceImpl } from './service'
import { UserActions, UserState } from './state'

const service = new UserServiceImpl({
  repository: new UserRepositoryImpl(),
})

const initialState = new UserState()

const context = createContext({
  state: initialState,
  actions: new UserActions({ service, state: initialState }),
})

function UserProvider({ children }: JustChildren) {
  const state = useRef(proxy(initialState)).current
  const actions = new UserActions({ service, state })
  const snapshot = useSnapshot(state)

  useEffect(() => {
    void actions.fetchProfile()
  }, [])

  useStatusListener(snapshot.profile, state.profile, {
    onLoadingChange(loading) {
      if (loading) {
        FullScreenLoadingService.show()

        return
      }

      FullScreenLoadingService.hide()
    },
  })

  return <context.Provider value={{ state, actions }}>{children}</context.Provider>
}

export { context as UserContext, UserProvider }
