import { useContext } from 'react'
import { useSnapshot } from 'valtio'
import { IconsContext } from './provider'

export function useIconsContext() {
  const { state, actions } = useContext(IconsContext)
  const snapshot = useSnapshot(state)

  return {
    state,
    actions,
    snapshot: snapshot,
  }
}
