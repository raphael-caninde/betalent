import { useContext } from 'react'
import { useSnapshot } from 'valtio'
import { UserContext } from './provider'

export function useUserContext() {
  const { state, actions } = useContext(UserContext)
  const snapshot = useSnapshot(state)

  return {
    state,
    actions,
    snapshot,
  }
}
