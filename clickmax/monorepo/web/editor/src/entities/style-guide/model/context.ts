import { useContext } from 'react'
import { useSnapshot } from 'valtio'
import { StyleGuideContext } from './provider'

export function useStyleGuideContext() {
  const { actions, state } = useContext(StyleGuideContext)
  const snapshot = useSnapshot(state)

  return {
    state,
    actions,
    snapshot,
  }
}
