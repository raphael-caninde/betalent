import { useContext } from 'react'
import { useSnapshot } from 'valtio'
import { UiContext } from './provider'

export function useUiContext() {
  const { state, actions } = useContext(UiContext)
  const snapshot = useSnapshot(state)

  return {
    state,
    actions,
    snapshot,
  }
}
